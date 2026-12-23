import { OurPhilosophy } from '@/features/About/OurStory';
import { pageMetadata } from '@/features/site-metadata';

export const metadata = pageMetadata('/about/philosophy');

export default function Page() {
  return <OurPhilosophy />;
}
