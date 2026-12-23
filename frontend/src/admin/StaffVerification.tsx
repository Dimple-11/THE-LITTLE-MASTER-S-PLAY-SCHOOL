'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useActionState } from 'react';
import { staffPath } from '@/admin/access';
import { signOut, updatePassword, verifyStaff } from '@/admin/actions';
import { StaffAuthCard, StaffAuthMessage } from '@/admin/AdminLogin';

const inputClass = 'w-full px-4 py-2.5 rounded-2xl bg-brand-cream border border-brand-orange/30 focus:border-brand-orange text-sm font-medium';
const actionClass = 'w-full py-3.5 rounded-2xl bg-brand-orange hover:bg-brand-deepOrange text-white font-bubble font-bold shadow-playful-orange';

export function StaffVerification({ factors, enroll, recovery }: {
  factors: { id: string; label: string }[];
  enroll: boolean;
  recovery: boolean;
}) {
  const [state, action, pending] = useActionState(verifyStaff, {});
  const factorId = state.factorId || factors[0]?.id;

  return (
    <StaffAuthCard title="Verify staff sign-in">
      <StaffAuthMessage error={state.error} />
      {state.qrCode?.startsWith('data:image/svg+xml') && state.secret && (
        <div className="mb-4 space-y-2 text-center text-sm">
          <p>Scan this code with your authenticator app, or enter the setup key manually.</p>
          <Image src={state.qrCode} unoptimized width={176} height={176} alt="Authenticator setup QR code" className="mx-auto" />
          <code className="block select-all break-all bg-brand-cream px-2 py-1">{state.secret}</code>
        </div>
      )}
      {factorId ? (
        <form action={action} className="space-y-4">
          <input type="hidden" name="recovery" value={recovery ? '1' : '0'} />
          {factors.length > 1 ? (
            <label htmlFor="staff-factor" className="block space-y-1 text-sm font-bold">
              Authenticator
              <select id="staff-factor" name="factorId" className={inputClass}>
                {factors.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
              </select>
            </label>
          ) : <input type="hidden" name="factorId" value={factorId} />}
          <label htmlFor="staff-code" className="block space-y-1 text-sm font-bold">
            Six-digit authenticator code
            <input id="staff-code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" required className={inputClass} />
          </label>
          <button disabled={pending} className={actionClass}>{pending ? 'Verifying…' : 'Verify code'}</button>
        </form>
      ) : enroll ? (
        <form action={action} className="space-y-4">
          <p className="text-sm">Link an authenticator app to protect your owner account.</p>
          <button name="intent" value="enroll" disabled={pending} className={actionClass}>
            {pending ? 'Setting up…' : 'Set up authenticator'}
          </button>
        </form>
      ) : (
        <StaffAuthMessage error="A registered authenticator app is required. Contact the school administrator for help." />
      )}
      <form action={signOut} className="mt-5 text-center">
        <button className="text-xs font-semibold text-brand-blue hover:underline">Sign out</button>
      </form>
    </StaffAuthCard>
  );
}

export function StaffPasswordReset({ expired }: { expired: boolean }) {
  const [state, action, pending] = useActionState(updatePassword, {});

  return (
    <StaffAuthCard title="Reset your password">
      {expired ? (
        <>
          <StaffAuthMessage error="The reset link is invalid or expired. Request a new link from the sign-in screen." />
          <Link href={staffPath} className="text-sm font-semibold text-brand-blue hover:underline">Return to sign-in</Link>
        </>
      ) : (
        <form action={action} className="space-y-4">
          <StaffAuthMessage error={state.error} />
          <label htmlFor="staff-new-password" className="block space-y-1 text-sm font-bold">
            New password
            <input id="staff-new-password" name="password" type="password" autoComplete="new-password" minLength={12} required className={inputClass} />
          </label>
          <label htmlFor="staff-confirm-password" className="block space-y-1 text-sm font-bold">
            Confirm new password
            <input id="staff-confirm-password" name="confirmPassword" type="password" autoComplete="new-password" minLength={12} required className={inputClass} />
          </label>
          <p className="text-xs text-stone-500">Use at least 12 characters.</p>
          <button disabled={pending} className={actionClass}>{pending ? 'Updating…' : 'Update password'}</button>
        </form>
      )}
    </StaffAuthCard>
  );
}
