import { Academics } from '@/features/Academics/Academics';
import { pageMetadata } from '@/features/site-metadata';
import { publicData } from '@/services/public-data';

export const metadata = pageMetadata('/academics');

export default async function Page() {
  const programs = await publicData.getPrograms();
  return <Academics programs={programs} />;
}
