/** Seed data for the Orbit workspace. "Today" in the mock world is Tuesday, Dec 8, 2026. */

export const TODAY = { y: 2026, m: 12, d: 8 };

export type Role = 'Owner' | 'Admin' | 'Editor' | 'Viewer';
export const roles: Role[] = ['Owner', 'Admin', 'Editor', 'Viewer'];

export interface Member {
  id: string;
  name: string;
  email: string;
  title: string;
  role: Role;
  status: 'online' | 'away' | 'busy' | 'offline';
}

export type ProjectStatus = 'Active' | 'Planning' | 'On hold' | 'Done' | 'Archived';
export const projectStatuses: ProjectStatus[] = ['Active', 'Planning', 'On hold', 'Done', 'Archived'];

export interface Project {
  id: string;
  code: string;
  name: string;
  summary: string;
  status: ProjectStatus;
  ownerId: string;
  memberIds: string[];
  progress: number;
  budget: number;
  spent: number;
  start: string;
  due: string;
  tags: string[];
}

export type TaskStatus = 'todo' | 'doing' | 'done';
export type Priority = 'Low' | 'Medium' | 'High';
export interface Task {
  id: string;
  projectId: string;
  title: string;
  status: TaskStatus;
  assigneeId: string;
  priority: Priority;
  due: string;
}

export interface ActivityItem {
  id: string;
  memberId: string;
  text: string;
  target: string;
  when: string;
}

export interface EventItem {
  id: string;
  title: string;
  date: string;
  time: string;
  durationMin: number;
  location: string;
  attendeeIds: string[];
  notes: string;
}

export interface FileNode {
  id: string;
  name: string;
  size?: string;
  children?: FileNode[];
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  when: string;
  tone: 'neutral' | 'accent' | 'positive' | 'warning' | 'critical';
}

export interface Settings {
  name: string;
  email: string;
  bio: string;
  timeout: number;
  emailAlerts: boolean;
  pushAlerts: boolean;
  weeklyDigest: boolean;
  digest: 'daily' | 'weekly' | 'never';
  focusHours: number;
  density: 'compact' | 'regular' | 'spacious';
  accent: string;
  twoFactor: boolean;
  terms: boolean;
}

export const ME = 'u1';

export const seedMembers: Member[] = [
  { id: 'u1', name: 'Jacob Smith', email: 'jacob@orbit.team', title: 'Engineering Lead', role: 'Owner', status: 'online' },
  { id: 'u2', name: 'Priya Raman', email: 'priya@orbit.team', title: 'Product Manager', role: 'Admin', status: 'online' },
  { id: 'u3', name: 'Marcus Chen', email: 'marcus@orbit.team', title: 'Design Lead', role: 'Admin', status: 'away' },
  { id: 'u4', name: 'Ines Duarte', email: 'ines@orbit.team', title: 'Staff Engineer', role: 'Editor', status: 'busy' },
  { id: 'u5', name: 'Hannah Okafor', email: 'hannah@orbit.team', title: 'Data Analyst', role: 'Editor', status: 'online' },
  { id: 'u6', name: 'Jamal Wright', email: 'jamal@orbit.team', title: 'SRE', role: 'Editor', status: 'offline' },
  { id: 'u7', name: 'Sofia Marin', email: 'sofia@orbit.team', title: 'Product Designer', role: 'Editor', status: 'online' },
  { id: 'u8', name: 'Kenji Watanabe', email: 'kenji@orbit.team', title: 'iOS Engineer', role: 'Editor', status: 'away' },
  { id: 'u9', name: 'Amara Nwosu', email: 'amara@orbit.team', title: 'Customer Success', role: 'Viewer', status: 'offline' },
];

