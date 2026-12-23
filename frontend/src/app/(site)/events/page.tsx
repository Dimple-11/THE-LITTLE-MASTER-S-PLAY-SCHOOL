import { Events } from '@/features/LifeAtSchool/Activities';
import { upcomingEvents } from '@/features/LifeAtSchool/events';
import { pageMetadata } from '@/features/site-metadata';
import { publicData } from '@/services/public-data';

export const metadata = pageMetadata('/events');

export default async function Page() {
  const events = await publicData.getEvents();
  return <Events events={upcomingEvents(events)} />;
}
