import type { MetadataRoute } from 'next';
import { canonicalUrl, publicPagePaths } from '@/features/site-metadata';
import { publicData } from '@/services/public-data';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const programs = await publicData.getPrograms();
  const paths = [...publicPagePaths, ...programs.map(program => `/academics/${program.slug}`)];
  return [...new Set(paths)].map(path => ({ url: canonicalUrl(path) }));
}
