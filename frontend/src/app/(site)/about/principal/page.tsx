import { PrincipalsMessage } from '@/features/About/OurStory';
import { pageMetadata } from '@/features/site-metadata';
import { publicData } from '@/services/public-data';

export const metadata = pageMetadata('/about/principal');

export default async function Page() {
  const content = await publicData.getPageContent('principals_message');
  return <PrincipalsMessage content={content} />;
}
