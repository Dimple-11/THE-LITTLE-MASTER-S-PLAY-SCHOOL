import Image from 'next/image';
import Link from 'next/link';
import { HelpCircle, Bell, Shirt, ChevronRight, Calendar } from 'lucide-react';
import type { FAQ, Announcement } from '@/types';

interface ParentsProps {
  faqs: FAQ[];
  announcements: Announcement[];
}

export function Parents({ faqs, announcements }: ParentsProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="px-4 py-1.5 rounded-full bg-brand-yellow/40 text-brand-deepOrange font-bubble text-sm font-bold uppercase tracking-wider">
          Parents&apos; Corner
        </span>
        <h1 className="text-4xl md:text-5xl font-bubble text-brand-brown">Information for Parents</h1>
        <p className="text-stone-600 text-lg font-medium">
          Frequently asked questions, important notices and uniform information.
        </p>
      </div>

      {/* Announcements */}
      <section className="space-y-4">
        <h2 className="text-2xl md:text-3xl font-bubble text-brand-brown flex items-center gap-2">
          <Bell className="w-6 h-6 text-brand-orange" /> Important Announcements
        </h2>
        {announcements.length === 0 ? (
          <div className="bg-white rounded-3xl p-6 border-2 border-brand-yellow text-stone-600 font-medium">
            No announcements at the moment.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {announcements.map((a) => (
              <div key={a.id} className="bg-white rounded-3xl p-5 border-2 border-brand-orange/30 shadow-card">
                <div className="flex items-center gap-2 text-xs font-bold text-brand-deepOrange uppercase tracking-wider mb-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <time dateTime={a.published_date}>{a.published_date}</time>
                </div>
                <h3 className="font-bubble text-lg text-brand-brown mb-1">{a.title}</h3>
                <p className="text-stone-600 text-sm font-medium">{a.content}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* FAQs */}
      <section className="space-y-4">
        <h2 className="text-2xl md:text-3xl font-bubble text-brand-brown flex items-center gap-2">
          <HelpCircle className="w-6 h-6 text-brand-blue" /> Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {faqs.map((faq) => (
            <details key={faq.id} name="parents-faqs" className="group bg-white rounded-3xl border-2 border-brand-yellow shadow-sm overflow-hidden">
              <summary className="flex items-center justify-between gap-3 px-5 py-4 list-none cursor-pointer text-left font-bubble text-base text-brand-brown font-bold">
                <span>{faq.question}</span>
                <ChevronRight className="w-5 h-5 shrink-0 text-brand-orange transition-transform group-open:rotate-90" />
              </summary>
              <p className="px-5 pb-4 text-stone-600 text-sm font-medium leading-relaxed">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Uniform */}
      <section className="space-y-4">
        <h2 className="text-2xl md:text-3xl font-bubble text-brand-brown flex items-center gap-2">
          <Shirt className="w-6 h-6 text-brand-green" /> School Uniform
        </h2>
        <div className="bg-white rounded-5xl p-8 border-4 border-brand-yellow/60 shadow-card grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <Image src="/dress.png" alt="School uniform reference" width={1086} height={1448} sizes="224px" className="w-56 h-auto mx-auto drop-shadow-xl" />
          <div className="space-y-3 text-stone-600 font-medium text-sm">
            <p>
              Our uniform is designed for comfort, safety and a sense of belonging. Detailed dress-code guidelines are
              managed by school administration.
            </p>
            <p className="text-xs text-stone-500">For specific guidelines, please contact the school office.</p>
          </div>
        </div>
      </section>

      <div className="text-center">
        <Link
          href="/admissions"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-brand-orange text-white font-bubble text-base font-bold shadow-playful-orange hover:scale-105 active:scale-95 transition-all"
        >
          Enquire for Admission <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
