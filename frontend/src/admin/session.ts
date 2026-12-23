import type { SupabaseClient } from '@supabase/supabase-js';
import { isStaffRole, type StaffRole } from './access';

export const demoSessionCookie = 'lmpw_staff_demo';

interface StaffIdentity {
  authUserId: string;
  role: StaffRole;
  aal: 'aal1' | 'aal2';
}

export async function readStaffIdentity(client: SupabaseClient): Promise<StaffIdentity | 'denied' | null> {
  const { data } = await client.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub || !claims.session_id) return null;

  const { data: admin, error } = await client.from('admins')
    .select('role')
    .eq('auth_user_id', claims.sub)
    .eq('is_active', true)
    .maybeSingle();

  if (error) throw new Error('Staff access could not be checked.');
  if (!isStaffRole(admin?.role)) return 'denied';
  return { authUserId: claims.sub, role: admin.role, aal: claims.aal === 'aal2' ? 'aal2' : 'aal1' };
}

export async function readStaffFactors(client: SupabaseClient) {
  const { data, error } = await client.auth.mfa.listFactors();
  if (error) throw new Error('Staff verification could not be checked.');
  return data;
}
