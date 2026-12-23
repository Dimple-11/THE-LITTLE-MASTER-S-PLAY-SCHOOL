'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryItem } from '@/types';

function thumbnailSourceSet(photo: GalleryItem) {
  return [
    photo.image_url_400 && `${photo.image_url_400} 400w`,
    photo.image_url_800 && `${photo.image_url_800} 800w`,
    photo.image_url_1200 && `${photo.image_url_1200} 1200w`,
  ].filter(Boolean).join(', ') || undefined;
}

interface PhotoViewerProps {
  photo: GalleryItem;
  index: number;
  total: number;
  onMove: (direction: number) => void;
  onClose: () => void;
}

function PhotoViewer({ photo, index, total, onMove, onClose }: PhotoViewerProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  function close() {
    dialog.current?.close();
    onClose();
  }

  return (
    <dialog
      ref={dialog}
      aria-label="Campus photo viewer"
      onCancel={event => { event.preventDefault(); close(); }}
      onClick={event => { if (event.target === event.currentTarget) close(); }}
      onKeyDown={event => {
        if (event.altKey || total < 2) return;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          onMove(event.key === 'ArrowLeft' ? -1 : 1);
        }
      }}
      className="gallery-dialog m-auto w-[min(92vw,48rem)] max-w-none rounded-3xl bg-white p-3 shadow-card"
    >
      <div className="relative">
        <div className="flex justify-end pb-2">
          <button type="button" onClick={close} aria-label="Close photo" className="grid h-11 w-11 place-items-center rounded-full bg-brand-cream">
            <X className="h-5 w-5" />
          </button>
        </div>
        <figure>
          {/* The approved gallery URL already points to a resized delivery copy. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo.image_url} alt={photo.alt_text} width={photo.width} height={photo.height} className="max-h-[65dvh] h-auto w-auto mx-auto rounded-2xl object-contain" />
          <figcaption className="p-4 text-center" aria-live="polite">
            <p className="font-bubble text-2xl text-brand-brown">{photo.title}</p>
            {photo.caption && <p className="text-stone-600 text-sm mt-1">{photo.caption}</p>}
          </figcaption>
        </figure>
        {total > 1 && (
          <div className="flex items-center justify-center gap-3">
            <button type="button" onClick={() => onMove(-1)} aria-label="Previous photo" className="grid h-11 w-11 place-items-center rounded-full bg-brand-cream">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <span aria-live="polite" className="text-sm font-bold">{index + 1} / {total}</span>
            <button type="button" onClick={() => onMove(1)} aria-label="Next photo" className="grid h-11 w-11 place-items-center rounded-full bg-brand-cream">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedIndex = items.findIndex(item => item.id === selectedId);

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {items.map(item => (
          <button
            type="button"
            key={item.id}
            onClick={() => setSelectedId(item.id)}
            className="group cursor-pointer bg-white rounded-3xl overflow-hidden border-2 border-brand-yellow shadow-card hover:scale-102 transition-transform text-left"
            aria-haspopup="dialog"
            aria-label={`View photo: ${item.title}`}
          >
            <div className="aspect-[4/3] bg-brand-cream overflow-hidden">
              {/* Use the approved delivery sizes directly to preserve the published crop and URLs. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image_url_400 ?? item.thumbnail_url ?? item.image_url}
                srcSet={thumbnailSourceSet(item)}
                sizes="(max-width: 639px) 90vw, (max-width: 767px) 45vw, (max-width: 1023px) 30vw, 300px"
                alt={item.alt_text}
                width={item.width}
                height={item.height}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                style={{ objectPosition: `${(item.focal_x ?? 0.5) * 100}% ${(item.focal_y ?? 0.5) * 100}%` }}
              />
            </div>
            <div className="p-4">
              <p className="font-bubble text-base text-brand-brown font-bold truncate">{item.title}</p>
              {item.caption && <p className="text-xs text-stone-500 line-clamp-1">{item.caption}</p>}
            </div>
          </button>
        ))}
      </div>
      {selectedIndex >= 0 && (
        <PhotoViewer
          photo={items[selectedIndex]}
          index={selectedIndex}
          total={items.length}
          onClose={() => setSelectedId(null)}
          onMove={direction => setSelectedId(items[(selectedIndex + direction + items.length) % items.length].id)}
        />
      )}
    </>
  );
}
