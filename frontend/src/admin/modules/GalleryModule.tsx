'use client';

import Image from 'next/image';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { StaffRole } from '../access';
import type { GalleryCategory } from '@/types';
import { isLocalStaffDemo } from '@/lib/supabase/config';
import { changeMedia, listMedia, uploadPhoto, type MediaItem } from '@/services/media';

interface GalleryModuleProps {
  categories: GalleryCategory[];
  role: StaffRole;
  onRefresh: () => void;
}

const field = 'block w-full border border-stone-300 rounded-xl bg-white p-2 mt-1 font-medium';
const button = 'rounded-full px-4 py-2 bg-brand-brown text-white font-semibold disabled:opacity-50';

export function GalleryModule({ categories, role, onRefresh }: GalleryModuleProps) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [phase, setPhase] = useState('');
  const [failure, setFailure] = useState('');
  const [loading, setLoading] = useState(true);
  const demo = isLocalStaffDemo();
  const available = categories.filter(c => c.is_active && c.slug !== 'all');
  const busy = !!phase || loading;
  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      if (!demo) setItems(await listMedia());
    } catch {
      setFailure('Could not load the review list. Refresh to try again.');
    } finally {
      setLoading(false);
    }
  }, [demo]);

  useEffect(() => {
    const timer = window.setTimeout(() => void refresh(), 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  async function run(operation: () => Promise<void>) {
    if (busy || demo) return;
    setFailure('');
    setPhase('Saving…');
    try {
      await operation();
      onRefresh();
    } catch (error) {
      setFailure(error instanceof Error && error.message.startsWith('Choose a JPEG') ? error.message :
        'Could not confirm this change. Check the file, your permissions and the latest status below before retrying.');
    } finally {
      await refresh();
      setPhase('');
    }
  }

  function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    void run(async () => {
      await uploadPhoto(fields, setPhase);
      form.reset();
    });
  }

  function act(item: MediaItem, action: 'publish' | 'withdraw' | 'finalize') {
    if (action === 'publish' && !window.confirm('Have you checked permission for public website use and reviewed the photo? Publish now?')) return;
    if (action === 'withdraw' && !window.confirm('Withdraw this photo everywhere and request removal of its files?')) return;
    void run(async () => { await changeMedia(action, item.media_id); });
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bubble text-brand-brown">School gallery</h1>
      <p>Photos stay private until an owner reviews and publishes them. Leave names and personal information out of descriptions.</p>
      {demo && <p role="status">Uploads are disabled in the development preview.</p>}
      {!available.length && <p role="status">Set up an active gallery category before uploading.</p>}
      <form onSubmit={upload} className="bg-white p-6 border-2 border-brand-yellow rounded-3xl">
        <fieldset disabled={busy || demo || !available.length} className="grid sm:grid-cols-2 gap-4 text-sm font-semibold">
          <label className="sm:col-span-2">Photo · JPEG, PNG or WebP up to 5 MB
            <input className={field} required type="file" name="file" accept="image/jpeg,image/png,image/webp" />
          </label>
          <label>Title<input className={field} name="title" required maxLength={48} /></label>
          <label>Category<select className={field} name="category_slug" required>
            {available.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select></label>
          <label>Alt text<input className={field} name="alt_text" required maxLength={200} /></label>
          <label>Caption (optional)<input className={field} name="caption" maxLength={110} /></label>
          <label>Source (private)<input className={field} name="source" required maxLength={200} /></label>
          <label>Permission reference (private)<input className={field} name="permission_reference" required maxLength={120} /></label>
          <label>Focus from left (%)<input className={field} name="focal_x" type="number" required min="0" max="100" defaultValue="50" /></label>
          <label>Focus from top (%)<input className={field} name="focal_y" type="number" required min="0" max="100" defaultValue="50" /></label>
          <label>Homepage order (optional)<input className={field} name="featured_order" type="number" min="1" max="6" /></label>
          <button className={button + ' self-end'} type="submit">Upload for review</button>
        </fieldset>
      </form>
      {failure && <p role="alert" className="text-red-800">{failure}</p>}
      <div className="flex gap-4 items-center">
        <h2 className="text-xl font-bubble">Photo review</h2>
        <button className="underline" disabled={busy} onClick={() => { setFailure(''); void refresh(); }}>Refresh previews</button>
      </div>
      <p role="status">{phase || (loading ? 'Loading photos…' : !items.length && !failure ? 'No photos to review.' : '')}</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(item => (
          <article key={item.media_id} className="space-y-3 bg-white p-4 rounded-3xl border border-brand-yellow">
            {item.preview_url && <Image unoptimized src={item.preview_url} width={480} height={360} alt={item.alt_text}
              className="rounded-xl object-contain w-full h-48" referrerPolicy="no-referrer" />}
            <h3 className="font-bold">{item.title}</h3>
            <p className="text-sm">{item.alt_text}</p>
            {item.caption && <p className="text-sm">{item.caption}</p>}
            {item.source && <p className="text-xs break-words">Source · {item.source}</p>}
            {item.permission_reference && <p className="text-xs break-words">Permission · {item.permission_reference}</p>}
            {item.featured_order != null && <p className="text-xs">Homepage position {item.featured_order}</p>}
            <p className="capitalize">{item.state} {item.removal_status && ' · Removal ' + item.removal_status}</p>
            <div className="flex gap-3 flex-wrap">
              {item.state === 'draft' && <button disabled={busy} className={button} onClick={() => act(item, 'finalize')}>Retry file check</button>}
              {role === 'owner' && (item.state === 'review' || item.state === 'publishing') &&
                <button disabled={busy || !item.preview_url} className={button} onClick={() => act(item, 'publish')}>
                  {item.state === 'review' ? 'Publish' : 'Retry publish'}
                </button>}
              {role === 'owner' && !['withdrawn', 'rejected'].includes(item.state) &&
                <button disabled={busy} className="text-red-800 font-bold" onClick={() => act(item, 'withdraw')}>Withdraw</button>}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
