import { Home } from '@/features/Home';
import { upcomingEvents } from '@/features/LifeAtSchool/events';
import { pageMetadata } from '@/features/site-metadata';
import { publicData } from '@/services/public-data';

export const metadata = pageMetadata('/');

async function getHomePhotos() {
  const featured = await publicData.getGalleryItems({ featured: true, limit: 6 });
  return featured.length > 0 ? featured : publicData.getGalleryItems({ latest: true, limit: 6 });
}

export default async function HomePage() {
  const [settings, heroContent, welcomeContent, uniformContent, programs, events, announcements, galleryItems] = await Promise.all([
    publicData.getSettings(),
    publicData.getPageContent('home_hero'),
    publicData.getPageContent('home_welcome'),
    publicData.getPageContent('uniform_info'),
    publicData.getPrograms(),
    publicData.getEvents(),
    publicData.getAnnouncements(),
    getHomePhotos(),
  ]);

  return (
    <Home
      settings={settings}
      heroContent={heroContent}
      welcomeContent={welcomeContent}
      uniformContent={uniformContent}
      programs={programs}
      events={upcomingEvents(events)}
      announcements={announcements}
      galleryItems={galleryItems}
    />
  );
}
