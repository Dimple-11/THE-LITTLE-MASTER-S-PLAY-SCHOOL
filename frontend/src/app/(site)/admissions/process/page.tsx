import { AdmissionProcess } from '@/features/Admissions/Admissions';
import { pageMetadata } from '@/features/site-metadata';
import { publicData } from '@/services/public-data';

export const metadata = pageMetadata('/admissions/process');

export default async function Page() {
  const settings = await publicData.getSettings();
  return <AdmissionProcess settings={settings} />;
}
