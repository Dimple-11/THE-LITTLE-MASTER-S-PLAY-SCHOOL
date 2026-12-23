'use client';

import { getBrowserClient } from '@/lib/supabase/client';

export type MediaItem = {
  media_id: string;
  state: 'draft' | 'review' | 'publishing' | 'published' | 'withdrawn' | 'rejected';
  title: string;
  alt_text: string;
  category_slug: string;
  caption?: string;
  source?: string;
  permission_reference?: string;
  featured_order?: number;
  preview_url?: string;
  removal_status?: string;
};

async function invoke<T>(name: string, body?: Record<string, unknown>): Promise<T> {
  const client = getBrowserClient();
  if (!client) throw new Error('Upload service unavailable');
  const result = await client.functions.invoke<T>(name, body ? { body } : { method: 'GET' });
  if (result.error || !result.data) throw new Error('Photo request failed');
  return result.data;
}

export async function listMedia() {
  const { items } = await invoke<{ items: MediaItem[] }>('media-list');
  return items;
}

export function changeMedia(action: 'publish' | 'withdraw' | 'finalize', id: string) {
  return invoke('media-' + action, { media_id: id });
}

interface Upload {
  media_id: string;
  upload_url: string;
  upload_params: Record<string, string | number>;
}

export async function uploadPhoto(fields: FormData, progress: (phase: string) => void) {
  const file = fields.get('file');
  if (!(file instanceof File) || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
      || !file.size || file.size > 5 * 1024 * 1024) {
    throw new Error('Choose a JPEG, PNG or WebP photo up to 5 MB.');
  }
  fields.delete('file');
  progress('Preparing a private upload…');
  const upload = await invoke<Upload>('media-sign', {
    ...Object.fromEntries(fields),
    featured_order: fields.get('featured_order') ? Number(fields.get('featured_order')) : undefined,
    focal_x: Number(fields.get('focal_x')) / 100,
    focal_y: Number(fields.get('focal_y')) / 100,
  });
  const url = new URL(upload.upload_url);
  if (url.origin !== 'https://api.cloudinary.com') throw new Error('Unexpected upload destination');
  const form = new FormData();
  for (const [key, value] of Object.entries(upload.upload_params)) form.append(key, String(value));
  form.append('file', file);
  progress('Uploading photo…');
  const response = await fetch(url, { method: 'POST', body: form, signal: AbortSignal.timeout(90000) });
  if (!response.ok) throw new Error('Photo upload failed');
  progress('Checking the uploaded file…');
  await changeMedia('finalize', upload.media_id);
}