type P = Omit<Project, 'spent' | 'memberIds'> & { memberIds?: string[]; spentPct: number };
const rawProjects: P[] = [
  { id: 'p1', code: 'ATL', name: 'Atlas iOS 3.0', summary: 'Rebuild the iPhone and iPad app on SwiftUI with offline sync and a new onboarding flow.', status: 'Active', ownerId: 'u2', progress: 68, budget: 240000, spentPct: 0.62, start: '2026-08-17', due: '2027-01-29', tags: ['Mobile', 'Design'], memberIds: ['u1', 'u2', 'u3', 'u7', 'u8'] },
  { id: 'p2', code: 'BCN', name: 'Beacon Analytics', summary: 'Self-serve usage analytics for customers: funnels, retention and exportable reports.', status: 'Active', ownerId: 'u5', progress: 41, budget: 180000, spentPct: 0.38, start: '2026-09-14', due: '2027-02-26', tags: ['Web', 'Data'], memberIds: ['u1', 'u4', 'u5', 'u9'] },
  { id: 'p3', code: 'CMT', name: 'Comet Billing', summary: 'Move invoicing to usage-based plans, with proration, tax handling and a dunning flow.', status: 'Active', ownerId: 'u4', progress: 83, budget: 310000, spentPct: 0.88, start: '2026-05-04', due: '2026-12-18', tags: ['Web', 'Infra'], memberIds: ['u1', 'u2', 'u4', 'u6'] },
  { id: 'p4', code: 'DFT', name: 'Drift Design System', summary: 'One component library and token set shared by web, iOS and Android.', status: 'Active', ownerId: 'u3', progress: 55, budget: 120000, spentPct: 0.5, start: '2026-07-06', due: '2027-01-15', tags: ['Design', 'Web', 'Mobile'], memberIds: ['u3', 'u7', 'u4', 'u8'] },
  { id: 'p5', code: 'EMB', name: 'Ember Onboarding', summary: 'Cut time-to-first-value for new teams from 3 days to under 1 hour.', status: 'Active', ownerId: 'u7', progress: 29, budget: 90000, spentPct: 0.21, start: '2026-10-19', due: '2027-03-12', tags: ['Design', 'Web'], memberIds: ['u2', 'u7', 'u9'] },
  { id: 'p6', code: 'FLC', name: 'Falcon API v2', summary: 'Public REST and webhook API with versioning, rate limits and a typed SDK.', status: 'Active', ownerId: 'u4', progress: 74, budget: 205000, spentPct: 0.7, start: '2026-06-22', due: '2027-01-08', tags: ['Infra', 'Web'], memberIds: ['u1', 'u4', 'u6'] },
  { id: 'p7', code: 'GTY', name: 'Gantry CI Speedups', summary: 'Bring main-branch CI from 22 minutes to under 8 with remote caching.', status: 'Done', ownerId: 'u6', progress: 100, budget: 45000, spentPct: 0.93, start: '2026-06-01', due: '2026-10-30', tags: ['Infra'], memberIds: ['u1', 'u6'] },
  { id: 'p8', code: 'HBR', name: 'Harbor SOC 2 Audit', summary: 'Evidence collection, policy updates and the Type II audit window.', status: 'On hold', ownerId: 'u1', progress: 47, budget: 150000, spentPct: 0.44, start: '2026-04-13', due: '2027-04-30', tags: ['Infra'], memberIds: ['u1', 'u6', 'u2'] },
  { id: 'p9', code: 'IRS', name: 'Iris Search Rewrite', summary: 'Replace the legacy search index with hybrid keyword and vector retrieval.', status: 'Planning', ownerId: 'u4', progress: 8, budget: 260000, spentPct: 0.03, start: '2027-01-11', due: '2027-06-25', tags: ['Web', 'Data'], memberIds: ['u4', 'u5'] },
  { id: 'p10', code: 'JNP', name: 'Juniper Marketing Site', summary: 'Redesign orbit.team with a new pricing page and localized landing pages.', status: 'Active', ownerId: 'u3', progress: 62, budget: 70000, spentPct: 0.66, start: '2026-09-28', due: '2026-12-22', tags: ['Design', 'Web'], memberIds: ['u3', 'u7', 'u9'] },
  { id: 'p11', code: 'KST', name: 'Kestrel Data Warehouse', summary: 'Migrate reporting from Postgres replicas to a columnar warehouse.', status: 'Active', ownerId: 'u5', progress: 36, budget: 275000, spentPct: 0.31, start: '2026-08-03', due: '2027-03-31', tags: ['Data', 'Infra'], memberIds: ['u5', 'u6', 'u4'] },
  { id: 'p12', code: 'LTN', name: 'Lantern Customer Portal', summary: 'A support portal where customers track tickets, invoices and usage.', status: 'Planning', ownerId: 'u2', progress: 0, budget: 130000, spentPct: 0, start: '2027-02-01', due: '2027-07-30', tags: ['Web'], memberIds: ['u2', 'u9'] },
  { id: 'p13', code: 'MRD', name: 'Meridian Partner Integrations', summary: 'Native connectors for Slack, Linear and Google Calendar.', status: 'Done', ownerId: 'u8', progress: 100, budget: 110000, spentPct: 0.97, start: '2026-03-02', due: '2026-09-18', tags: ['Web', 'Mobile'], memberIds: ['u1', 'u8', 'u4'] },
  { id: 'p14', code: 'NMB', name: 'Nimbus Cloud Cost Cuts', summary: 'Rightsize clusters and move cold storage tiers to save $18k a month.', status: 'Archived', ownerId: 'u6', progress: 100, budget: 30000, spentPct: 0.85, start: '2026-02-09', due: '2026-05-29', tags: ['Infra'], memberIds: ['u6'] },
];

