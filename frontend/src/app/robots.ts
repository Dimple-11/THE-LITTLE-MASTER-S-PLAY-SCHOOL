import type { MetadataRoute } from 'next';
import { canonicalUrl, isPreview } from '@/features/site-metadata';

export default function robots(): MetadataRoute.Robots {
  if (isPreview) return { rules: { userAgent: '*', disallow: '/' } };

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/little-masters-control', '/auth', '/api'],
    },
    sitemap: canonicalUrl('/sitemap.xml'),
  };
}
