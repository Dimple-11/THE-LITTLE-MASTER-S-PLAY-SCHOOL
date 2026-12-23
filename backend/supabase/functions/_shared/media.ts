import { assetDetails, createDisplayImage, displayUrls, previewUrl, signDraft, verifiedImage, verifyDelivery } from './cloudinary.ts'
import { limit, rpc, serviceClient, staffUser } from './database.ts'
import { allowedFields, endpoint, field, HttpError, json, readJson, uuid } from './http.ts'

interface MediaRow {
  id: string
  state: string
  title: string
  alt_text: string
  caption: string | null
  category_slug: string
  created_at: string
  gallery_id: string | null
  removal_status: string | null
  original_public_id: string
  original_format: string | null
  source: string | null
  permission_reference: string | null
  focal_x: number
  focal_y: number
  featured_order: number | null
}

interface Publication {
  result: string
  token: string
  original_public_id: string
  original_asset_id: string
  original_version: number
  original_format: string
  display_public_id: string
  gallery_id?: string
}

async function mediaId(request: Request) {
  const input = await readJson(request, 1024)
  allowedFields(input, ['media_id'])
  const id = field(input, 'media_id', 'a photo reference', 36, true)!
  if (!uuid.test(id)) throw new HttpError(400, 'The photo reference is invalid.')
  return id
}

function coordinate(value: unknown): number {
  if (value === undefined || value === null) return 0.5
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1) {
    throw new HttpError(400, 'Choose a focal point inside the photo.')
  }
  return value
}

export const sign = endpoint('POST', async (request) => {
  const actor = await staffUser(request)
  const input = await readJson(request)
  allowedFields(input, [
    'category_slug', 'title', 'alt_text', 'caption', 'source', 'permission_reference',
    'focal_x', 'focal_y', 'featured_order',
  ])
  const category = field(input, 'category_slug', 'a gallery category', 70, true)!
  const sort = input.featured_order ?? null
  if (sort !== null && (typeof sort !== 'number' || !Number.isInteger(sort) || sort < 0 || sort > 1000)) {
    throw new HttpError(400, 'Enter a featured position from 0 to 1000.')
  }
  const fields = {
    category_slug: category,
    title: field(input, 'title', 'a photo title', 150, true),
    alt_text: field(input, 'alt_text', 'a description of the photo', 250, true),
    caption: field(input, 'caption', 'the caption', 500),
    source: field(input, 'source', 'the photo source', 600, true),
    permission_reference: field(input, 'permission_reference', 'a permission reference', 350, true),
    focal_x: coordinate(input.focal_x),
    focal_y: coordinate(input.focal_y),
    featured_order: sort,
  }
  const client = serviceClient()
  await limit(client, `media-sign:${actor}`, 30)
  const id = await rpc<string | null>(client, 'create_school_media', { p_actor: actor, p_fields: fields })
  if (!id) throw new HttpError(400, 'Choose an active gallery category.')
  return json({ media_id: id, ...await signDraft(`school-drafts/${id}`) }, 201)
})

export const finalize = endpoint('POST', async (request) => {
  const actor = await staffUser(request)
  const id = await mediaId(request)
  const client = serviceClient()
  await limit(client, `media-finalize:${actor}`, 60)
  const [row] = await rpc<MediaRow[]>(client, 'get_school_media', { p_actor: actor, p_id: id })
  if (!row) throw new HttpError(404, 'Photo draft not found.')
  if (row.state === 'review' && row.original_format) {
    return json({ media_id: id, state: 'review', preview_url: await previewUrl(row.original_public_id, row.original_format) })
  }
  if (row.state !== 'draft') throw new HttpError(409, 'This photo is no longer awaiting upload.')
  const original = await assetDetails(row.original_public_id, 'authenticated')
  if (!original) throw new HttpError(409, 'The upload could not be verified yet. Try again.')
  const valid = verifiedImage(original, row.original_public_id, 'authenticated')
  const state = await rpc<string>(client, 'finalize_school_media', {
    p_actor: actor,
    p_id: id,
    p_asset: valid ? original : null,
  })
  if (state === 'rejected') throw new HttpError(400, 'Upload a JPEG, PNG or WebP photo under 5 MB.')
  if (state !== 'review' || !valid) throw new HttpError(409, 'This photo is no longer awaiting upload.')
  return json({ media_id: id, state, preview_url: await previewUrl(row.original_public_id, original.format) })
})

export const list = endpoint('GET', async (request) => {
  const actor = await staffUser(request)
  const rows = await rpc<MediaRow[]>(serviceClient(), 'get_school_media', { p_actor: actor })
  const items = await Promise.all(rows.map(async (row) => ({
    media_id: row.id,
    state: row.state,
    title: row.title,
    caption: row.caption,
    alt_text: row.alt_text,
    category_slug: row.category_slug,
    created_at: row.created_at,
    gallery_id: row.gallery_id,
    source: row.source,
    permission_reference: row.permission_reference,
    focal_x: row.focal_x,
    focal_y: row.focal_y,
    featured_order: row.featured_order,
    preview_url: row.original_format && ['review', 'publishing', 'published'].includes(row.state)
      ? await previewUrl(row.original_public_id, row.original_format)
      : null,
    removal_status: row.removal_status,
  })))
  return json({ items })
})

export const publish = endpoint('POST', async (request) => {
  const actor = await staffUser(request, true)
  const id = await mediaId(request)
  const client = serviceClient()
  const publication = await rpc<Publication>(client, 'begin_school_media_publish', { p_actor: actor, p_id: id })
  if (publication.result === 'missing') throw new HttpError(404, 'Photo draft not found.')
  if (publication.result === 'published') {
    return json({ media_id: id, state: 'published', gallery_id: publication.gallery_id })
  }
  if (publication.result !== 'reserved') throw new HttpError(409, 'This photo is unavailable for approval.')
  const original = await assetDetails(publication.original_public_id, 'authenticated')
  if (!verifiedImage(original, publication.original_public_id, 'authenticated') ||
      original.asset_id !== publication.original_asset_id || original.version !== publication.original_version ||
      original.format !== publication.original_format) {
    throw new HttpError(409, 'This photo version changed and requires a new draft.')
  }
  const display = displayUrls(await createDisplayImage(original, publication.display_public_id))
  await verifyDelivery(display)
  const galleryId = await rpc<string | null>(client, 'finish_school_media_publish', {
    p_actor: actor,
    p_id: id,
    p_token: publication.token,
    p_display: display,
  })
  if (!galleryId) throw new HttpError(409, 'The photo or category changed during approval.')
  return json({ media_id: id, state: 'published', gallery_id: galleryId })
})

export const withdraw = endpoint('POST', async (request) => {
  const actor = await staffUser(request, true)
  const id = await mediaId(request)
  const removalStatus = await rpc<string>(serviceClient(), 'withdraw_school_media', { p_actor: actor, p_id: id })
  if (removalStatus === 'missing') throw new HttpError(404, 'Photo not found.')
  return json({ media_id: id, state: 'withdrawn', removal_status: removalStatus })
})
