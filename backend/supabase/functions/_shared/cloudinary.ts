import { readBytes, requiredEnv } from './http.ts'

const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const allowedFormats = ['jpg', 'jpeg', 'png', 'webp'] as const
type ImageFormat = typeof allowedFormats[number]
type UploadType = 'upload' | 'authenticated'

export interface ImageAsset {
  public_id: string
  asset_id: string
  resource_type: 'image'
  type: UploadType
  format: ImageFormat
  version: number
  bytes: number
  width: number
  height: number
  pages?: number
}

function cloudConfig() {
  const name = requiredEnv('CLOUDINARY_CLOUD_NAME')
  if (!/^[a-zA-Z0-9_-]+$/.test(name)) throw new Error('Invalid Cloudinary name')
  return {
    api: `https://api.cloudinary.com/v1_1/${name}`,
    delivery: `https://res.cloudinary.com/${name}`,
    key: requiredEnv('CLOUDINARY_API_KEY'),
    secret: requiredEnv('CLOUDINARY_API_SECRET'),
  }
}

async function signature(params: Record<string, string>, secret: string) {
  const message = Object.keys(params).sort().map((key) => `${key}=${params[key]}`).join('&') + secret
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(message))
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

async function signed(params: Record<string, string>) {
  const { key, secret } = cloudConfig()
  const fields = { ...params, timestamp: String(Math.floor(Date.now() / 1000)) }
  return { ...fields, api_key: key, signature: await signature(fields, secret) }
}

export async function signDraft(publicId: string) {
  return {
    upload_url: `${cloudConfig().api}/image/upload`,
    upload_params: await signed({
      public_id: publicId,
      type: 'authenticated',
      overwrite: 'false',
      allowed_formats: allowedFormats.join(','),
    }),
  }
}

export async function assetDetails(publicId: string, type: UploadType): Promise<unknown | null> {
  const { api, key, secret } = cloudConfig()
  const response = await fetch(`${api}/resources/image/${type}/${encodeURIComponent(publicId)}`, {
    headers: { Authorization: `Basic ${btoa(`${key}:${secret}`)}` },
    redirect: 'error',
    signal: AbortSignal.timeout(8000),
  })
  if (response.status === 404) return null
  if (!response.ok) throw new Error('Could not inspect Cloudinary asset')
  return await response.json()
}

export function verifiedImage(input: unknown, publicId: string, type: UploadType): input is ImageAsset {
  if (!input || typeof input !== 'object') return false
  const asset = input as Partial<ImageAsset>
  return asset.public_id === publicId && asset.type === type && asset.resource_type === 'image' &&
    typeof asset.asset_id === 'string' && asset.asset_id.length > 0 &&
    typeof asset.format === 'string' && allowedFormats.includes(asset.format) &&
    positiveInteger(asset.version) && positiveInteger(asset.width) && positiveInteger(asset.height) &&
    asset.width! <= 10_000 && asset.height! <= 10_000 && asset.width! * asset.height! <= 32_000_000 &&
    positiveInteger(asset.bytes) && asset.bytes! <= MAX_IMAGE_BYTES && (asset.pages == null || asset.pages === 1)
}

function positiveInteger(value: unknown) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

export async function previewUrl(publicId: string, format: string) {
  const params = await signed({
    public_id: publicId,
    type: 'authenticated',
    format,
    expires_at: String(Math.floor(Date.now() / 1000) + 300),
    attachment: 'false',
  })
  return `${cloudConfig().api}/image/download?${new URLSearchParams(params)}`
}

async function upload(action: 'upload' | 'destroy', params: Record<string, string>, file?: Blob) {
  const form = new FormData()
  for (const [key, value] of Object.entries(await signed(params))) form.set(key, value)
  if (file) form.set('file', file, 'school-photo')
  return await fetch(`${cloudConfig().api}/image/${action}`, {
    method: 'POST',
    body: form,
    redirect: 'error',
    signal: AbortSignal.timeout(20_000),
  })
}

export async function createDisplayImage(original: ImageAsset, publicId: string): Promise<ImageAsset> {
  let display = await assetDetails(publicId, 'upload')
  if (!display) {
    const download = await fetch(await previewUrl(original.public_id, original.format), {
      redirect: 'error',
      signal: AbortSignal.timeout(12_000),
    })
    if (!download.ok) throw new Error('Could not retrieve approved original')
    const bytes = await readBytes(download, MAX_IMAGE_BYTES)
    const file = new Blob([bytes], { type: `image/${original.format === 'jpg' ? 'jpeg' : original.format}` })
    const result = await upload('upload', {
      public_id: publicId,
      overwrite: 'false',
      transformation: 'c_limit,w_1600,h_1600/fl_force_strip/f_jpg',
      type: 'upload',
    }, file)
    if (!result.ok) throw new Error('Could not create public display copy')
    display = await result.json()
  }
  if (!verifiedImage(display, publicId, 'upload') || !['jpg', 'jpeg'].includes(display.format)) {
    throw new Error('Unverified public display copy')
  }
  return display
}

export function displayUrls(asset: ImageAsset) {
  const base = `${cloudConfig().delivery}/image/upload`
  const path = `v${asset.version}/${asset.public_id}.${asset.format}`
  const variant = (width: number) => asset.width >= width ? `${base}/c_limit,w_${width}/${path}` : null
  return {
    width: asset.width,
    height: asset.height,
    version: asset.version,
    image_url: `${base}/${path}`,
    image_url_400: variant(400),
    image_url_800: variant(800),
    image_url_1200: variant(1200),
  }
}

export async function verifyDelivery(urls: ReturnType<typeof displayUrls>) {
  const responses = await Promise.all(
    [urls.image_url, urls.image_url_400, urls.image_url_800, urls.image_url_1200]
      .filter((url): url is string => url !== null).map((url) => fetch(url, {
        method: 'HEAD',
        redirect: 'error',
        signal: AbortSignal.timeout(12_000),
      })),
  )
  if (responses.some((response) => !response.ok || !response.headers.get('Content-Type')?.startsWith('image/'))) {
    throw new Error('Public display copy could not be verified')
  }
}

export async function removeImage(publicId: string, type: UploadType, urls: string[]) {
  const response = await upload('destroy', {
    public_id: publicId,
    type,
    invalidate: 'true',
  })
  if (!response.ok || !['ok', 'not found'].includes((await response.json()).result)) return false
  const checks = await Promise.all(urls.map((url) => {
    if (!url.startsWith(`${cloudConfig().delivery}/image/upload/`)) throw new Error('Invalid delivery URL')
    return fetch(url, { method: 'HEAD', redirect: 'error', signal: AbortSignal.timeout(8000) })
  }))
  return checks.every((check) => check.status === 404 || check.status === 410)
}
