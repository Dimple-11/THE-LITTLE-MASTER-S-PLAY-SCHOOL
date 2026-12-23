'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { canOpenStaffTab, getStaffTabHref, type StaffRole, type StaffTab } from '@/admin/access';
import { AdminLayout } from '@/admin/AdminLayout';
import { loadStaffModule, type StaffModuleData } from '@/admin/module-data';
import { AdmissionsModule } from '@/admin/modules/AdmissionsModule';
import { ContentModule } from '@/admin/modules/ContentModule';
import { AnnouncementsModule, EventsModule } from '@/admin/modules/EventsModule';
import { GalleryModule } from '@/admin/modules/GalleryModule';
import { OverviewModule } from '@/admin/modules/OverviewModule';
import { ProgramsModule } from '@/admin/modules/ProgramsModule';
import { SettingsModule } from '@/admin/modules/SettingsModule';
import { StaffModule } from '@/admin/modules/StaffModule';
import { FaqsModule, TestimonialsModule } from '@/admin/modules/TestimonialsFaqsModule';
import { DataStore } from '@/services/store';

interface ModuleProps {
  role: StaffRole;
  data: StaffModuleData;
  onRefresh: () => void;
}

function Module({ role, data, onRefresh }: ModuleProps) {
  const router = useRouter();
  if (!canOpenStaffTab(role, data.tab)) return null;

  switch (data.tab) {
    case 'overview':
      return (
        <OverviewModule
          {...data.summary}
          onNavigateTab={(tab) => {
            if (canOpenStaffTab(role, tab)) router.push(getStaffTabHref(tab));
          }}
        />
      );
    case 'admissions': return <AdmissionsModule role={role} enquiries={data.enquiries} onRefresh={onRefresh} />;
    case 'gallery': return <GalleryModule role={role} categories={data.categories} onRefresh={onRefresh} />;
    case 'events': return <EventsModule events={data.events} onRefresh={onRefresh} />;
    case 'announcements': return <AnnouncementsModule announcements={data.announcements} onRefresh={onRefresh} />;
    case 'programs': return <ProgramsModule programs={data.programs} onRefresh={onRefresh} />;
    case 'testimonials': return <TestimonialsModule testimonials={data.testimonials} onRefresh={onRefresh} />;
    case 'faqs': return <FaqsModule faqs={data.faqs} onRefresh={onRefresh} />;
    case 'content': return <ContentModule />;
    case 'settings': return <SettingsModule settings={data.settings} onRefresh={onRefresh} />;
    case 'staff': return <StaffModule records={data.records} />;
  }
}

function LoadError({ onRetry, pending }: { onRetry: () => void; pending: boolean }) {
  return (
    <div className="rounded-3xl border-2 border-brand-yellow bg-white p-6 shadow-card">
      <p role="alert" className="font-bold">The module could not be loaded.</p>
      <button type="button" onClick={onRetry} disabled={pending} className="mt-3 rounded-xl bg-brand-yellow px-4 py-2 text-sm font-bold">
        {pending ? 'Loading…' : 'Try again'}
      </button>
    </div>
  );
}

function DemoModule({ tab }: { tab: Exclude<StaffTab, 'staff'> }) {
  const [data, setData] = useState<StaffModuleData>();
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let current = true;
    loadStaffModule(DataStore, tab).then(
      (nextData) => {
        if (current) {
          setData(nextData);
          setFailed(false);
        }
      },
      () => { if (current) setFailed(true); },
    );
    return () => { current = false; };
  }, [tab, revision]);

  const refresh = () => setRevision((count) => count + 1);
  if (failed) return <LoadError onRetry={refresh} pending={false} />;
  if (!data) return <p role="status">Loading demo data…</p>;
  return <Module role="owner" data={data} onRefresh={refresh} />;
}

export function AdminPage({ role, tab, data, demo = false, signOutFailed = false }: {
  role: StaffRole;
  tab: StaffTab;
  data: StaffModuleData | null;
  demo?: boolean;
  signOutFailed?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const refresh = () => startTransition(() => router.refresh());

  return (
    <AdminLayout activeTab={tab} role={role} demo={demo}>
      {signOutFailed && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-brand-red">Could not sign out. Try again.</p>}
      {demo ? (tab === 'staff' ? <StaffModule records={[]} demo /> : <DemoModule key={tab} tab={tab} />) : data ? (
        <Module key={tab} role={role} data={data} onRefresh={refresh} />
      ) : <LoadError onRetry={refresh} pending={pending} />}
    </AdminLayout>
  );
}
