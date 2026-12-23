import { Admissions } from '@/features/Admissions/Admissions';
import { pageMetadata } from '@/features/site-metadata';
import { publicData } from '@/services/public-data';

export const metadata = pageMetadata('/admissions');

export default async function Page() {
  const settings = await publicData.getSettings();
  return <Admissions settings={settings} />;
}
