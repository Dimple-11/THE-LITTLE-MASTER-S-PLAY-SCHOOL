import { Phone, Mail, MapPin, Clock, MessageCircle } from 'lucide-react';
import type { SchoolSettings } from '@/types';
import { ContactForm } from './ContactForm';
import { schoolContact } from './school-contact';

export function Contact({ settings }: { settings: SchoolSettings }) {
  const { address, phone, whatsapp, email, timings, mapUrl } = schoolContact(settings);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="px-4 py-1.5 rounded-full bg-brand-yellow/40 text-brand-deepOrange font-bubble text-sm font-bold uppercase tracking-wider">
          Connect With Us
        </span>
        <h1 className="text-4xl md:text-6xl font-bubble text-brand-brown">
          Contact Our Admissions Office
        </h1>
        <p className="text-stone-600 text-lg font-medium">
          Have questions about admissions, fees, or daily school schedules? We would love to talk!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Contact Info (Left) */}
        <div className="lg:col-span-5 bg-white rounded-5xl p-8 md:p-10 border-4 border-brand-yellow shadow-card space-y-6">
          <h2 className="text-2xl font-bubble text-brand-brown">Campus Information</h2>

          <div className="space-y-4 text-sm font-semibold text-stone-700">
            {address && (
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-brand-red/10 text-brand-red flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-stone-400 block uppercase font-bold">Address</span>
                  <span>{address}</span>
                </div>
              </div>
            )}
            {phone && (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-brand-orange/10 text-brand-orange flex items-center justify-center flex-shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-stone-400 block uppercase font-bold">Direct Phone</span>
                  <a href={phone.href} className="text-brand-deepOrange hover:underline">
                    {phone.label}
                  </a>
                </div>
              </div>
            )}
            {whatsapp && (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-brand-green/10 text-brand-green flex items-center justify-center flex-shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-stone-400 block uppercase font-bold">WhatsApp Direct</span>
                  <a
                    href={whatsapp.href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-brand-green hover:underline"
                  >
                    {whatsapp.label}
                  </a>
                </div>
              </div>
            )}
            {email && (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-brand-blue/10 text-brand-blue flex items-center justify-center flex-shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-stone-400 block uppercase font-bold">Email</span>
                  <a href={email.href} className="text-brand-blue hover:underline">
                    {email.label}
                  </a>
                </div>
              </div>
            )}
            {timings && (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-brand-yellow/30 text-brand-brown flex items-center justify-center flex-shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-stone-400 block uppercase font-bold">Operating Timings</span>
                  <span>{timings}</span>
                </div>
              </div>
            )}
            {!phone && !whatsapp && !email && (
              <p className="font-medium text-stone-600">Use the enquiry form to reach the school office.</p>
            )}
          </div>

          {mapUrl && (
            <div className="pt-4 border-t border-brand-cream">
              <a
                href={mapUrl}
                target="_blank"
                rel="noreferrer"
                className="block w-full py-3 rounded-2xl bg-brand-cream hover:bg-brand-yellow/30 text-brand-brown font-bubble text-sm font-bold text-center border border-brand-orange/30 transition-all"
              >
                📍 View School on Google Maps
              </a>
            </div>
          )}
        </div>

        {/* Message / Enquiry Form (Right) */}
        <ContactForm />
      </div>
    </div>
  );
}
