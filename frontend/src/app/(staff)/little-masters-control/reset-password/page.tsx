import { redirect } from 'next/navigation';
import { staffPath } from '@/admin/access';
import { readStaffFactors, readStaffIdentity } from '@/admin/session';
import { StaffPasswordReset } from '@/admin/StaffVerification';
import { createServerClient } from '@/lib/supabase/server';

export default async function StaffPasswordResetPage() {
  const client = await createServerClient({ recovery: true });
  const identity = client && await readStaffIdentity(client);
  if (!client || !identity || identity === 'denied') return <StaffPasswordReset expired />;

  if (identity.aal !== 'aal2' && (await readStaffFactors(client)).all.some((factor) => factor.status === 'verified')) {
    redirect(`${staffPath}/verify?recovery=1`);
  }
  return <StaffPasswordReset expired={false} />;
}
