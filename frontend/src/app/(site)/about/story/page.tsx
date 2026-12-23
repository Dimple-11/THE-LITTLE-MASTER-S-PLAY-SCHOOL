import { OurStory } from '@/features/About/OurStory';
import { pageMetadata } from '@/features/site-metadata';

export const metadata = pageMetadata('/about/story');

export default function Page() {
  return <OurStory />;
}
