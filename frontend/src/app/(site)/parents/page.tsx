import { Parents } from '@/features/Parents/Parents';
import { pageMetadata } from '@/features/site-metadata';
import { publicData } from '@/services/public-data';

export const metadata = pageMetadata('/parents');

export default async function Page() {
  const [faqs, announcements] = await Promise.all([publicData.getFAQs(), publicData.getAnnouncements()]);
  return <Parents faqs={faqs} announcements={announcements} />;
}
