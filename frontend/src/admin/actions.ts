'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { staffPath } from '@/admin/access';
import { demoSessionCookie, readStaffFactors, readStaffIdentity } from '@/admin/session';
import { isLocalStaffDemo } from '@/lib/supabase/config';
import { createServerClient } from '@/lib/supabase/server';

interface AuthMessage {
  error?: string;
  message?: string;
}

interface VerificationState extends AuthMessage {
  factorId?: string;
  qrCode?: string;
  secret?: string;
}

function readString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === 'string' ? value : '';
}

function readEmail(formData: FormData) {
  const email = readString(formData, 'email').trim();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : '';
}

export async function authenticate(_previous: AuthMessage, formData: FormData): Promise<AuthMessage> {
  return formData.get('intent') === 'recover' ? requestRecovery(formData) : signIn(formData);
}

async function signIn(formData: FormData): Promise<AuthMessage> {
  const email = readEmail(formData);
  const password = readString(formData, 'password');
  if (!email || !password) return { error: 'Enter your staff email and password.' };

  const client = await createServerClient();
  const cookieStore = await cookies();
  if (!client) {
    if (!isLocalStaffDemo()) return { error: 'Staff sign-in is temporarily unavailable.' };
    if (email !== 'admin@thelittlemasters.edu.in' || password !== 'playway123') {
      return { error: 'Use the local demo credentials to enter.' };
    }
    cookieStore.set(demoSessionCookie, 'active', { httpOnly: true, sameSite: 'lax', path: staffPath });
    redirect(staffPath);
  }

  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) return { error: 'Could not sign in. Check your details and try again.' };

  redirect(staffPath);
}

async function getRecoveryOrigin() {
  const previewHost = process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_URL;
  const configured = previewHost ? `https://${previewHost}` : process.env.SITE_URL;
  if (configured) {
    try {
      const url = new URL(configured);
      if (url.protocol === 'https:') return url.origin;
      if (url.protocol === 'http:' && process.env.NODE_ENV === 'development') return url.origin;
    } catch {
      return null;
    }
  }

  if (process.env.NODE_ENV === 'development') {
    const origin = (await headers()).get('origin');
    if (origin) {
      const url = URL.parse(origin);
      if (url && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) return url.origin;
    }
  }
  return null;
}

async function requestRecovery(formData: FormData): Promise<AuthMessage> {
  const email = readEmail(formData);
  if (!email) return { error: 'Enter your staff email to request a password reset.' };

  const [client, origin] = await Promise.all([createServerClient({ recovery: true }), getRecoveryOrigin()]);
  if (!client || !origin) return { error: 'Password recovery is temporarily unavailable.' };

  const { error } = await client.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback`,
  });
  if (error && error.status && error.status >= 500) return { error: 'Password recovery is temporarily unavailable.' };
  return { message: 'If an account exists for that email, you will receive a reset link.' };
}

export async function updatePassword(_previous: AuthMessage, formData: FormData): Promise<AuthMessage> {
  const password = readString(formData, 'password');
  if (password.length < 12) return { error: 'Use at least 12 characters for the new password.' };
  if (password !== readString(formData, 'confirmPassword')) return { error: 'The passwords do not match.' };

  const client = await createServerClient({ recovery: true });
  const identity = client && await readStaffIdentity(client);
  if (!client || !identity || identity === 'denied') {
    return { error: 'The reset link has expired. Request a new link from the sign-in screen.' };
  }
  if (identity.aal !== 'aal2' && (await readStaffFactors(client)).all.some((factor) => factor.status === 'verified')) {
    redirect(`${staffPath}/verify?recovery=1`);
  }

  const { error } = await client.auth.updateUser({ password });
  if (error) return { error: 'Could not update the password. Check the password requirements and try again.' };

  await client.auth.signOut({ scope: 'global' });
  redirect(`${staffPath}?status=password-updated`);
}

export async function signOut() {
  const client = await createServerClient();
  const cookieStore = await cookies();
  cookieStore.delete({ name: demoSessionCookie, path: staffPath });
  const recovery = await createServerClient({ recovery: true });
  await recovery?.auth.signOut({ scope: 'local' });
  if (client) {
    const { error } = await client.auth.signOut({ scope: 'local' });
    if (error) redirect(`${staffPath}?status=sign-out-failed`);
  }
  redirect(staffPath);
}

export async function verifyStaff(_previous: VerificationState, formData: FormData): Promise<VerificationState> {
  return formData.get('intent') === 'enroll' ? beginVerification() : verifyFactor(_previous, formData);
}

async function beginVerification(): Promise<VerificationState> {
  const client = await createServerClient();
  const identity = client && await readStaffIdentity(client);
  if (!client || !identity || identity === 'denied' || identity.role !== 'owner') {
    return { error: 'Sign in as an owner to set up an authenticator.' };
  }

  const factors = await readStaffFactors(client);
  if (factors.all.some((factor) => factor.status === 'verified')) {
    return { error: 'An authenticator is already registered. Return to verification and enter its code.' };
  }

  for (const factor of factors.all) {
    if (factor.factor_type === 'totp' && factor.status === 'unverified') {
      await client.auth.mfa.unenroll({ factorId: factor.id });
    }
  }

  const { data, error } = await client.auth.mfa.enroll({ factorType: 'totp' });
  if (error) return { error: 'Could not set up an authenticator. Try again.' };
  return { factorId: data.id, qrCode: data.totp.qr_code, secret: data.totp.secret };
}

async function verifyFactor(previous: VerificationState, formData: FormData): Promise<VerificationState> {
  const recovery = readString(formData, 'recovery') === '1';
  const client = await createServerClient({ recovery });
  const identity = client && await readStaffIdentity(client);
  if (!client || !identity || identity === 'denied') return { error: 'Sign in again to continue verification.' };

  const factorId = readString(formData, 'factorId');
  const code = readString(formData, 'code').trim();
  const factors = await readStaffFactors(client);
  const verifiedFactor = factors.totp.some((factor) => factor.id === factorId);
  const ownerSetup = identity.role === 'owner' && !recovery &&
    !factors.all.some((factor) => factor.status === 'verified') &&
    factors.all.some((factor) => factor.id === factorId && factor.factor_type === 'totp');

  if ((!verifiedFactor && !ownerSetup) || !/^\d{6}$/.test(code)) {
    return { ...previous, error: 'Enter the six-digit code from your authenticator app.' };
  }

  const { error } = await client.auth.mfa.challengeAndVerify({ factorId, code });
  if (error) return { ...previous, error: 'That code could not be verified. Enter a fresh code and try again.' };
  redirect(recovery ? `${staffPath}/reset-password` : staffPath);
}
