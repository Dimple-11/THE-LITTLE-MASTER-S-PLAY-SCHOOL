'use client';

import type { FormEvent } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';
import { useEnquiry } from '@/components/common/useEnquiry';

export function ContactForm() {
  const { submit, verification, submittedRef, isSubmitting, disabled, reset } = useEnquiry('contact');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void submit({
      parent_name: String(form.get('parent_name')),
      phone: String(form.get('phone')),
      email: String(form.get('email')),
      message: String(form.get('message')),
    });
  }

  return (
    <div className="lg:col-span-7 bg-white rounded-5xl p-8 md:p-10 border-4 border-brand-orange/30 shadow-card">
      {submittedRef ? (
        <div role="status" className="text-center py-8 space-y-4">
          <div className="w-16 h-16 rounded-full bg-brand-green/20 text-brand-green flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h3 className="text-3xl font-bubble text-brand-brown">Message Sent with Joy!</h3>
          <p className="text-stone-600 font-medium">
            Thank you for contacting us. Your reference number is <strong className="text-brand-deepOrange">{submittedRef}</strong>.
          </p>
          <button
            onClick={reset}
            className="px-6 py-2.5 rounded-full bg-brand-orange text-white font-bubble text-sm font-bold shadow-playful-orange"
          >
            Send Another Message
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-orange block mb-1">
              Send A Message
            </span>
            <h3 className="text-2xl font-bubble text-brand-brown">Send Us An Enquiry</h3>
          </div>

          <div>
            <label htmlFor="contact-parent_name" className="block text-xs font-bold uppercase tracking-wider text-brand-brown mb-1">
              Your Full Name *
            </label>
            <input
              required
              id="contact-parent_name" name="parent_name" minLength={2} maxLength={100} autoComplete="name"
              placeholder="e.g. Sunita Mehta"
              className="w-full px-4 py-2.5 rounded-2xl bg-brand-cream border border-brand-orange/30 outline-none focus:border-brand-orange text-sm font-medium"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="contact-phone" className="block text-xs font-bold uppercase tracking-wider text-brand-brown mb-1">
                Phone / Mobile *
              </label>
              <input
                required
                id="contact-phone" name="phone" type="tel" minLength={10} maxLength={15} autoComplete="tel"
                placeholder="+91 98765 43210"
                className="w-full px-4 py-2.5 rounded-2xl bg-brand-cream border border-brand-orange/30 outline-none focus:border-brand-orange text-sm font-medium"
              />
            </div>
            <div>
              <label htmlFor="contact-email" className="block text-xs font-bold uppercase tracking-wider text-brand-brown mb-1">
                Email Address
              </label>
              <input
                type="email"
                id="contact-email" name="email" autoComplete="email" maxLength={254}
                placeholder="parent@example.com"
                className="w-full px-4 py-2.5 rounded-2xl bg-brand-cream border border-brand-orange/30 outline-none focus:border-brand-orange text-sm font-medium"
              />
            </div>
          </div>

          <div>
            <label htmlFor="contact-message" className="block text-xs font-bold uppercase tracking-wider text-brand-brown mb-1">
              Your Message or Question *
            </label>
            <textarea
              rows={3}
              id="contact-message" name="message" required minLength={2} maxLength={1000}
              placeholder="How can we assist you?"
              className="w-full px-4 py-2.5 rounded-2xl bg-brand-cream border border-brand-orange/30 outline-none focus:border-brand-orange text-sm font-medium resize-none"
            />
          </div>

          <p className="text-xs text-stone-600">We’ll use your details to respond to this message.</p>
          {verification}
          <button
            type="submit"
            disabled={disabled}
            className="w-full py-3.5 rounded-2xl bg-brand-orange hover:bg-brand-deepOrange text-white font-bubble text-base font-bold shadow-playful-orange hover:scale-102 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{isSubmitting ? 'Sending…' : 'Submit Message'}</span>
          </button>
        </form>
      )}
    </div>
  );
}
