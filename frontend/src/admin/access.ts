export const staffPath = '/little-masters-control';

export type StaffRole = 'owner' | 'admissions' | 'editor';

const staffTabs = [
  'overview', 'admissions', 'gallery', 'events', 'announcements', 'programs',
  'testimonials', 'faqs', 'content', 'settings', 'staff',
] as const;

export type StaffTab = (typeof staffTabs)[number];

const tabsByRole: Record<StaffRole, readonly StaffTab[]> = {
  owner: staffTabs,
  admissions: ['admissions'],
  editor: ['gallery'],
};

export function isStaffRole(role: unknown): role is StaffRole {
  return role === 'owner' || role === 'admissions' || role === 'editor';
}

export function canOpenStaffTab(role: StaffRole, tab: string): tab is StaffTab {
  return tabsByRole[role].some((allowed) => allowed === tab);
}

export function getStaffTab(role: StaffRole, path: string[] | undefined): StaffTab {
  const tab = path?.[0];
  return path?.length === 1 && tab && canOpenStaffTab(role, tab) ? tab : tabsByRole[role][0];
}

export function getStaffTabHref(tab: StaffTab) {
  return tab === 'overview' ? staffPath : `${staffPath}/${tab}`;
}
