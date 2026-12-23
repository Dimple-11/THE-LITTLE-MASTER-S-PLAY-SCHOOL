import { createClient } from 'npm:@supabase/supabase-js@2.121.0'
import { HttpError, requiredEnv } from './http.ts'

function defaultKey(name: string): string | undefined {
  const keys = Deno.env.get(name)
  return keys ? JSON.parse(keys).default : undefined
}

export function serviceClient() {
  return createClient(
    requiredEnv('SUPABASE_URL'),
    defaultKey('SUPABASE_SECRET_KEYS') || requiredEnv('SUPABASE_SERVICE_ROLE_KEY'),
    {
      auth: { autoRefreshToken: false, persistSession: false },
    },
  )
}

export type Service = ReturnType<typeof serviceClient>

export async function rpc<T>(client: Service, name: string, fields: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await client.rpc(name, fields)
  if (error?.code === '42501') throw new HttpError(403, 'You do not have permission for this action.')
  if (error) throw new Error('Database operation failed')
  return data as T
}

export async function staffUser(request: Request, ownerRequired = false): Promise<string> {
  const authorization = request.headers.get('Authorization') ?? ''
  const token = /^Bearer ([^\s]+)$/i.exec(authorization)?.[1]
  if (!token) throw new HttpError(401, 'Sign in to continue.')
  const client = createClient(
    requiredEnv('SUPABASE_URL'),
    defaultKey('SUPABASE_PUBLISHABLE_KEYS') || requiredEnv('SUPABASE_ANON_KEY'),
    {
      global: { headers: { Authorization: authorization } },
      auth: { autoRefreshToken: false, persistSession: false },
    },
  )
  const { data, error } = await client.auth.getUser(token)
  if (error && error.status && error.status >= 500) throw new Error('Authentication service unavailable')
  if (error || !data.user) throw new HttpError(401, 'Sign in to continue.')
  const role = await rpc<string | null>(client, 'current_staff_role')
  if (ownerRequired || role === 'owner') {
    if (role !== 'owner' || !await rpc<boolean>(client, 'is_verified_owner')) {
      throw new HttpError(403, 'An owner must verify their second factor for this action.')
    }
  } else if (role !== 'editor') {
    throw new HttpError(403, 'Gallery access is unavailable for this account.')
  }
  return data.user.id
}

export async function limit(client: Service, bucket: string, maximum: number) {
  if (!await rpc<boolean>(client, 'consume_school_rate_limit', { p_bucket: bucket, p_limit: maximum })) {
    throw new HttpError(429, 'Too many requests. Please try again in a few minutes.')
  }
}
