import type { AdmissionEnquiry, Program } from '@/types';

export const admissionClasses = {
  playgroup: 'Playgroup',
  nursery: 'Nursery',
  lkg: 'LKG',
  ukg: 'UKG',
} as const satisfies Record<Program['slug'], AdmissionEnquiry['interested_class']>;

export function isProgramSlug(slug: string): slug is Program['slug'] {
  return Object.prototype.hasOwnProperty.call(admissionClasses, slug);
}
