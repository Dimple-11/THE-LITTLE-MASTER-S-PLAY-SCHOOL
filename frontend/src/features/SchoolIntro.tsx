import { ArrowRight, BookOpen, CalendarDays, Clock, Phone } from 'lucide-react';
import Link from 'next/link';
import { AdmissionButton } from '@/components/common/AdmissionProvider';
import { admissionClasses } from './Academics/programs';
import { Classroom } from '@/components/illustrations/Classroom';
import {
  PlaygroupIllustration, NurseryIllustration, LkgIllustration, UkgIllustration,
} from '@/components/illustrations/ProgramIllustrations';
import type { PageContent, Program, SchoolSettings } from '@/types';

const illustrations = {
  playgroup: PlaygroupIllustration, nursery: NurseryIllustration,
  lkg: LkgIllustration, ukg: UkgIllustration,
};

interface IntroProps {
  settings: SchoolSettings;
  hero: PageContent | null;
  programs: Program[];
}

export function SchoolIntro({ settings, hero, programs }: IntroProps) {
  const heading = hero?.title || settings.tagline || settings.school_name;
  const split = heading.indexOf(',') + 1;
  return (
    <>
      <section className="school-hero">
        <div className="school-width intro-layout">
          <div className="intro-copy">
            <h1>
              {split > 0 && heading.slice(0, split)}
              <span>
                {heading.slice(split).trim()}
                <svg viewBox="0 0 450 25" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M4 17C107 -3 311 -6 442 14Q456 18 438 20C298 11 149 12 11 24Q-5 25 4 17" fill="#ffca30" />
                </svg>
              </span>
            </h1>
            {hero?.subtitle && <p>{hero.subtitle}</p>}
            {hero?.body_text && <p>{hero.body_text}</p>}
            <div className="intro-actions">
              <a href="#our-programs" className="school-action primary">
                <BookOpen size={20} /> Our Programs
              </a>
              <Link href="/contact" className="school-action outline-action">
                <Phone size={18} /> Contact Us
              </Link>
            </div>
            {settings.is_admission_open &&
              <AdmissionButton className="session-link">
                <CalendarDays size={19} /> Admissions open{settings.academic_session ? ` for ${settings.academic_session}` : ''} <ArrowRight size={17} />
              </AdmissionButton>}
          </div>
          <Classroom />
        </div>
        <svg className="paper-wave" viewBox="0 0 1440 62" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 23 Q120 2 246 25T500 26T745 30T990 31T1218 27T1440 22V62H0Z" fill="white" />
        </svg>
      </section>
      <section className="school-width program-list" id="our-programs">
        <h2>Our Programs</h2>
        <div className="program-grid">
          {programs.map(program => {
            const Icon = illustrations[program.slug] || PlaygroupIllustration;
            return (
              <article key={program.id} className={`program-summary ${program.badge_color}`}>
                <div className="program-title">
                  <Icon className="w-16 h-16 shrink-0" />
                  <div>
                    <h3>{program.name}</h3>
                    <p>{program.age_group}</p>
                  </div>
                </div>
                <p className="program-time"><Clock size={16} /> {program.timing}</p>
                <p>{program.short_description}</p>
                <Link href={`/academics/${program.slug}`} aria-label={`View ${program.name} curriculum`}>
                  View curriculum <ArrowRight size={16} />
                </Link>
                {settings.is_admission_open &&
                  <AdmissionButton program={admissionClasses[program.slug]}>
                    Enquire for {program.name}
                  </AdmissionButton>}
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