export const seedProjects: Project[] = rawProjects.map(({ spentPct, memberIds, ...p }) => ({
  ...p,
  memberIds: memberIds ?? [p.ownerId],
  spent: Math.round((p.budget * spentPct) / 100) * 100,
}));

const t = (projectId: string, n: number, title: string, status: TaskStatus, assigneeId: string, priority: Priority, due: string): Task => ({
  id: `${projectId}-t${n}`, projectId, title, status, assigneeId, priority, due,
});

export const seedTasks: Task[] = [
  t('p1', 1, 'Migrate settings screen to SwiftUI', 'done', 'u8', 'Medium', '2026-11-20'),
  t('p1', 2, 'Offline sync conflict resolution', 'doing', 'u8', 'High', '2026-12-11'),
  t('p1', 3, 'New onboarding: permission prompts copy', 'doing', 'u7', 'Medium', '2026-12-09'),
  t('p1', 4, 'iPad split-view layout for project list', 'todo', 'u8', 'High', '2026-12-16'),
  t('p1', 5, 'Fix push token refresh on iOS 19.2', 'todo', 'u1', 'High', '2026-12-10'),
  t('p1', 6, 'Accessibility audit with VoiceOver', 'todo', 'u7', 'Low', '2027-01-08'),
  t('p1', 7, 'TestFlight beta 4 release notes', 'done', 'u2', 'Low', '2026-12-03'),
  t('p2', 1, 'Funnel builder: step reordering', 'doing', 'u4', 'High', '2026-12-12'),
  t('p2', 2, 'Retention cohort query performance', 'todo', 'u5', 'High', '2026-12-15'),
  t('p2', 3, 'CSV export for saved reports', 'done', 'u5', 'Medium', '2026-11-27'),
  t('p2', 4, 'Dashboard empty states copy', 'todo', 'u9', 'Low', '2026-12-18'),
  t('p3', 1, 'Proration for mid-cycle upgrades', 'done', 'u4', 'High', '2026-11-13'),
  t('p3', 2, 'EU VAT validation via VIES', 'doing', 'u4', 'High', '2026-12-09'),
  t('p3', 3, 'Dunning emails: day 3, 7 and 14', 'doing', 'u2', 'Medium', '2026-12-10'),
  t('p3', 4, 'Backfill December invoices', 'todo', 'u6', 'High', '2026-12-14'),
  t('p3', 5, 'Stripe webhook retry dashboard', 'todo', 'u6', 'Medium', '2026-12-17'),
  t('p4', 1, 'Publish color tokens v2', 'done', 'u3', 'High', '2026-11-06'),
  t('p4', 2, 'Button and IconButton parity on Android', 'doing', 'u7', 'Medium', '2026-12-11'),
  t('p4', 3, 'Document motion principles', 'todo', 'u3', 'Low', '2026-12-20'),
  t('p4', 4, 'Figma library cleanup', 'todo', 'u7', 'Medium', '2026-12-22'),
  t('p5', 1, 'Interview 6 new customers about first week', 'doing', 'u9', 'Medium', '2026-12-12'),
  t('p5', 2, 'Sample project templates', 'todo', 'u7', 'Medium', '2027-01-14'),
  t('p5', 3, 'Checklist component prototype', 'todo', 'u2', 'Low', '2027-01-21'),
  t('p6', 1, 'Rate limit headers and 429 responses', 'done', 'u4', 'High', '2026-11-18'),
  t('p6', 2, 'TypeScript SDK: pagination helpers', 'doing', 'u1', 'Medium', '2026-12-10'),
  t('p6', 3, 'Webhook signature verification docs', 'todo', 'u4', 'Medium', '2026-12-16'),
  t('p6', 4, 'Deprecation notice for v1 /export', 'todo', 'u2', 'Low', '2026-12-30'),
  t('p8', 1, 'Collect access review evidence for Q4', 'doing', 'u1', 'High', '2026-12-19'),
  t('p8', 2, 'Update incident response policy', 'todo', 'u6', 'Medium', '2027-01-09'),
  t('p10', 1, 'Pricing page: annual toggle', 'done', 'u7', 'Medium', '2026-11-24'),
  t('p10', 2, 'Portuguese landing page copy review', 'doing', 'u3', 'Low', '2026-12-11'),
  t('p10', 3, 'Lighthouse score above 95 on mobile', 'todo', 'u4', 'Medium', '2026-12-17'),
  t('p11', 1, 'Pick warehouse vendor: final scoring', 'done', 'u5', 'High', '2026-10-30'),
  t('p11', 2, 'CDC pipeline for events table', 'doing', 'u6', 'High', '2026-12-18'),
  t('p11', 3, 'Validate row counts against replicas', 'todo', 'u5', 'Medium', '2027-01-07'),
];

