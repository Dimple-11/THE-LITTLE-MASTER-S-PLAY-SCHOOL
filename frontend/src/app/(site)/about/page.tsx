import { About } from '@/features/About/About';
import { pageMetadata } from '@/features/site-metadata';

export const metadata = pageMetadata('/about');

export default function Page() {
  return <About />;
}
