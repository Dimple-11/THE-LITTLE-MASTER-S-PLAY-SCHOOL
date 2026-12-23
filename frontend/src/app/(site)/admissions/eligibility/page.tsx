import { AgeEligibility } from '@/features/Admissions/Admissions';
import { pageMetadata } from '@/features/site-metadata';
import { publicData } from '@/services/public-data';

export const metadata = pageMetadata('/admissions/eligibility');

export default async function Page() {
  const [settings, programs] = await Promise.all([publicData.getSettings(), publicData.getPrograms()]);
  return <AgeEligibility programs={programs} session={settings.academic_session} />;
}
