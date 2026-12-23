import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getStaffTab, staffPath } from '@/admin/access';
import { AdminLogin } from '@/admin/AdminLogin';
import { AdminPage } from '@/admin/AdminPage';
import { loadStaffModule, type StaffModuleData } from '@/admin/module-data';
import { demoSessionCookie, readStaffFactors, readStaffIdentity } from '@/admin/session';
import { readStaffDirectory } from '@/admin/staff-directory';
import { isLocalStaffDemo } from '@/lib/supabase/config';
import { createServerClient } from '@/lib/supabase/server';
import { staffData } from '@/services/queries';

export default async function StaffPage({ params, searchParams }: {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<{ status?: string }>;
}) {
  const [{ path }, { status }, client] = await Promise.all([params, searchParams, createServerClient()]);

  if (!client) {
    const demo = isLocalStaffDemo();
    if (demo && (await cookies()).get(demoSessionCookie)?.value === 'active') {
      return <AdminPage role="owner" tab={getStaffTab('owner', path)} data={null} demo />;
    }
    return <AdminLogin configured={false} demo={demo} status={status} />;
  }

  let identity;
  try {
    identity = await readStaffIdentity(client);
  } catch {
    return <AdminLogin configured status="unavailable" />;
  }
  if (!identity || identity === 'denied') {
    return <AdminLogin configured denied={identity === 'denied'} status={status} />;
  }

  if (identity.aal !== 'aal2') {
    if (identity.role === 'owner') redirect(`${staffPath}/verify`);
    let factors;
    try {
      factors = await readStaffFactors(client);
    } catch {
      return <AdminLogin configured status="unavailable" />;
    }
    if (factors.all.some((factor) => factor.status === 'verified')) redirect(`${staffPath}/verify`);
  }

  const tab = getStaffTab(identity.role, path);
  let data: StaffModuleData | null = null;
  try {
    data = tab === 'staff'
      ? { tab, records: await readStaffDirectory(client, identity.authUserId) }
      : await loadStaffModule(staffData(client), tab);
  } catch {
    // The dashboard supplies a retry control for this module.
  }
  return <AdminPage role={identity.role} tab={tab} data={data} signOutFailed={status === 'sign-out-failed'} />;
}
