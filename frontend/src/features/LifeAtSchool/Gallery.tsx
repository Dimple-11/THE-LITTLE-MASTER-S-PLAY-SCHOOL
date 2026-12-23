import type { GalleryCategory, GalleryItem } from '@/types';
import { GalleryBrowser } from './GalleryBrowser';

interface GalleryProps {
  categories: GalleryCategory[];
  items: GalleryItem[];
  hasMore: boolean;
}

export function Gallery({ categories, items, hasMore }: GalleryProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="px-4 py-1.5 rounded-full bg-brand-yellow/40 text-brand-deepOrange font-bubble text-sm font-bold uppercase tracking-wider">
          Moments &amp; Memories
        </span>
        <h1 className="text-4xl md:text-6xl font-bubble text-brand-brown">Campus Photo Gallery</h1>
        <p className="text-stone-600 text-lg font-medium">
          A visual record of smiles, activities, and joyful milestones at The Little Master&apos;s Play Way School.
        </p>
      </div>
      <GalleryBrowser categories={categories} initialItems={items} initialHasMore={hasMore} />
    </div>
  );
}
