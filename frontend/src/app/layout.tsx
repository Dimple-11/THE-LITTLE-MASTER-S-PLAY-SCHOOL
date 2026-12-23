import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { isPreview, siteUrl } from '@/features/site-metadata';
import '@/styles/index.css';
import '@/styles/school.css';

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: "The Little Master's Play Way School | Little Steps, Big Dreams!",
    template: "%s | The Little Master's Play Way School",
  },
  description: 'A joyful, activity-based preschool nurturing curious minds from Playgroup to UKG.',
  icons: { icon: '/logo.png' },
  ...(isPreview && { robots: { index: false, follow: false } }),
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="bg-brand-cream text-brand-brown font-sans antialiased selection:bg-brand-yellow selection:text-brand-brown overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