export const seedActivity: ActivityItem[] = [
  { id: 'a1', memberId: 'u4', text: 'moved a task to Done in', target: 'Comet Billing', when: '12 min ago' },
  { id: 'a2', memberId: 'u7', text: 'uploaded onboarding-flow-v7.fig to', target: 'Atlas iOS 3.0', when: '41 min ago' },
  { id: 'a3', memberId: 'u2', text: 'scheduled Sprint 24 planning for', target: 'Wed, Dec 9', when: '1 h ago' },
  { id: 'a4', memberId: 'u5', text: 'commented on retention cohort query in', target: 'Beacon Analytics', when: '2 h ago' },
  { id: 'a5', memberId: 'u6', text: 'resolved incident INC-318 for', target: 'Falcon API v2', when: '3 h ago' },
  { id: 'a6', memberId: 'u3', text: 'published color tokens v2.1 in', target: 'Drift Design System', when: 'Yesterday' },
  { id: 'a7', memberId: 'u8', text: 'opened PR #2214 in', target: 'Atlas iOS 3.0', when: 'Yesterday' },
  { id: 'a8', memberId: 'u9', text: 'added 4 interview notes to', target: 'Ember Onboarding', when: 'Mon' },
];

export const seedEvents: EventItem[] = [
  { id: 'e1', title: 'Daily standup', date: '2026-12-08', time: '09:30', durationMin: 15, location: 'Zoom', attendeeIds: ['u1', 'u2', 'u4', 'u8'], notes: 'Blockers first, then Atlas offline sync status.' },
  { id: 'e2', title: 'Comet billing go/no-go', date: '2026-12-08', time: '14:00', durationMin: 45, location: 'Room Aurora', attendeeIds: ['u1', 'u2', 'u4', 'u6'], notes: 'Review the proration test matrix and decide on the Dec 18 cutover.' },
  { id: 'e3', title: 'Sprint 24 planning', date: '2026-12-09', time: '10:00', durationMin: 90, location: 'Room Aurora', attendeeIds: ['u1', 'u2', 'u3', 'u4', 'u5', 'u7', 'u8'], notes: 'Capacity is 38 points with Kenji out on Friday.' },
  { id: 'e4', title: 'Design critique: onboarding', date: '2026-12-10', time: '11:00', durationMin: 60, location: 'Zoom', attendeeIds: ['u3', 'u7', 'u2', 'u9'], notes: 'Walk through Ember checklist prototype and the Atlas permission prompts.' },
  { id: 'e5', title: '1:1 with Priya', date: '2026-12-11', time: '16:00', durationMin: 30, location: 'Zoom', attendeeIds: ['u1', 'u2'], notes: 'Q1 roadmap draft and staffing for Iris.' },
  { id: 'e6', title: 'SOC 2 evidence review', date: '2026-12-15', time: '13:00', durationMin: 60, location: 'Room Nova', attendeeIds: ['u1', 'u6', 'u2'], notes: 'Auditor sync. Bring the Q4 access review export.' },
  { id: 'e7', title: 'Holiday team lunch', date: '2026-12-17', time: '12:30', durationMin: 90, location: 'Cafe Ostra, Boulder', attendeeIds: ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9'], notes: 'Reservation under Orbit. Vegetarian options confirmed.' },
  { id: 'e8', title: 'Q1 roadmap review', date: '2026-12-22', time: '10:00', durationMin: 120, location: 'Room Aurora', attendeeIds: ['u1', 'u2', 'u3', 'u4'], notes: 'Final draft. Open questions: iPad layout date and export API timing.' },
];

const file = (id: string, name: string, size: string): FileNode => ({ id, name, size });
export const seedFiles = (projectId: string): FileNode[] => [
  { id: `${projectId}-f-design`, name: 'Design', children: [file(`${projectId}-f1`, 'flows-v7.fig', '18.4 MB'), file(`${projectId}-f2`, 'icon-set.svg', '240 KB'), file(`${projectId}-f3`, 'moodboard.pdf', '6.1 MB')] },
  { id: `${projectId}-f-specs`, name: 'Specs', children: [file(`${projectId}-f4`, 'PRD-final.md', '32 KB'), file(`${projectId}-f5`, 'api-contract.yaml', '58 KB')] },
  { id: `${projectId}-f-reports`, name: 'Reports', children: [file(`${projectId}-f6`, 'weekly-status-dec-4.pdf', '412 KB'), file(`${projectId}-f7`, 'budget-q4.xlsx', '96 KB')] },
  file(`${projectId}-f8`, 'README.md', '4 KB'),
];

export const seedNotifications: NotificationItem[] = [
  { id: 'n1', title: 'Comet Billing is at 88% of budget', body: '$272,800 of $310,000 spent with 10 days to go.', when: '8 min ago', tone: 'warning' },
  { id: 'n2', title: 'Priya assigned you ATL-5', body: 'Fix push token refresh on iOS 19.2', when: '1 h ago', tone: 'accent' },
  { id: 'n3', title: 'Deploy to staging succeeded', body: 'Falcon API v2 · build 1894 · 6m 12s', when: '3 h ago', tone: 'positive' },
  { id: 'n4', title: 'Seat limit almost reached', body: '18 of 20 seats in use. Add seats to invite more people.', when: 'Yesterday', tone: 'critical' },
];

export const seedSettings: Settings = {
  name: 'Jacob Smith',
  email: 'jacob@orbit.team',
  bio: 'Engineering lead at Orbit. I keep Atlas and Falcon moving and review most of the billing work.',
  timeout: 30,
  emailAlerts: true,
  pushAlerts: true,
  weeklyDigest: false,
  digest: 'weekly',
  focusHours: 12,
  density: 'regular',
  accent: '#6750a4',
  twoFactor: false,
  terms: true,
};

/** Short date such as "Dec 8" from an ISO yyyy-mm-dd string. */
export function fmtDate(iso: string, withYear = false): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(withYear ? { year: 'numeric' } : {}) });
}

export const usd = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

export function fmtTime(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}
