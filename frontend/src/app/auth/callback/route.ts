import { NextResponse, type NextRequest } from 'next/server';
import { staffPath } from '@/admin/access';
import { readStaffIdentity } from '@/admin/session';
import { createServerClient } from '@/lib/supabase/server';

function redirectTo(path: string) {
  return new NextResponse(null, { status: 303, headers: { Location: path, 'Cache-Control': 'private, no-store' } });
}

export async function GET(request: NextRequest) {
  const client = await createServerClient({ recovery: true });
  const params = request.nextUrl.searchParams;
  const code = params.get('code');
  const tokenHash = params.get('token_hash');
  const expired = `${staffPath}?status=recovery-expired`;

  if (!client) return redirectTo(expired);

  if (code) {
    const flowId = params.get('sb_flow_id');
    const { data, error } = await client.auth.exchangeCodeForSession(code, flowId ? { flowId } : undefined);
    if (error) return redirectTo(expired);
    if (!('redirectType' in data) || data.redirectType !== 'recovery') {
      await client.auth.signOut({ scope: 'local' });
      return redirectTo(expired);
    }
  } else if (tokenHash && params.get('type') === 'recovery') {
    const { error } = await client.auth.verifyOtp({ token_hash: tokenHash, type: 'recovery' });
    if (error) return redirectTo(expired);
  } else {
    return redirectTo(expired);
  }

  try {
    const identity = await readStaffIdentity(client);
    if (identity && identity !== 'denied') {
      return redirectTo(`${staffPath}/reset-password`);
    }
  } catch {
    await client.auth.signOut({ scope: 'local' });
    return redirectTo(`${staffPath}?status=unavailable`);
  }

  await client.auth.signOut({ scope: 'local' });
  return redirectTo(`${staffPath}?status=access-denied`);
}
