import { PrivacyPolicy } from '@/features/Contact/PrivacyPolicy';
import { pageMetadata } from '@/features/site-metadata';

export const metadata = pageMetadata('/privacy-policy');

export default function Page() {
  return <PrivacyPolicy />;
}
