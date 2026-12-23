'use client';

import { useRef, useState } from 'react';
import { Turnstile, type TurnstileInstance } from '@marsidev/react-turnstile';
import { getSupabaseConfig } from '@/lib/supabase/config';

const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const config = getSupabaseConfig();
const unavailable = 'Online enquiries are currently unavailable. Please contact the school by phone.';

function responseMessage(status: number) {
  switch (status) {
    case 400:
    case 422: return 'Please check your name, phone number and other details, then try again.';
    case 403: return 'Verification failed. Please complete the security check again.';
    case 409: return 'We could not accept this enquiry. Please check availability with the school.';
    case 429: return 'Please wait a few minutes before trying again.';
    default: return 'We could not confirm receipt. Please retry with the same details.';
  }
}

export function useEnquiry(kind: 'contact' | 'admission') {
  const widget = useRef<TurnstileInstance>(undefined);
  const pending = useRef(false);
  const retry = useRef<{ id: string; payload: string } | null>(null);
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState('');

  async function submit(fields: Record<string, string | undefined>) {
    if (pending.current || !config || !siteKey || !token) return;
    pending.current = true;
    setSubmitting(true);
    setError('');
    try {
      const clean = Object.fromEntries(Object.entries(fields)
        .map(([key, value]) => [key, value?.trim()]).filter(([, value]) => value));
      const payload = JSON.stringify(clean);
      if (retry.current?.payload !== payload) retry.current = { id: crypto.randomUUID(), payload };
      const res = await fetch(new URL('/functions/v1/submit-enquiry', config.url), {
        method: 'POST',
        headers: { apikey: config.publishableKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...clean, kind, request_id: retry.current.id, turnstile_token: token }),
        signal: AbortSignal.timeout(20000),
      });
      if (!res.ok) {
        setError(responseMessage(res.status));
        return;
      }
      const result = await res.json();
      if (typeof result?.reference_id !== 'string' || !result.reference_id.trim()) {
        setError(responseMessage(500));
        return;
      }
      retry.current = null;
      setSubmittedRef(result.reference_id);
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        void import('canvas-confetti').then(({ default: celebrate }) =>
          celebrate({ particleCount: 50, spread: 60, origin: { y: 0.7 } }),
        ).catch(() => {});
      }
    } catch {
      setError(responseMessage(500));
    } finally {
      pending.current = false;
      setSubmitting(false);
      setToken('');
      widget.current?.reset();
    }
  }

  const verification = (
    <>
      {config && siteKey ? (
        <Turnstile ref={widget} siteKey={siteKey} options={{ action: 'enquiry', size: 'flexible' }}
          onSuccess={setToken} onExpire={() => setToken('')}
          onError={() => { setToken(''); setError('Verification could not load. Check your connection and retry.'); }} />
      ) : (
        <p role="status" className="text-sm font-semibold text-brand-brown">
          {!config && (process.env.NODE_ENV === 'development' || process.env.NEXT_PUBLIC_DEMO_MODE === 'true')
            ? 'Preview only. This form cannot send or save your details.' : unavailable}
        </p>
      )}
      {error && <p role="alert" className="text-sm font-semibold text-red-800">{error}</p>}
    </>
  );

  return { submit, verification, submittedRef, isSubmitting, disabled: isSubmitting || !token,
    reset: () => { setSubmittedRef(''); setError(''); } };
}
