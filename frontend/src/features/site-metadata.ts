import 'server-only';

import type { Metadata } from 'next';
import type { Program } from '@/types';
import { admissionClasses } from './Academics/programs';

function resolveSiteUrl(): URL {
  const raw = process.env.SITE_URL?.trim();
  if (!raw) return new URL('https://thelittlemasters.edu.in');
  const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    return new URL(candidate);
  } catch {
    console.error(`[site-metadata] Invalid SITE_URL value "${raw}"; falling back to default.`);
    return new URL('https://thelittlemasters.edu.in');
  }
}

export const siteUrl = resolveSiteUrl();
export const isPreview = process.env.VERCEL_ENV === 'preview' || process.env.NEXT_PUBLIC_DEMO_MODE === 'true';

const publicPages = {
  '/': [
    "The Little Master's Play Way School | Little Steps, Big Dreams!",
    'A joyful, activity-based preschool nurturing curious minds from Playgroup to UKG with love, safety and play-way learning.',
  ],
  '/about': ['About Us', 'Get to know The Little Master’s Play Way School and explore our story, philosophy and facilities.'],
  '/about/story': ['Our Story', 'Read how The Little Master’s began and how the school nurtures curiosity through joyful early learning.'],
  '/about/philosophy': ['Our Philosophy', 'Explore the values that shape our play-way curriculum and care for young children.'],
  '/about/principal': ["Principal's Message", 'Read a message from the Principal of The Little Master’s Play Way School.'],
  '/about/facilities': ['Our Facilities', 'Explore the classrooms, play spaces and facilities children use every day.'],
  '/academics': ['Academics', 'Explore the school’s Playgroup, Nursery, Junior KG and Senior KG programs.'],
  '/academics/approach': ['Learning Approach', 'See how hands-on play, storytelling and movement help children learn.'],
  '/activities': ['Activities', 'Explore art, storytelling, active play and other school activities.'],
  '/gallery': ['Gallery', 'See published photos of activities, celebrations and campus life.'],
  '/celebrations': ['Celebrations', 'Learn about festive days, family gatherings and milestones at our school.'],
  '/events': ['Events', 'Find upcoming school events, sports days and parent workshops.'],
  '/admissions': ['Admissions', 'Learn how to enquire about admission and find the right class for your child.'],
  '/admissions/process': ['Admission Process', 'Follow the steps from your first enquiry through a school visit, registration and induction.'],
  '/admissions/eligibility': ['Age Eligibility', 'Check the age groups and daily hours for each school program.'],
  '/admissions/documents': ['Documents Required', 'Find the documents to prepare for school registration.'],
  '/admissions/faqs': ['Admissions FAQ', 'Read answers to common questions about admissions, curriculum, care and school hours.'],
  '/parents': ["Parents' Corner", 'Find school notices, frequently asked questions and uniform information.'],
  '/contact': ['Contact Us', 'Find school directions, office hours and ways to reach the admissions office.'],
  '/privacy-policy': ['Privacy Policy', 'Read how the school handles parent enquiries and student photographs.'],
} as const;

export const publicPagePaths = Object.keys(publicPages);

export function canonicalUrl(path: string) {
  return new URL(path, siteUrl).href;
}

export function pageMetadata(path: keyof typeof publicPages): Metadata {
  const [title, description] = publicPages[path];
  const canonical = canonicalUrl(path);
  return {
    title: path === '/' ? { absolute: title } : title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: 'website',
      siteName: "The Little Master's Play Way School",
      images: [{ url: canonicalUrl('/logo.png'), alt: 'School emblem' }],
    },
  };
}

export function programMetadata(program: Program): Metadata {
  return {
    title: admissionClasses[program.slug],
    description: program.short_description,
    alternates: { canonical: canonicalUrl(`/academics/${program.slug}`) },
  };
}
