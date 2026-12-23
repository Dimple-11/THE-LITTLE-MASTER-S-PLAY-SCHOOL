import { redirect } from 'next/navigation';
import { staffPath } from '@/admin/access';
import { readStaffFactors, readStaffIdentity } from '@/admin/session';
import { StaffVerification } from '@/admin/StaffVerification';
import { createServerClient } from '@/lib/supabase/server';

export default async function StaffVerifyPage({ searchParams }: { searchParams: Promise<{ recovery?: string }> }) {
  const recovery = (await searchParams).recovery === '1';
  const client = await createServerClient({ recovery });
  const identity = client && await readStaffIdentity(client);
  const nextPath = recovery ? `${staffPath}/reset-password` : staffPath;
  if (!client || !identity || identity === 'denied' || identity.aal === 'aal2') redirect(nextPath);

  const factors = await readStaffFactors(client);
  const verified = factors.all.some((factor) => factor.status === 'verified');
  if (!verified && (recovery || identity.role !== 'owner')) redirect(nextPath);

  return (
    <StaffVerification
      factors={factors.totp.map((factor, index) => ({ id: factor.id, label: factor.friendly_name || `Authenticator ${index + 1}` }))}
      enroll={!verified && identity.role === 'owner' && !recovery}
      recovery={recovery}
    />
  );
}
