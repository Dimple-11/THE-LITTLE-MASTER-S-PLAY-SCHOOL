import type { StaffTab } from '@/admin/access';
import type { StaffDirectoryRecord } from '@/admin/staff-directory';
import type { SchoolOverview, staffData } from '@/services/queries';
import type {
  Announcement, FAQ, GalleryCategory, Program, SchoolEvent, SchoolSettings,
  StaffEnquiry, Testimonial,
} from '@/types';

export type StaffModuleData =
  | { tab: 'overview'; summary: SchoolOverview }
  | { tab: 'admissions'; enquiries: StaffEnquiry[] }
  | { tab: 'gallery'; categories: GalleryCategory[] }
  | { tab: 'events'; events: SchoolEvent[] }
  | { tab: 'announcements'; announcements: Announcement[] }
  | { tab: 'programs'; programs: Program[] }
  | { tab: 'testimonials'; testimonials: Testimonial[] }
  | { tab: 'faqs'; faqs: FAQ[] }
  | { tab: 'content' }
  | { tab: 'settings'; settings: SchoolSettings }
  | { tab: 'staff'; records: StaffDirectoryRecord[] };

type StaffModuleReader = Omit<ReturnType<typeof staffData>, 'getPageContent'>;

export async function loadStaffModule(reader: StaffModuleReader, tab: Exclude<StaffTab, 'staff'>): Promise<StaffModuleData> {
  switch (tab) {
    case 'overview': return { tab, summary: await reader.getOverview() };
    case 'admissions': return { tab, enquiries: await reader.getAdmissionEnquiries() };
    case 'gallery': return { tab, categories: await reader.getGalleryCategories() };
    case 'events': return { tab, events: await reader.getEvents() };
    case 'announcements': return { tab, announcements: await reader.getAnnouncements() };
    case 'programs': return { tab, programs: await reader.getPrograms() };
    case 'testimonials': return { tab, testimonials: await reader.getTestimonials() };
    case 'faqs': return { tab, faqs: await reader.getFAQs() };
    case 'content': return { tab };
    case 'settings': return { tab, settings: await reader.getSettings() };
  }
}
