import { Contact } from '@/features/Contact/Contact';
import { pageMetadata } from '@/features/site-metadata';
import { publicData } from '@/services/public-data';

export const metadata = pageMetadata('/contact');

export default async function Page() {
  const settings = await publicData.getSettings();
  return <Contact settings={settings} />;
}
