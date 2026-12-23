import { limit, rpc, serviceClient } from '../_shared/database.ts'
import { allowedFields, endpoint, field, HttpError, json, readJson, requiredEnv, uuid } from '../_shared/http.ts'

const ageGroups = ['1.5 to 2.5 Years', '2.5 to 3.5 Years', '3.5 to 4.5 Years', '4.5 to 5.5 Years', 'Other']
const classes = ['Playgroup', 'Nursery', 'LKG', 'UKG']

Deno.serve(endpoint('POST', async (request) => {
  const input = await readJson(request)
  allowedFields(input, [
    'kind', 'request_id', 'turnstile_token', 'parent_name', 'phone', 'email',
    'child_name', 'child_age_group', 'interested_class', 'message',
  ])
  const kind = input.kind
  if (kind !== 'admission' && kind !== 'contact') throw new HttpError(400, 'Choose an enquiry type.')
  const requestId = field(input, 'request_id', 'the request reference', 36, true)!
  if (!uuid.test(requestId)) throw new HttpError(400, 'The request reference is invalid.')
  const token = field(input, 'turnstile_token', 'the verification challenge', 2048, true)!
  const parentName = field(input, 'parent_name', 'your name', 120, true)!
  const phone = field(input, 'phone', 'your phone number', 32, true)!
  const phoneDigits = phone.replace(/\D/g, '')
  if (!/^\+?[0-9 ().-]+$/.test(phone) || phoneDigits.length < 10 || phoneDigits.length > 15) {
    throw new HttpError(400, 'Enter a valid phone number.')
  }
  const email = field(input, 'email', 'your email address', 254)
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'Enter a valid email address.')
  const isAdmission = kind === 'admission'
  const message = field(input, 'message', 'your message', 2500, !isAdmission)
  const childAge = field(input, 'child_age_group', 'the child’s age group', 40, isAdmission)
  const interestedClass = field(input, 'interested_class', 'the class', 15, isAdmission)
  const childName = field(input, 'child_name', 'the child’s name', 120)
  if (isAdmission && (!ageGroups.includes(childAge!) || !classes.includes(interestedClass!))) {
    throw new HttpError(400, 'Choose a listed age group and class.')
  }
  if (!isAdmission && (childAge || interestedClass || childName)) {
    throw new HttpError(400, 'Use the admission form to include a class or child details.')
  }

  const client = serviceClient()
  const ip = request.headers.get('CF-Connecting-IP')
  const siteVerify: Record<string, string> = { secret: requiredEnv('TURNSTILE_SECRET_KEY'), response: token }
  // The global budget applies even if a preview ingress has no reliable per-person IP header.
  if (Deno.env.get('TRUST_CLOUDFLARE_IP') === 'true' && ip && !ip.includes(',') && /^[a-f0-9:.]{3,45}$/i.test(ip)) {
    const encoder = new TextEncoder()
    const key = await crypto.subtle.importKey('raw', encoder.encode(siteVerify.secret), { name: 'HMAC', hash: 'SHA-256' },
      false, ['sign'])
    const digest = await crypto.subtle.sign('HMAC', key, encoder.encode(`enquiry:${ip}`))
    const bucket = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
    await limit(client, `enquiry:${bucket}`, 10)
    siteVerify.remoteip = ip
  }
  await limit(client, 'enquiry:global', 150)

  const verification = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(siteVerify),
    signal: AbortSignal.timeout(7000),
  })
  if (!verification.ok) throw new Error('Verification service unavailable')
  const challenge = await verification.json()
  if (challenge['error-codes']?.some((code: string) =>
    ['internal-error', 'missing-input-secret', 'invalid-input-secret'].includes(code)
  )) throw new Error('Verification service unavailable')
  const hostnames = requiredEnv('TURNSTILE_HOSTNAMES').split(',').map((hostname) => hostname.trim().toLowerCase())
  if (challenge.success !== true || !hostnames.includes(challenge.hostname?.toLowerCase()) || challenge.action !== 'enquiry') {
    throw new HttpError(403, 'Complete the verification challenge again.')
  }

  const siteUrl = new URL(requiredEnv('SITE_URL')).origin
  const result = await rpc<{ result: string; reference_id?: string }>(client, 'record_school_enquiry', {
    p_request_id: requestId,
    p_fields: {
      kind,
      parent_name: parentName,
      phone: phone.replace(/[^+\d]/g, ''),
      email,
      child_age_group: childAge,
      interested_class: interestedClass,
      child_name: childName,
      message,
    },
    p_from: requiredEnv('RESEND_FROM'),
    p_alert_to: requiredEnv('ENQUIRY_ALERT_EMAIL'),
    p_site_url: siteUrl,
  })
  if (result.result === 'conflict') throw new HttpError(409, 'This request has already been used for different details.')
  if (result.result === 'closed') throw new HttpError(409, 'Admissions are currently closed. Please contact the school.')
  if (result.result === 'inactive_class') throw new HttpError(400, 'That class is not currently accepting enquiries.')
  if (!result.reference_id || !['created', 'replayed'].includes(result.result)) throw new Error('Unexpected intake response')
  return json({ reference_id: result.reference_id }, result.result === 'created' ? 201 : 200)
}))
