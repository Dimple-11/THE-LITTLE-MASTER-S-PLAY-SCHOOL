'use client';

import Link from 'next/link';
import { useState } from 'react';
import { EmptyGalleryIllustration } from '@/components/illustrations/EmptyGalleryIllustration';
import type { GalleryCategory, GalleryItem } from '@/types';
import { GalleryGrid } from './GalleryGrid';
import { galleryPageSize } from './gallery-page-size';

interface GalleryBrowserProps {
  categories: GalleryCategory[];
  initialItems: GalleryItem[];
  initialHasMore: boolean;
}

export function GalleryBrowser({ categories, initialItems, initialHasMore }: GalleryBrowserProps) {
  const [category, setCategory] = useState('all');
  const [items, setItems] = useState(initialItems);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [nextOffset, setNextOffset] = useState(galleryPageSize);
  const [pending, setPending] = useState(false);
  const [retry, setRetry] = useState<{ category: string; offset: number } | null>(null);

  async function load(nextCategory: string, offset: number) {
    setPending(true);
    setRetry(null);
    const query = new URLSearchParams({ offset: String(offset) });
    if (nextCategory !== 'all') query.set('category', nextCategory);

    try {
      const response = await fetch(`/api/public/gallery?${query}`, { cache: 'no-store' });
      if (!response.ok) throw new Error('Gallery request failed');
      const result: { items: GalleryItem[]; hasMore: boolean } = await response.json();
      setCategory(nextCategory);
      setItems(current => offset > 0
        ? [...current, ...result.items.filter(item => !current.some(entry => entry.id === item.id))]
        : result.items);
      setHasMore(result.hasMore);
      setNextOffset(offset + galleryPageSize);
    } catch {
      setRetry({ category: nextCategory, offset });
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      {categories.length > 0 && <div className="flex flex-wrap items-center justify-center gap-2 pt-4" aria-label="Filter gallery photos" role="group">
        {[{ slug: 'all', name: 'All Photos' }, ...categories].map(option => (
          <button
            type="button"
            key={option.slug}
            aria-pressed={category === option.slug}
            disabled={pending}
            onClick={() => { if (category !== option.slug) void load(option.slug, 0); }}
            className={`px-4 py-2 rounded-full font-bubble text-sm transition-all cursor-pointer ${
              category === option.slug
                ? 'bg-brand-orange text-white shadow-playful-orange scale-105'
                : 'bg-white hover:bg-brand-yellow/30 text-brand-brown border border-brand-orange/20'
            }`}
          >
            {option.name}
          </button>
        ))}
      </div>}
      <div aria-busy={pending} className="space-y-6">
        {items.length === 0 ? (
          <div className="text-center">
            <EmptyGalleryIllustration />
            <Link href="/contact" className="font-bubble text-brand-blue underline">Contact the school</Link>
          </div>
        ) : <GalleryGrid key={category} items={items} />}
        {hasMore && (
          <div className="text-center">
            <button type="button" disabled={pending} onClick={() => void load(category, nextOffset)} className="px-6 py-3 rounded-full bg-brand-orange text-white font-bubble font-bold">
              {pending ? 'Loading photos…' : 'Load more photos'}
            </button>
          </div>
        )}
        {retry && (
          <div className="text-center" role="alert">
            <p className="mb-2 text-stone-700">We couldn&apos;t load the photos.</p>
            <button type="button" onClick={() => void load(retry.category, retry.offset)} className="font-bubble text-brand-blue underline">Try again</button>
          </div>
        )}
      </div>
    </>
  );
}
