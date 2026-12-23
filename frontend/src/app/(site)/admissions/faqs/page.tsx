import { FAQsPage } from '@/features/Admissions/Admissions';
import { pageMetadata } from '@/features/site-metadata';
import { publicData } from '@/services/public-data';

export const metadata = pageMetadata('/admissions/faqs');

export default async function Page() {
  const faqs = await publicData.getFAQs();
  return <FAQsPage faqs={faqs} />;
}
