import { Gallery } from '@/features/LifeAtSchool/Gallery';
import { galleryPageSize } from '@/features/LifeAtSchool/gallery-page-size';
import { pageMetadata } from '@/features/site-metadata';
import { publicData } from '@/services/public-data';

export const metadata = pageMetadata('/gallery');

export default async function Page() {
  const [categories, items] = await Promise.all([
    publicData.getGalleryCategories(),
    publicData.getGalleryItems({ limit: galleryPageSize + 1 }),
  ]);
  return <Gallery categories={categories} items={items.slice(0, galleryPageSize)} hasMore={items.length > galleryPageSize} />;
}
