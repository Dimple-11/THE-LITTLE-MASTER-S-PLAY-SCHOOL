import 'server-only';

import type { SupabaseClient } from '@supabase/supabase-js';
import type { StaffRole } from '@/admin/access';

export interface StaffDirectoryRecord {
  id: string;
  full_name: string;
  email: string;
  role: StaffRole;
  is_active: boolean;
  updated_at: string;
  linked: boolean;
  self: boolean;
}

export async function readStaffDirectory(client: SupabaseClient, authUserId: string): Promise<StaffDirectoryRecord[]> {
  const { data, error } = await client.from('admins')
    .select('id,auth_user_id,full_name,email,role,is_active,updated_at')
    .order('full_name')
    .order('id');

  if (error) throw new Error('Staff directory could not be loaded.');
  return data.map(({ auth_user_id, ...staff }) => ({
    ...staff,
    linked: Boolean(auth_user_id),
    self: auth_user_id === authUserId,
  }));
}
