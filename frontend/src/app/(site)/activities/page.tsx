import { Activities } from '@/features/LifeAtSchool/Activities';
import { pageMetadata } from '@/features/site-metadata';

export const metadata = pageMetadata('/activities');

export default function Page() {
  return <Activities />;
}
