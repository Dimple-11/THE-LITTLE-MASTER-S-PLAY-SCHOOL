'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useTransition } from 'react';

export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    console.error('[AppError]', error);
  }, [error]);

  function retry() {
    startTransition(() => {
      router.refresh();
      reset();
    });
  }

  return (
    <main className="school-site min-h-[60vh] flex flex-col items-center justify-center p-6 text-center space-y-4">
      <h1 className="text-4xl font-bubble text-brand-brown">This page couldn&apos;t load</h1>
      <p className="text-stone-600 max-w-md font-medium">Please try again in a moment.</p>
      <button type="button" onClick={retry} disabled={pending} className="px-6 py-3 rounded-full bg-brand-orange text-white font-bubble font-bold">
        {pending ? 'Loading…' : 'Try again'}
      </button>
    </main>
  );
}
