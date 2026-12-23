import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AdmissionButton } from '@/components/common/AdmissionProvider';
import { Phone, Mail, MapPin, Clock, MessageCircle, Sparkles, Instagram } from 'lucide-react';
import type { Program, SchoolSettings } from '@/types';
import { schoolContact } from '@/features/Contact/school-contact';

interface FooterProps {
  settings: SchoolSettings;
  programs: Program[];
}

const schoolInstagram = 'https://www.instagram.com/the_little_masters_play_school/';

function instagramProfile(configured?: string) {
  if (configured) {
    try {
      const profile = new URL(configured);
      const isInstagram = ['instagram.com', 'www.instagram.com'].includes(profile.host);
      if (profile.protocol === 'https:' && isInstagram && !profile.username && !profile.password
        && /^\/[a-z\d._]{1,30}\/?$/i.test(profile.pathname)) {
        return profile.href;
      }
    } catch {
      return schoolInstagram;
    }
  }
  return schoolInstagram;
}

export const Footer: React.FC<FooterProps> = ({ settings, programs }) => {
  const { address, phone, whatsapp, email, timings } = schoolContact(settings);
  const instagram = instagramProfile(settings.instagram_url);

  return (
    <footer className="relative bg-gradient-to-b from-brand-cream via-brand-peach/40 to-brand-cream border-t-4 border-brand-yellow pt-16 pb-12 overflow-hidden">
      {/* Wave Accent at top */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Column 1: School Identity */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-3">
              <Image
                width={64}
                height={96}
                src="/logo.png"
                alt="The Little Master's Play Way School"
                loading="lazy"
                className="h-20 w-auto object-contain drop-shadow-sm"
              />
              <div>
                <span className="block text-brand-red font-bubble text-xl font-bold leading-tight">
                  The Little Master&apos;s
                </span>
                <span className="block text-brand-blue font-bubble text-base font-semibold leading-tight">
                  Play Way School
                </span>
              </div>
            </Link>
            <p className="text-stone-600 text-sm leading-relaxed font-medium">
              A joyful, nurturing, play-based preschool where curious little minds take their first confident steps into a universe of wonder, creativity, and lasting friendship.
            </p>
            <div className="pt-2">
              <AdmissionButton
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-orange hover:bg-brand-deepOrange text-white font-bubble text-sm font-bold shadow-playful-orange hover:scale-105 active:scale-95 transition-all"
              >
                <Sparkles className="w-4 h-4 text-brand-yellow" />
                <span>Admissions{settings.academic_session ? ` ${settings.academic_session}` : ''}</span>
              </AdmissionButton>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="font-bubble text-lg text-brand-brown font-bold mb-4 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-yellow" />
              <Link href="/#our-programs">Explore Programs</Link>
            </h4>
            <ul className="space-y-2 text-sm font-semibold text-stone-600">
              {programs.map(program => (
                <li key={program.id}>
                  <Link href={`/academics/${program.slug}`} className="hover:text-brand-orange transition-colors">
                    {program.name} ({program.age_group})
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/academics/approach" className="hover:text-brand-orange transition-colors">
                  Our Play-Way Approach
                </Link>
              </li>
              <li>
                <Link href="/activities" className="hover:text-brand-orange transition-colors">
                  Daily Activities & Play
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Information & Help */}
          <div>
            <h4 className="font-bubble text-lg text-brand-brown font-bold mb-4 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-orange" />
              <span>Admissions & Info</span>
            </h4>
            <ul className="space-y-2 text-sm font-semibold text-stone-600">
              <li>
                <Link href="/admissions/process" className="hover:text-brand-orange transition-colors">
                  Admission Process
                </Link>
              </li>
              <li>
                <Link href="/admissions/eligibility" className="hover:text-brand-orange transition-colors">
                  Age Eligibility Criteria
                </Link>
              </li>
              <li>
                <Link href="/admissions/documents" className="hover:text-brand-orange transition-colors">
                  Documents Required
                </Link>
              </li>
              <li>
                <Link href="/admissions/faqs" className="hover:text-brand-orange transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-brand-orange transition-colors">
                  Campus Photo Gallery
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-brand-orange transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Timings */}
          <div>
            <h4 className="font-bubble text-lg text-brand-brown font-bold mb-4 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-green" />
              <span>Visit Our Campus</span>
            </h4>
            <ul className="space-y-3 text-sm text-stone-600 font-medium">
              {address && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-5 h-5 text-brand-red flex-shrink-0 mt-0.5" />
                  <span>{address}</span>
                </li>
              )}
              {phone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-brand-orange flex-shrink-0" />
                  <a href={phone.href} className="hover:text-brand-deepOrange font-semibold">
                    {phone.label}
                  </a>
                </li>
              )}
              {whatsapp && (
                <li className="flex items-center gap-2.5">
                  <MessageCircle className="w-4 h-4 text-brand-green flex-shrink-0" />
                  <a
                    href={whatsapp.href}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-brand-green font-semibold"
                  >
                    WhatsApp: {whatsapp.label}
                  </a>
                </li>
              )}
              {email && (
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-brand-blue flex-shrink-0" />
                  <a href={email.href} className="hover:text-brand-blue font-semibold">
                    {email.label}
                  </a>
                </li>
              )}
              {timings && (
                <li className="flex items-start gap-2.5 text-xs text-stone-500 pt-1">
                  <Clock className="w-4 h-4 text-stone-400 flex-shrink-0 mt-0.5" />
                  <span>{timings}</span>
                </li>
              )}
              {!phone && !whatsapp && !email && (
                <li><Link href="/contact" className="hover:text-brand-blue font-semibold">Contact the school</Link></li>
              )}
              <li className="flex items-center gap-2.5">
                <Instagram className="w-4 h-4 text-brand-deepOrange flex-shrink-0" />
                <a href={instagram} target="_blank" rel="noreferrer" className="hover:text-brand-deepOrange font-semibold">
                  Instagram
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Built with Love */}
        <div className="pt-8 border-t border-brand-orange/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-stone-500">
          <p>
            © {new Date().getFullYear()} The Little Master&apos;s Play Way School. All rights reserved.
          </p>

          <div className="flex items-center gap-4">
            <Link href="/privacy-policy" className="hover:text-brand-orange transition-colors">
              Privacy Policy
            </Link>
            <span>•</span>
            <Link href="/privacy-policy" className="hover:text-brand-orange transition-colors">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
