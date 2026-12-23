import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  Announcement, FAQ, GalleryCategory, GalleryItem, PageContent, Program, SchoolEvent,
  SchoolSettings, StaffEnquiry, Testimonial,
} from '@/types';

export interface GalleryPage {
  category?: string;
  featured?: boolean;
  latest?: boolean;
  limit?: number;
  offset?: number;
}

export async function checked<T>(query: PromiseLike<{ data: T | null; error: unknown }>): Promise<T> {
  const { data, error } = await query;
  if (error) throw error;
  if (data === null) throw new Error('No matching record');
  return data;
}

// Public requests use an anonymous client, even when a staff member is browsing.
export function contentQueries(db: SupabaseClient, publishedOnly: boolean) {
  function list<T>(table: string, order: string, flag: string, ascending = true) {
    let query = db.from(table).select('*');
    if (table === 'announcements') query = query.order('is_pinned', { ascending: false });
    query = query.order(order, { ascending }).order('id');
    if (publishedOnly) query = query.eq(flag, true);
    if (publishedOnly && table === 'testimonials') query = query.eq('is_approved', true);
    return checked<T[]>(query);
  }
  return {
    async getSettings(): Promise<SchoolSettings> {
      const { data, error } = await db.from('school_settings').select('*').maybeSingle();
      if (error) throw error;
      return data ?? {
        id: '', school_name: "The Little Master's Play Way School", tagline: '', is_admission_open: false,
        address: '', phone: '', whatsapp: '', email: '', timings: '',
      };
    },
    async getPageContent(sectionKey: string): Promise<PageContent> {
      const { data, error } = await db.from('page_content').select('*').eq('section_key', sectionKey).maybeSingle();
      if (error) throw error;
      return data ?? { id: '', section_key: sectionKey, title: '' };
    },
    getPrograms: () => list<Program>('programs', 'display_order', 'is_active'),
    async getGalleryCategories() {
      // One visible photo is enough to offer a public filter. Editors need empty categories too.
      if (publishedOnly) {
        const rows = await checked<GalleryCategory[]>(db.from('gallery_categories')
          .select('id,slug,name,display_order,is_active,gallery!inner(id)')
          .eq('is_active', true).neq('slug', 'all').order('display_order')
          .limit(1, { referencedTable: 'gallery' }));
        return rows.map(({ id, slug, name, display_order, is_active }) => ({ id, slug, name, display_order, is_active }));
      }
      const categories = await list<GalleryCategory>('gallery_categories', 'display_order', 'is_active');
      return categories.filter(category => category.slug !== 'all');
    },
    getGalleryItems({ category, offset = 0, limit, featured, latest }: GalleryPage = {}) {
      // RLS additionally enforces the linked approval and active category.
      let query = db.from('gallery').select(
        'id,category_slug,title,caption,alt_text,image_url,thumbnail_url,is_published,display_order,created_at,featured_order,focal_x,focal_y,width,height,image_url_400,image_url_800,image_url_1200,delivery_version',
      );
      if (featured) query = query.not('featured_order', 'is', null).order('featured_order');
      else if (latest) query = query.order('created_at', { ascending: false });
      else query = query.order('display_order');
      query = query.order('id');
      if (publishedOnly) query = query.eq('is_published', true);
      if (category && category !== 'all') query = query.eq('category_slug', category);
      if (limit !== undefined) query = query.range(offset, offset + limit - 1);
      return checked<GalleryItem[]>(query);
    },
    getEvents: () => list<SchoolEvent>('events', 'event_date', 'is_published'),
    getAnnouncements: () => list<Announcement>('announcements', 'published_date', 'is_published', false),
    getTestimonials: () => list<Testimonial>('testimonials', 'display_order', 'is_published'),
    getFAQs: () => list<FAQ>('faqs', 'display_order', 'is_published'),
  };
}

export interface SchoolOverview {
  enquiries: Pick<StaffEnquiry, 'id' | 'reference_id' | 'parent_name' | 'phone' | 'interested_class' | 'status'>[];
  total: number;
  newEnquiriesCount: number;
  publishedPhotosCount: number;
  upcomingEventsCount: number;
  publishedAnnouncementsCount: number;
}

async function getOverview(db: SupabaseClient): Promise<SchoolOverview> {
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Kolkata' });
  async function countPublished(table: string) {
    let query = db.from(table).select('id', { count: 'exact', head: true }).eq('is_published', true);
    if (table === 'events') query = query.gte('event_date', today);
    if (table === 'announcements') query = query.lte('published_date', today)
      .or('expires_at.is.null,expires_at.gt.' + new Date().toISOString());
    const { count, error } = await query;
    if (error) throw error;
    return count ?? 0;
  }
  const [enquiries, counts, publishedPhotosCount, upcomingEventsCount, publishedAnnouncementsCount] = await Promise.all([
    checked<SchoolOverview['enquiries']>(db.from('admission_enquiries')
      .select('id,reference_id,parent_name,phone,interested_class,status').order('created_at', { ascending: false }).limit(4)),
    checked<{ status: string; total: number }[]>(db.rpc('enquiry_status_counts')),
    countPublished('gallery'), countPublished('events'), countPublished('announcements'),
  ]);
  return {
    enquiries, publishedPhotosCount, upcomingEventsCount, publishedAnnouncementsCount,
    total: counts.reduce((sum, row) => sum + row.total, 0),
    newEnquiriesCount: counts.find(row => row.status === 'new')?.total ?? 0,
  };
}

export function staffData(db: SupabaseClient) {
  return {
    ...contentQueries(db, false),
    getOverview: () => getOverview(db),
    getAdmissionEnquiries: () => checked<StaffEnquiry[]>(
      db.from('admission_enquiries').select('*').order('created_at', { ascending: false }),
    ),
  };
}
