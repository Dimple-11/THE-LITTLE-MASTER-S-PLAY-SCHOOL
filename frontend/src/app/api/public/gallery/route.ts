import { galleryPageSize } from '@/features/LifeAtSchool/gallery-page-size';
import { publicData } from '@/services/public-data';

const headers = { 'Cache-Control': 'no-store' };

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const category = query.get('category') ?? undefined;
  const offset = Number(query.get('offset') ?? 0);

  if (!Number.isSafeInteger(offset) || offset < 0 || offset > 2_147_483_647 - galleryPageSize
    || (category !== undefined && !/^[a-z0-9][a-z0-9_-]{0,99}$/i.test(category))) {
    return Response.json({ error: 'Invalid gallery page' }, { status: 400, headers });
  }

  try {
    const items = await publicData.getGalleryItems({ category, offset, limit: galleryPageSize + 1 });
    return Response.json({ items: items.slice(0, galleryPageSize), hasMore: items.length > galleryPageSize }, { headers });
  } catch (error) {
    console.error('Public gallery page request failed', error);
    return Response.json({ error: 'Could not load photos' }, { status: 503, headers });
  }
}
