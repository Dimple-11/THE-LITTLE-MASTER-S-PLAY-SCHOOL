'use server';

import { refresh } from 'next/cache';
import { z } from 'zod';
import { readStaffIdentity } from '@/admin/session';
import { createServerClient } from '@/lib/supabase/server';

export interface StaffActionState {
  message?: string;
  error?: string;
}

const role = z.enum(['owner', 'admissions', 'editor']);
const provisionInput = z.object({
  auth_user_id: z.string().trim().uuid(),
  full_name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(254),
  role,
});
const changeInput = z.object({
  id: z.string().uuid(),
  updated_at: z.string().datetime({ offset: true }),
  role,
  status: z.enum(['active', 'inactive']),
});

async function verifiedOwner() {
  const client = await createServerClient();
  const identity = client && await readStaffIdentity(client);
  if (!client || !identity || identity === 'denied' || identity.role !== 'owner' || identity.aal !== 'aal2') return null;
  return { client, authUserId: identity.authUserId };
}

const accessRequired = { error: 'Sign in as a verified owner to manage staff.' };
const writeFailed = { error: 'Could not save staff access. Try again.' };

export async function provisionStaff(_previous: StaffActionState, formData: FormData): Promise<StaffActionState> {
  const input = provisionInput.safeParse(Object.fromEntries(formData));
  if (!input.success) return { error: 'Enter a valid Auth user UUID, full name, staff email and role.' };

  try {
    const owner = await verifiedOwner();
    if (!owner) return accessRequired;

    const { error } = await owner.client.from('admins').insert({ ...input.data, is_active: true });
    if (error?.code === '23503') return { error: 'That UUID does not match an existing Auth user.' };
    if (error?.code === '23505') return { error: 'That Auth account already has a staff record. Edit the existing record below.' };
    if (error?.code === '42501') return accessRequired;
    if (error) return writeFailed;
  } catch {
    return writeFailed;
  }

  refresh();
  return { message: 'Staff access granted.' };
}

export async function updateStaff(_previous: StaffActionState, formData: FormData): Promise<StaffActionState> {
  const input = changeInput.safeParse(Object.fromEntries(formData));
  if (!input.success) return { error: 'Refresh the staff directory and choose a valid role and status.' };
  const { id, updated_at, role, status } = input.data;
  const isActive = status === 'active';
  const stale = { error: 'This record changed since you opened it. Refresh the directory and try again.' };

  try {
    const owner = await verifiedOwner();
    if (!owner) return accessRequired;

    const { data: target, error: readError } = await owner.client.from('admins')
      .select('auth_user_id,updated_at')
      .eq('id', id)
      .maybeSingle();

    if (readError?.code === '42501') return accessRequired;
    if (readError) return writeFailed;
    if (!target || target.updated_at !== updated_at) return stale;
    if (!isActive && target.auth_user_id === owner.authUserId) return { error: 'You cannot deactivate your own account.' };
    if (isActive && !target.auth_user_id) return { error: 'An active staff record must be linked to an existing Auth account.' };

    const { data: updated, error } = await owner.client.from('admins')
      .update({ role, is_active: isActive })
      .eq('id', id)
      .eq('updated_at', updated_at)
      .select('id')
      .maybeSingle();

    if (error?.code === '23514') return { error: 'Keep at least one linked, active owner.' };
    if (error?.code === '42501') return accessRequired;
    if (error) return writeFailed;
    if (!updated) return stale;
  } catch {
    return writeFailed;
  }

  refresh();
  return { message: 'Staff access updated.' };
}
