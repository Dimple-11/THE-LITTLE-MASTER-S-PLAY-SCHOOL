import { DocumentsRequired } from '@/features/Admissions/Admissions';
import { pageMetadata } from '@/features/site-metadata';

export const metadata = pageMetadata('/admissions/documents');

export default function Page() {
  return <DocumentsRequired />;
}
