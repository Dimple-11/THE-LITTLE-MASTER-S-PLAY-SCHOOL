import Link from 'next/link';
import { Home } from 'lucide-react';

export function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center space-y-4">
      <div aria-hidden="true" className="w-24 h-24 rounded-full bg-brand-yellow/40 flex items-center justify-center font-bubble text-5xl">🧸</div>
      <h1 className="text-4xl font-bubble text-brand-brown">Oops, Little Explorer!</h1>
      <p className="text-stone-600 max-w-md font-medium">
        This page seems to be playing hide-and-seek. Let&apos;s head back to our cheerful school home!
      </p>
      <Link href="/" className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-brand-orange text-white font-bubble text-base font-bold shadow-playful-orange hover:scale-105 active:scale-95 transition-all">
        <Home className="w-4 h-4" /> Back to Homepage
      </Link>
    </div>
  );
}
