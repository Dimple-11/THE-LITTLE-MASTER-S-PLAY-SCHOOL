import { createServerClient as createSupabaseServerClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { getSupabaseConfig } from './config';

export async function createServerClient({ recovery = false } = {}): Promise<SupabaseClient | null> {
  const config = getSupabaseConfig();
  if (!config) return null;

  const cookieStore = await cookies();
  return createSupabaseServerClient(config.url, config.publishableKey, {
    cookieOptions: {
      secure: process.env.NODE_ENV === 'production',
      ...(recovery && { name: 'lmpw-staff-recovery', httpOnly: true }),
    },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) },
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, {
            ...options,
            // The recovery session stays separate from the dashboard and expires quickly.
            ...(recovery && options.maxAge !== 0 && { maxAge: 15 * 60 }),
          }));
        } catch {
          // Server Components use the session already refreshed by the proxy.
        }
      },
    },
  });
}
