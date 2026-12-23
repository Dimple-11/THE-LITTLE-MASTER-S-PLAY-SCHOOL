import type { ReactNode } from 'react';
import { AdmissionProvider } from '@/components/common/AdmissionProvider';
import { Footer } from '@/components/footer/Footer';
import { Navbar } from '@/components/navbar/Navbar';
import { admissionClasses } from '@/features/Academics/programs';
import { publicData } from '@/services/public-data';

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [settings, programs] = await Promise.all([publicData.getSettings(), publicData.getPrograms()]);

  return (
    <div className="school-site min-h-screen flex flex-col bg-brand-cream text-brand-brown selection:bg-brand-yellow selection:text-brand-brown">
      <AdmissionProvider
        isOpen={settings.is_admission_open}
        session={settings.academic_session}
        classes={programs.map(program => admissionClasses[program.slug])}
      >
        <Navbar programs={programs.map(program => program.slug)} />
        <main className="flex-1">{children}</main>
        <Footer settings={settings} programs={programs} />
      </AdmissionProvider>
    </div>
  );
}
