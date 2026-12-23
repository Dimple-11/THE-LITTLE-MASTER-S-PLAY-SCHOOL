import 'server-only';
import { cache } from 'react';
import { connection } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getSupabaseConfig } from '@/lib/supabase/config';
import { contentQueries, type GalleryPage } from './queries';
import {
  DEFAULT_ANNOUNCEMENTS, DEFAULT_EVENTS, DEFAULT_FAQS, DEFAULT_PAGE_CONTENT,
  DEFAULT_PROGRAMS, DEFAULT_SETTINGS,
} from './defaults';

const queries = cache(async (): Promise<ReturnType<typeof contentQueries>> => {
  await connection();
  const config = getSupabaseConfig();
  if (config) {
    return contentQueries(createClient(config.url, config.publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { fetch: (url, options) => fetch(url, { ...options, cache: 'no-store' }) },
    }), true);
  }
  if (process.env.VERCEL_ENV === 'production' || (process.env.NEXT_PUBLIC_DEMO_MODE !== 'true' && process.env.NODE_ENV !== 'development')) {
    throw new Error('Missing public Supabase configuration');
  }
  return {
    getSettings: async () => DEFAULT_SETTINGS,
    getPageContent: async key => DEFAULT_PAGE_CONTENT[key] ?? { id: '', section_key: key, title: '' },
    getPrograms: async () => DEFAULT_PROGRAMS.filter(row => row.is_active),
    getGalleryCategories: async () => [],
    getGalleryItems: async () => [],
    getAnnouncements: async () => DEFAULT_ANNOUNCEMENTS.filter(row => row.is_published),
    getEvents: async () => DEFAULT_EVENTS.filter(row => row.is_published),
    getFAQs: async () => DEFAULT_FAQS.filter(row => row.is_published),
    getTestimonials: async () => [],
  };
});

export const publicData = {
  getSettings: cache(async () => (await queries()).getSettings()),
  getPageContent: cache(async (key: string) => (await queries()).getPageContent(key)),
  getPrograms: cache(async () => (await queries()).getPrograms()),
  getGalleryCategories: cache(async () => (await queries()).getGalleryCategories()),
  getGalleryItems: cache(async (page?: GalleryPage) => (await queries()).getGalleryItems(page)),
  getAnnouncements: cache(async () => (await queries()).getAnnouncements()),
  getEvents: cache(async () => (await queries()).getEvents()),
  getFAQs: cache(async () => (await queries()).getFAQs()),
  getTestimonials: cache(async () => (await queries()).getTestimonials()),
};
