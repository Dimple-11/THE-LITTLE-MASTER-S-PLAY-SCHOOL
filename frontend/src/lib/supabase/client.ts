import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseConfig } from './config';

export { isSupabaseConfigured } from './config';

export function getBrowserClient(): SupabaseClient | null {
  const config = getSupabaseConfig();
  if (typeof window === 'undefined' || !config) return null;

  return createBrowserClient(config.url, config.publishableKey, {
    cookieOptions: { secure: window.location.protocol === 'https:' },
  });
}
