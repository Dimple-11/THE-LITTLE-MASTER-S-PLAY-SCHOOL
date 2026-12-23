import { Celebrations } from '@/features/LifeAtSchool/Activities';
import { pageMetadata } from '@/features/site-metadata';

export const metadata = pageMetadata('/celebrations');

export default function Page() {
  return <Celebrations />;
}
