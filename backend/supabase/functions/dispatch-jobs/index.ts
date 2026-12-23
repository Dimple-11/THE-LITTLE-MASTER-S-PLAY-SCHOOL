import { timingSafeEqual } from 'node:crypto'
import { removeImage } from '../_shared/cloudinary.ts'
import { rpc, serviceClient, type Service } from '../_shared/database.ts'
import { endpoint, HttpError, json, requiredEnv } from '../_shared/http.ts'

interface NotificationJob {
  id: string
  payload: Record<string, unknown>
  attempts: number
  lease_id: string
}

interface CleanupJob {
  id: string
  public_id: string
  delivery_type: 'upload' | 'authenticated'
  verify_urls: string[]
  attempts: number
  lease_id: string
}

interface Outcome {
  state: 'accepted' | 'queued' | 'failed'
  reason: string
  providerId?: string
  retry?: number
}

function retryAfter(header: string | null): number {
  if (!header) return 0
  const delay = /^\d+$/.test(header) ? Number(header) : (Date.parse(header) - Date.now()) / 1000
  return Number.isFinite(delay) ? Math.max(0, Math.ceil(delay)) : 0
}

async function attemptNotification(job: NotificationJob, key: string): Promise<Outcome> {
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `enquiry/${job.id}`,
      },
      body: JSON.stringify(job.payload),
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
    })
    const result = await response.json().catch(() => null)
    if (response.ok) {
      if (typeof result?.id === 'string') return { state: 'accepted', reason: 'provider_accepted', providerId: result.id }
      return { state: 'queued', reason: 'provider_response_unconfirmed' }
    }
    if (response.status === 429 || response.status === 408 || response.status >= 500 ||
        (response.status === 409 && result?.name === 'concurrent_idempotent_requests')) {
      return { state: 'queued', reason: `provider_status_${response.status}`, retry: retryAfter(response.headers.get('Retry-After')) }
    }
    return { state: 'failed', reason: `provider_status_${response.status}` }
  } catch {
    return { state: 'queued', reason: 'provider_unreachable' }
  }
}

async function dispatchNotifications(client: Service) {
  const key = requiredEnv('RESEND_API_KEY')
  const jobs = await rpc<NotificationJob[]>(client, 'claim_school_notifications', { p_limit: 4 })
  let recorded = 0
  for (const job of jobs) {
    const result = await attemptNotification(job, key)
    await rpc(client, 'finish_school_notification', {
      p_id: job.id,
      p_lease_id: job.lease_id,
      p_state: result.state,
      p_provider_id: result.providerId ?? null,
      p_outcome: result.reason,
      p_retry_seconds: Math.max(result.retry ?? 0, Math.min(7200, 60 * 2 ** Math.min(7, job.attempts - 1))),
    })
    recorded++
  }
  return recorded
}

async function dispatchMediaCleanup(client: Service) {
  const jobs = await rpc<CleanupJob[]>(client, 'claim_school_media_cleanup', { p_limit: 3 })
  await Promise.all(jobs.map(async (job) => {
    const removed = await removeImage(job.public_id, job.delivery_type, job.verify_urls).catch(() => false)
    await rpc(client, 'finish_school_media_cleanup', {
      p_id: job.id,
      p_lease_id: job.lease_id,
      p_removed: removed,
      p_retry_seconds: Math.min(14_400, 60 * 2 ** Math.min(8, job.attempts - 1)),
    })
  }))
  return jobs.length
}

Deno.serve(endpoint('POST', async (request) => {
  const configured = requiredEnv('DISPATCH_SECRET')
  const received = request.headers.get('Authorization')?.match(/^Bearer (\S+)$/i)?.[1] ?? ''
  const encoder = new TextEncoder()
  const left = encoder.encode(configured)
  const right = encoder.encode(received)
  if (left.length !== right.length || !timingSafeEqual(left, right)) {
    throw new HttpError(401, 'Authentication required.')
  }
  const client = serviceClient()
  const results = await Promise.allSettled([dispatchNotifications(client), dispatchMediaCleanup(client)])
  if (results.some((result) => result.status === 'rejected')) throw new Error('Job dispatch incomplete')
  const [notifications, cleanup] = results
  return json({
    notifications_processed: notifications.status === 'fulfilled' ? notifications.value : 0,
    cleanup_processed: cleanup.status === 'fulfilled' ? cleanup.value : 0,
  })
}, false))
