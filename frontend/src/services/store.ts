'use client';

import { getBrowserClient } from '@/lib/supabase/client';
import { isLocalStaffDemo } from '@/lib/supabase/config';
import type {
  Announcement, FAQ, GalleryCategory, GalleryItem, PageContent, Program, SchoolEvent,
  SchoolSettings, StaffEnquiry, Testimonial,
} from '@/types';
import { checked, staffData } from './queries';
import {
  DEFAULT_ANNOUNCEMENTS, DEFAULT_CATEGORIES, DEFAULT_EVENTS, DEFAULT_FAQS,
  DEFAULT_PAGE_CONTENT, DEFAULT_PROGRAMS, DEFAULT_SETTINGS,
} from './defaults';

type Tables = {
  school_settings: SchoolSettings;
  programs: Program;
  events: SchoolEvent;
  announcements: Announcement;
  testimonials: Testimonial;
  faqs: FAQ;
  admission_enquiries: StaffEnquiry;
};
type NewRow<T> = Omit<T, 'id' | 'created_at'>;

// Only the development dashboard can edit fixture copies. Never persist family data locally.
type Demo = { [K in keyof Tables]: Tables[K][] } & { pages: Record<string, PageContent> };
const demo: Demo | null = isLocalStaffDemo() ? {
  school_settings: [DEFAULT_SETTINGS],
  programs: [...DEFAULT_PROGRAMS],
  events: [...DEFAULT_EVENTS],
  announcements: [...DEFAULT_ANNOUNCEMENTS],
  testimonials: [] as Testimonial[],
  faqs: [...DEFAULT_FAQS],
  admission_enquiries: [{
    id: 'sample', reference_id: 'DEMO-001', parent_name: 'Sample parent', phone: '0000000000',
    kind: 'admission', child_age_group: '2.5 to 3.5 Years', interested_class: 'Nursery',
    status: 'new', assigned_to: null, created_at: '2026-01-05T09:00:00Z',
  }] as StaffEnquiry[],
  pages: { ...DEFAULT_PAGE_CONTENT },
} : null;

function client() {
  const db = getBrowserClient();
  if (!db) throw new Error('Staff database unavailable');
  return db;
}

async function insert<K extends keyof Tables>(table: K, values: NewRow<Tables[K]>) {
  if (demo) {
    const rows = demo[table] as Tables[K][];
    rows.unshift({ ...values, id: crypto.randomUUID(), created_at: new Date().toISOString() } as Tables[K]);
    return;
  }
  await checked(client().from(table).insert(values as Record<string, unknown>).select('id').single());
}

async function update<K extends keyof Tables>(table: K, id: string, values: Partial<Tables[K]>) {
  if (demo) {
    const rows = demo[table] as Tables[K][];
    const index = rows.findIndex(row => row.id === id);
    if (index === -1) throw new Error('Unknown record');
    rows[index] = { ...rows[index], ...values };
    return;
  }
  await checked(client().from(table).update(values as Record<string, unknown>).eq('id', id).select('id').single());
}

async function remove(table: 'events' | 'announcements' | 'faqs' | 'testimonials', id: string) {
  if (demo) {
    const rows = demo[table];
    const index = rows.findIndex(row => row.id === id);
    if (index !== -1) rows.splice(index, 1);
    return;
  }
  await checked(client().from(table).delete().eq('id', id).select('id').single());
}

export const DataStore = {
  async getOverview() {
    if (!demo) return staffData(client()).getOverview();
    const enquiries = demo.admission_enquiries;
    const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Kolkata' });
    return {
      enquiries: enquiries.slice(0, 4), total: enquiries.length,
      newEnquiriesCount: enquiries.filter(row => row.status === 'new').length,
      publishedPhotosCount: 0,
      upcomingEventsCount: demo.events.filter(row => row.is_published && row.event_date >= today).length,
      publishedAnnouncementsCount: demo.announcements.filter(row => row.is_published).length,
    };
  },
  getSettings: async () => demo ? demo.school_settings[0] : staffData(client()).getSettings(),
  getPrograms: async () => demo ? [...demo.programs] : staffData(client()).getPrograms(),
  getEvents: async () => demo ? [...demo.events] : staffData(client()).getEvents(),
  getAnnouncements: async () => demo ? [...demo.announcements] : staffData(client()).getAnnouncements(),
  getFAQs: async () => demo ? [...demo.faqs] : staffData(client()).getFAQs(),
  getTestimonials: async () => demo ? [...demo.testimonials] : staffData(client()).getTestimonials(),
  getGalleryItems: async (): Promise<GalleryItem[]> => demo ? [] : staffData(client()).getGalleryItems(),
  getGalleryCategories: async (): Promise<GalleryCategory[]> => demo ? DEFAULT_CATEGORIES : staffData(client()).getGalleryCategories(),
  getAdmissionEnquiries: async () => demo ? [...demo.admission_enquiries] : staffData(client()).getAdmissionEnquiries(),
  getPageContent: async (key: string) => demo ? demo.pages[key] : staffData(client()).getPageContent(key),

  updateSettings({ id, ...settings }: SchoolSettings) {
    return id ? update('school_settings', id, settings) : insert('school_settings', settings);
  },
  updateProgram: (id: string, values: Partial<Program>) => update('programs', id, values),
  addEvent: (values: NewRow<SchoolEvent>) => insert('events', values),
  updateEvent: (id: string, values: Partial<SchoolEvent>) => update('events', id, values),
  deleteEvent: (id: string) => remove('events', id),
  addAnnouncement: (values: NewRow<Announcement>) => insert('announcements', values),
  deleteAnnouncement: (id: string) => remove('announcements', id),
  addTestimonial: (values: NewRow<Testimonial>) => insert('testimonials', values),
  updateTestimonial: (id: string, values: Partial<Testimonial>) => update('testimonials', id, values),
  deleteTestimonial: (id: string) => remove('testimonials', id),
  addFAQ: (values: NewRow<FAQ>) => insert('faqs', values),
  deleteFAQ: (id: string) => remove('faqs', id),
  updateAdmissionEnquiry: (id: string, values: Partial<Pick<StaffEnquiry, 'assigned_to' | 'status' | 'internal_notes' | 'next_follow_up_at'>>) =>
    update('admission_enquiries', id, values),
  async getDeliveryStatus(id: string) {
    if (demo) return [];
    return checked<{ purpose: string; state: string }[]>(
      client().rpc('enquiry_notification_status', { p_enquiry_ids: [id] }),
    );
  },
  async getAssignees() {
    if (demo) return [];
    return checked<{ id: string; full_name: string }[]>(
      client().from('admins').select('id,full_name').eq('role', 'admissions').eq('is_active', true).order('full_name'),
    );
  },
  async updatePageContent(rows: Pick<PageContent, 'section_key' | 'title' | 'subtitle' | 'body_text'>[]) {
    if (demo) {
      for (const row of rows) demo.pages[row.section_key] = { ...demo.pages[row.section_key], ...row };
      return;
    }
    const saved = await checked(client().from('page_content').upsert(rows, { onConflict: 'section_key' }).select('id'));
    if (saved.length !== rows.length) throw new Error('Incomplete save');
  },
  resetAllDemoData() {
    if (demo) window.location.reload();
  },
};
