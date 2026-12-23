export class HttpError extends Error {
  constructor(readonly status: number, message: string) {
    super(message)
  }
}

export function requiredEnv(name: string): string {
  const value = Deno.env.get(name)?.trim()
  if (!value) throw new Error(`Missing configuration for ${name}`)
  return value
}

export function json(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  })
}

export function endpoint(
  method: 'GET' | 'POST',
  operation: (request: Request) => Promise<Response>,
  browser = true,
): (request: Request) => Promise<Response> {
  return async (request) => {
    const responseHeaders = new Headers({ Vary: 'Origin' })
    const origin = request.headers.get('Origin')
    if (origin && browser) {
      const origins = (Deno.env.get('ALLOWED_ORIGINS') ?? '').split(',').map((entry) => entry.trim())
      if (!origins.includes(origin)) return json({ error: 'This site is not allowed to make this request.' }, 403)
      responseHeaders.set('Access-Control-Allow-Origin', origin)
      responseHeaders.set('Access-Control-Allow-Headers', 'authorization, apikey, content-type, x-client-info')
      responseHeaders.set('Access-Control-Allow-Methods', `${method}, OPTIONS`)
    }

    let response: Response
    try {
      if (request.method === 'OPTIONS' && browser) {
        response = new Response(null, { status: 204 })
      } else if (request.method !== method) {
        response = json({ error: 'Method not allowed.' }, 405)
        response.headers.set('Allow', method)
      } else {
        response = await operation(request)
      }
    } catch (error) {
      if (error instanceof HttpError) {
        response = json({ error: error.message }, error.status)
        if (error.status === 429) response.headers.set('Retry-After', '600')
      } else {
        // Provider responses and request bodies may contain family information.
        console.error('School endpoint could not complete', new URL(request.url).pathname)
        response = json({ error: 'The school service is temporarily unavailable. Please try again.' }, 503)
      }
    }
    responseHeaders.forEach((value, key) => response.headers.set(key, value))
    return response
  }
}

export async function readJson(request: Request, maxBytes = 12_288): Promise<Record<string, unknown>> {
  if (request.headers.get('Content-Type')?.split(';')[0]?.trim().toLowerCase() !== 'application/json') {
    throw new HttpError(400, 'Send the request as JSON.')
  }
  let body: unknown
  try {
    const bytes = await readBytes(request, maxBytes)
    body = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
  } catch {
    throw new HttpError(400, 'The request is invalid or too large.')
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new HttpError(400, 'Send a JSON object.')
  }
  return body as Record<string, unknown>
}

export async function readBytes(source: Request | Response, maximum: number): Promise<Uint8Array<ArrayBuffer>> {
  if (Number(source.headers.get('Content-Length')) > maximum || !source.body) throw new Error('Invalid body size')
  const reader = source.body.getReader()
  const parts: Uint8Array[] = []
  let size = 0
  try {
    while (true) {
      const part = await reader.read()
      if (part.done) break
      size += part.value.byteLength
      if (size > maximum) throw new Error('Invalid body size')
      parts.push(part.value)
    }
  } catch (error) {
    await reader.cancel().catch(() => {})
    throw error
  } finally {
    reader.releaseLock()
  }

  const bytes = new Uint8Array(size)
  let offset = 0
  for (const part of parts) {
    bytes.set(part, offset)
    offset += part.byteLength
  }
  return bytes
}

export const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export function field(
  input: Record<string, unknown>,
  key: string,
  label: string,
  max: number,
  required = false,
): string | null {
  const value = input[key]
  if (value === undefined || value === null || (typeof value === 'string' && !value.trim())) {
    if (required) throw new HttpError(400, `Enter ${label}.`)
    return null
  }
  if (typeof value !== 'string' || value.trim().length > max || value.includes('\0')) {
    throw new HttpError(400, `Check ${label}.`)
  }
  return value.trim()
}

export function allowedFields(input: Record<string, unknown>, names: string[]) {
  if (Object.keys(input).some((key) => !names.includes(key))) {
    throw new HttpError(400, 'The request contains an unsupported field.')
  }
}
