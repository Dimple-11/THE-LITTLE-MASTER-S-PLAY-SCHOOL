import { Facilities } from '@/features/About/OurStory';
import { pageMetadata } from '@/features/site-metadata';

export const metadata = pageMetadata('/about/facilities');

export default function Page() {
  return <Facilities />;
}
