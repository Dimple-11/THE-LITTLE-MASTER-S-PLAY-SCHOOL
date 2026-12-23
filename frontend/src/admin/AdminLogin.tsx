'use client';

import Image from 'next/image';
import { type ReactNode, useActionState, useState } from 'react';
import { Lock, Mail } from 'lucide-react';
import { authenticate, signOut } from '@/admin/actions';

export function StaffAuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-brand-cream flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border-4 border-brand-yellow rounded-5xl p-8 shadow-card">
        <div className="text-center mb-6">
          <Image
            src="/logo.png"
            width={80}
            height={80}
            alt="The Little Master's Play Way School"
            className="w-20 h-20 mx-auto object-contain drop-shadow-md mb-2"
          />
          <h1 className="text-2xl md:text-3xl font-bubble text-brand-brown">{title}</h1>
        </div>
        {children}
      </div>
    </div>
  );
}

export function StaffAuthMessage({ error, message }: { error?: string; message?: string }) {
  if (error) {
    return <p role="alert" className="mb-4 p-3 rounded-2xl bg-red-50 border border-red-200 text-brand-red text-xs font-semibold">{error}</p>;
  }
  if (message) {
    return <p role="status" className="mb-4 p-3 rounded-2xl bg-brand-cream text-brand-brown text-xs font-semibold">{message}</p>;
  }
  return null;
}

const statusMessages = {
  'access-denied': { error: 'This account does not have active staff access.' },
  'recovery-expired': { error: 'The password reset link is invalid or expired. Request a new link below.' },
  'password-updated': { message: 'Password updated. Sign in with your new password.' },
  'unavailable': { error: 'Staff access is temporarily unavailable. Try again shortly.' },
};

interface AdminLoginProps {
  configured: boolean;
  demo?: boolean;
  denied?: boolean;
  status?: string;
}

export function AdminLogin({ configured, demo = false, denied = false, status }: AdminLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [state, action, pending] = useActionState(authenticate, {});
  const initialMessage = status && Object.prototype.hasOwnProperty.call(statusMessages, status)
    ? statusMessages[status as keyof typeof statusMessages]
    : {};

  return (
    <StaffAuthCard title="School Administration">
      <p className="text-stone-500 text-xs font-semibold mb-5 text-center">
        Sign in to manage admissions, gallery, notices &amp; settings
      </p>
      <StaffAuthMessage {...initialMessage} {...(denied && statusMessages['access-denied'])} {...state} />
      {!configured && !demo ? (
        <StaffAuthMessage error="Staff sign-in is temporarily unavailable." />
      ) : (
        <form action={action} className="space-y-4">
          <div>
            <label htmlFor="staff-email" className="block text-xs font-bold uppercase tracking-wider text-brand-brown mb-1">
              Admin Email
            </label>
            <div className="relative">
              <Mail aria-hidden="true" className="absolute left-3.5 top-3 w-4 h-4 text-stone-400" />
              <input
                id="staff-email"
                name="email"
                autoComplete="username"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-brand-cream border border-brand-orange/30 focus:border-brand-orange text-sm font-medium outline-none"
              />
            </div>
          </div>
          <div>
            <label htmlFor="staff-password" className="block text-xs font-bold uppercase tracking-wider text-brand-brown mb-1">
              Password
            </label>
            <div className="relative">
              <Lock aria-hidden="true" className="absolute left-3.5 top-3 w-4 h-4 text-stone-400" />
              <input
                id="staff-password"
                name="password"
                autoComplete="current-password"
                type="password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-brand-cream border border-brand-orange/30 focus:border-brand-orange text-sm font-medium outline-none"
              />
            </div>
          </div>
          <button type="submit" disabled={pending} className="w-full py-3.5 rounded-2xl bg-brand-orange hover:bg-brand-deepOrange text-white font-bubble text-base font-bold shadow-playful-orange transition-all cursor-pointer mt-2">
            {pending ? 'Please wait…' : 'Enter Administration Portal'}
          </button>
          {configured && (
            <div className="text-right">
              <button type="submit" name="intent" value="recover" formNoValidate disabled={pending} className="text-xs font-semibold text-brand-blue hover:underline">
                Forgot password?
              </button>
            </div>
          )}
        </form>
      )}
      {demo && process.env.NODE_ENV === 'development' && (
        <div className="mt-6 pt-5 border-t border-brand-cream text-center">
          <button
            type="button"
            onClick={() => {
              setEmail('admin@thelittlemasters.edu.in');
              setPassword('playway123');
            }}
            className="px-4 py-1.5 rounded-full bg-brand-peach/80 hover:bg-brand-yellow/50 text-brand-deepOrange font-bubble text-xs font-bold border border-brand-orange/30 transition-all"
          >
            Fill local demo credentials
          </button>
        </div>
      )}
      {denied && (
        <form action={signOut} className="mt-4 text-center">
          <button className="text-xs font-semibold text-brand-blue hover:underline">Sign out</button>
        </form>
      )}
    </StaffAuthCard>
  );
}
