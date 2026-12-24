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

const fallbackQueries: ReturnType<typeof contentQueries> = {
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

async function withFallback<T>(label: string, run: () => Promise<T>, fallback: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    console.error(`[publicData] ${label} failed; serving fallback content.`, error);
    return fallback();
  }
}

const queries = cache(async (): Promise<ReturnType<typeof contentQueries>> => {
  await connection();
  const config = getSupabaseConfig();
  if (config) {
    return contentQueries(createClient(config.url, config.publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { fetch: (url, options) => fetch(url, { ...options, cache: 'no-store' }) },
    }), true);
  }
  if (process.env.NEXT_PUBLIC_DEMO_MODE !== 'true' && process.env.NODE_ENV !== 'development') {
    console.error('[publicData] Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY; serving fallback content.');
  }
  return fallbackQueries;
});

export const publicData = {
  getSettings: cache(async () => withFallback('getSettings', async () => (await queries()).getSettings(), fallbackQueries.getSettings)),
  getPageContent: cache(async (key: string) => withFallback(`getPageContent(${key})`, async () => (await queries()).getPageContent(key), () => fallbackQueries.getPageContent(key))),
  getPrograms: cache(async () => withFallback('getPrograms', async () => (await queries()).getPrograms(), fallbackQueries.getPrograms)),
  getGalleryCategories: cache(async () => withFallback('getGalleryCategories', async () => (await queries()).getGalleryCategories(), fallbackQueries.getGalleryCategories)),
  getGalleryItems: cache(async (page?: GalleryPage) => withFallback('getGalleryItems', async () => (await queries()).getGalleryItems(page), fallbackQueries.getGalleryItems)),
  getAnnouncements: cache(async () => withFallback('getAnnouncements', async () => (await queries()).getAnnouncements(), fallbackQueries.getAnnouncements)),
  getEvents: cache(async () => withFallback('getEvents', async () => (await queries()).getEvents(), fallbackQueries.getEvents)),
  getFAQs: cache(async () => withFallback('getFAQs', async () => (await queries()).getFAQs(), fallbackQueries.getFAQs)),
  getTestimonials: cache(async () => withFallback('getTestimonials', async () => (await queries()).getTestimonials(), fallbackQueries.getTestimonials)),
};
