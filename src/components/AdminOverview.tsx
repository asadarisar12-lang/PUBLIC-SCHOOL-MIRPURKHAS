import { useState } from 'react';
import {
  Activity,
  ArrowRight,
  Bell,
  Briefcase,
  Building2,
  CalendarDays,
  ClipboardList,
  FileText,
  Images,
  Inbox,
  Mail,
  Plus,
  Sliders,
  UserCog,
  Users,
} from 'lucide-react';
import type {
  AdmissionsConfig,
  FacultyMember,
  SchoolNotice,
  SlCmsRecord,
} from '../data/psmData';
import type { ActivityLogEntry, InquiryRecord } from '../utils/adminApi';
import type {
  AdminPermission,
  NewsletterSubscriber,
  SectionsOverrideConfig,
  SiteControlsConfig,
  UploadedMediaRecord,
  VacancyRecord,
} from '../utils/adminAuthHelpers';
import type { AdminTabKey } from './AdminSidebar';

interface AdminOverviewProps {
  adminName: string;
  roleLabel: string;
  notices: SchoolNotice[];
  faculty: FacultyMember[];
  vacancies: VacancyRecord[];
  downloadsCount: number;
  events: SlCmsRecord[];
  departmentsCount: number;
  admDraft: AdmissionsConfig;
  siteControls: SiteControlsConfig | null;
  sectionsOverride: SectionsOverrideConfig | null;
  uploadedMedia: UploadedMediaRecord[];
  inquiries: InquiryRecord[];
  subscribers: NewsletterSubscriber[];
  managedUsersCount: number;
  activityLog: ActivityLogEntry[];
  hasPermission: (perm?: AdminPermission) => boolean;
  onNavigate: (tab: AdminTabKey) => void;
}

const SECTION_KEYS: (keyof SectionsOverrideConfig)[] = [
  'hero',
  'stats',
  'principal',
  'about',
  'explore',
  'facilities',
  'gallery',
];

function formatActivityTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const now = new Date();
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();
  if (sameDay) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export function AdminOverview({
  adminName,
  roleLabel,
  notices,
  faculty,
  vacancies,
  downloadsCount,
  events,
  departmentsCount,
  admDraft,
  siteControls,
  sectionsOverride,
  uploadedMedia,
  inquiries,
  subscribers,
  managedUsersCount,
  activityLog,
  hasPermission,
  onNavigate,
}: AdminOverviewProps) {
  const [pulseTab, setPulseTab] = useState<'inquiries' | 'subscribers'>('inquiries');

  const pinnedNoticesCount = notices.filter((n) => n.pinned).length;
  const hodCount = faculty.filter((f) => f.isHod).length;
  const activeVacanciesCount = vacancies.filter((v) => v.active).length;
  const newInquiriesCount = inquiries.filter((i) => i.status === 'new').length;
  const customizedSectionsCount = SECTION_KEYS.filter((k) => Boolean(sectionsOverride?.[k])).length;
  const bannerLive = Boolean(siteControls?.bannerEnabled && siteControls.bannerText);
  const publishedEventsCount = events.filter((e) => e.status === 'published').length;

  const todayFormatted = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  const allModuleRows: {
    key: AdminTabKey;
    label: string;
    detail: string;
    stateLabel: string;
    tone: 'positive' | 'neutral' | 'attention';
    icon: typeof Bell;
    perm?: AdminPermission;
  }[] = [
    {
      key: 'sections',
      label: 'Website Sections & Photos',
      detail: `${uploadedMedia.length} uploaded photos · ${customizedSectionsCount} of 7 sections customized`,
      stateLabel: customizedSectionsCount > 0 ? 'Customized' : 'Default',
      tone: customizedSectionsCount > 0 ? 'positive' : 'neutral',
      icon: Images,
      perm: 'sections',
    },
    {
      key: 'admissions',
      label: 'Admissions Popup & Schedule',
      detail: `${admDraft.session} · ${admDraft.classes}`,
      stateLabel: admDraft.enabled ? 'Active' : 'Paused',
      tone: admDraft.enabled ? 'positive' : 'neutral',
      icon: ClipboardList,
      perm: 'admissions',
    },
    {
      key: 'resources',
      label: 'Downloads Center',
      detail: `${downloadsCount} downloadable PDF guides published`,
      stateLabel: 'Live',
      tone: 'positive',
      icon: FileText,
      perm: 'resources',
    },
    {
      key: 'events',
      label: 'Student Life Events Calendar',
      detail: `${publishedEventsCount} published · ${events.length} total events`,
      stateLabel: publishedEventsCount > 0 ? 'Published' : 'Draft',
      tone: publishedEventsCount > 0 ? 'positive' : 'neutral',
      icon: CalendarDays,
      perm: 'events',
    },
    {
      key: 'departments',
      label: 'Academic Departments',
      detail: `${departmentsCount} subject departments synced with search`,
      stateLabel: 'Synced',
      tone: 'neutral',
      icon: Building2,
      perm: 'departments',
    },
    {
      key: 'vacancies',
      label: 'Careers & Job Vacancies',
      detail: `${activeVacanciesCount} open roles · ${vacancies.length} total records`,
      stateLabel: activeVacanciesCount > 0 ? 'Hiring' : 'None open',
      tone: activeVacanciesCount > 0 ? 'positive' : 'neutral',
      icon: Briefcase,
      perm: 'vacancies',
    },
    {
      key: 'settings',
      label: 'Top Campus Alert Banner',
      detail: bannerLive ? siteControls?.bannerText || '' : 'Banner hidden on public pages',
      stateLabel: bannerLive ? 'Visible' : 'Hidden',
      tone: bannerLive ? 'attention' : 'neutral',
      icon: Sliders,
      perm: 'settings',
    },
    {
      key: 'access',
      label: 'Staff & Admin Access Roles',
      detail: `${managedUsersCount + 1} total authorized admin accounts`,
      stateLabel: 'Protected',
      tone: 'neutral',
      icon: UserCog,
      perm: 'access',
    },
  ];
  const moduleRows = allModuleRows.filter((row) => hasPermission(row.perm));

  return (
    <div className="flex flex-col gap-6">
      {/* Executive Welcome Bar */}
      <div className="bg-surface-container border border-outline rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="font-body text-xs text-on-surface-variant">
            {todayFormatted} · {roleLabel}
          </p>
          <h2 className="font-display text-2xl sm:text-[28px] font-black text-on-surface tracking-tight mt-0.5 leading-tight text-balance">
            Welcome back, {adminName || 'Admin'}
          </h2>
          <p className="font-body text-sm text-on-surface-variant mt-1">
            Manage school photos, Principal bio, faculty, notices, downloads, and inquiries from one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {hasPermission('sections') && (
            <button
              type="button"
              onClick={() => onNavigate('sections')}
              className="inline-flex items-center gap-2 rounded-lg bg-primary hover:bg-[#163B6B] text-white px-4 py-2.5 font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Images className="w-4 h-4 shrink-0" />
              <span>Edit Pictures &amp; Bio</span>
            </button>
          )}
          {hasPermission('notices') && (
            <button
              type="button"
              onClick={() => onNavigate('notices')}
              className="inline-flex items-center gap-2 rounded-lg border border-outline bg-surface hover:border-primary text-on-surface px-4 py-2.5 font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 text-accent shrink-0" />
              <span>Post Notice</span>
            </button>
          )}
        </div>
      </div>

      {/* 4-Column Flat KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => hasPermission('notices') && onNavigate('notices')}
          className="text-left bg-surface-container border border-outline hover:border-primary rounded-2xl p-5 flex flex-col gap-3 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-xs font-semibold text-on-surface-variant">
              Published Notices
            </span>
            <Bell className="w-4 h-4 text-primary shrink-0" />
          </div>
          <div>
            <span className="font-display text-3xl font-black text-on-surface tabular-nums block leading-none">
              {notices.length}
            </span>
            <span className="font-body text-xs text-accent font-medium mt-1.5 block tabular-nums">
              {pinnedNoticesCount} pinned to spotlight
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => hasPermission('faculty') && onNavigate('faculty')}
          className="text-left bg-surface-container border border-outline hover:border-primary rounded-2xl p-5 flex flex-col gap-3 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-xs font-semibold text-on-surface-variant">
              Faculty Directory
            </span>
            <Users className="w-4 h-4 text-primary shrink-0" />
          </div>
          <div>
            <span className="font-display text-3xl font-black text-on-surface tabular-nums block leading-none">
              {faculty.length}
            </span>
            <span className="font-body text-xs text-on-surface-variant mt-1.5 block tabular-nums">
              {hodCount} Heads of Department
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => hasPermission('sections') && onNavigate('sections')}
          className="text-left bg-surface-container border border-outline hover:border-primary rounded-2xl p-5 flex flex-col gap-3 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-xs font-semibold text-on-surface-variant">
              Sections Customized
            </span>
            <Images className="w-4 h-4 text-accent shrink-0" />
          </div>
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-3xl font-black text-on-surface tabular-nums leading-none">
                {customizedSectionsCount}
              </span>
              <span className="font-label text-sm font-semibold text-on-surface-variant tabular-nums">
                / 7
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full rounded-full bg-surface-variant overflow-hidden">
              <div
                className="h-full rounded-full bg-accent transition-all duration-300"
                style={{ width: `${Math.round((customizedSectionsCount / 7) * 100)}%` }}
              />
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => hasPermission('inquiries') && onNavigate('inquiries')}
          className="text-left bg-surface-container border border-outline hover:border-primary rounded-2xl p-5 flex flex-col gap-3 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-xs font-semibold text-on-surface-variant">
              Inbox &amp; Subscribers
            </span>
            <Inbox className="w-4 h-4 text-accent shrink-0" />
          </div>
          <div>
            <span className="font-display text-3xl font-black text-on-surface tabular-nums block leading-none">
              {newInquiriesCount}
            </span>
            <span className="font-body text-xs text-on-surface-variant mt-1.5 block tabular-nums">
              {newInquiriesCount === 1 ? 'unread inquiry' : 'unread inquiries'} · {subscribers.length} subscribers
            </span>
          </div>
        </button>
      </div>

      {/* 2-Column Executive Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Live Site Modules Status */}
        <div className="lg:col-span-7 bg-surface-container border border-outline rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-outline flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-extrabold text-on-surface">
                Live Website Modules
              </h3>
              <p className="font-body text-xs text-on-surface-variant">
                Current publishing status across every school section
              </p>
            </div>
            <span className="font-label text-xs text-on-surface-variant tabular-nums shrink-0">
              {moduleRows.length} modules
            </span>
          </div>

          <div className="divide-y divide-outline/70">
            {moduleRows.map((row) => {
              const Icon = row.icon;
              return (
                <button
                  key={row.key}
                  type="button"
                  onClick={() => onNavigate(row.key)}
                  className="w-full px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-surface transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 text-primary/75 shrink-0" />
                    <div className="min-w-0">
                      <span className="block font-label text-[13px] font-semibold text-on-surface truncate">
                        {row.label}
                      </span>
                      <span className="block font-body text-xs text-on-surface-variant truncate">
                        {row.detail}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`font-label text-xs font-semibold whitespace-nowrap ${
                        row.tone === 'positive'
                          ? 'text-accent'
                          : row.tone === 'attention'
                            ? 'text-[#B45309]'
                            : 'text-on-surface-variant'
                      }`}
                    >
                      {row.stateLabel}
                    </span>
                    <ArrowRight className="w-4 h-4 text-on-surface-variant/60 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Inbox Pulse + Activity Timeline stacked cleanly */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-surface-container border border-outline rounded-2xl overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-outline flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-base font-extrabold text-on-surface">
                Recent Submissions
              </h3>
              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-surface border border-outline">
                <button
                  type="button"
                  onClick={() => setPulseTab('inquiries')}
                  className={`px-2.5 py-1 rounded-md font-label text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                    pulseTab === 'inquiries'
                      ? 'bg-surface-container text-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  Inquiries ({inquiries.length})
                </button>
                <button
                  type="button"
                  onClick={() => setPulseTab('subscribers')}
                  className={`px-2.5 py-1 rounded-md font-label text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                    pulseTab === 'subscribers'
                      ? 'bg-surface-container text-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  Subscribers ({subscribers.length})
                </button>
              </div>
            </div>

            {pulseTab === 'inquiries' ? (
              inquiries.length === 0 ? (
                <div className="p-7 text-center flex flex-col items-center gap-2">
                  <Inbox className="w-6 h-6 text-on-surface-variant/60" />
                  <p className="font-label text-sm font-semibold text-on-surface">
                    No inquiries yet
                  </p>
                  <p className="font-body text-xs text-on-surface-variant max-w-xs">
                    Messages submitted through Contact Office, Careers, and Vendors will show up here.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-outline/70">
                  {inquiries.slice(0, 4).map((inq) => (
                    <div key={inq.id} className="px-5 py-3.5 flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-label">
                        <span
                          className={
                            inq.status === 'new'
                              ? 'text-accent font-bold'
                              : 'text-on-surface-variant font-medium'
                          }
                        >
                          {inq.status === 'new' ? 'New' : 'Reviewed'} · {inq.subject}
                        </span>
                        <span className="text-on-surface-variant tabular-nums shrink-0">
                          {formatActivityTime(inq.createdAt)}
                        </span>
                      </div>
                      <p className="font-label text-sm font-semibold text-on-surface truncate">
                        {inq.name}
                      </p>
                      <p className="font-body text-xs text-on-surface-variant line-clamp-1">
                        {inq.message}
                      </p>
                    </div>
                  ))}
                  {hasPermission('inquiries') && (
                    <div className="px-5 py-3 bg-surface/60">
                      <button
                        type="button"
                        onClick={() => onNavigate('inquiries')}
                        className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-primary hover:underline cursor-pointer"
                      >
                        <span>Open full inbox</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )
            ) : subscribers.length === 0 ? (
              <div className="p-7 text-center flex flex-col items-center gap-2">
                <Mail className="w-6 h-6 text-on-surface-variant/60" />
                <p className="font-label text-sm font-semibold text-on-surface">
                  No subscribers yet
                </p>
                <p className="font-body text-xs text-on-surface-variant max-w-xs">
                  Parents and visitors subscribing from the website footer newsletter form appear here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-outline/70">
                {subscribers.slice(0, 5).map((sub) => (
                  <div
                    key={sub.id}
                    className="px-5 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-label text-sm font-medium text-on-surface truncate">
                        {sub.email}
                      </p>
                      <p className="font-body text-[11px] text-on-surface-variant">
                        Source: {sub.source}
                      </p>
                    </div>
                    <span className="font-label text-[11px] text-on-surface-variant tabular-nums shrink-0">
                      {formatActivityTime(sub.subscribedAt)}
                    </span>
                  </div>
                ))}
                {hasPermission('resources') && (
                  <div className="px-5 py-3 bg-surface/60">
                    <button
                      type="button"
                      onClick={() => onNavigate('resources')}
                      className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-primary hover:underline cursor-pointer"
                    >
                      <span>Manage subscribers &amp; export CSV</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Activity Timeline */}
          <div className="bg-surface-container border border-outline rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-outline flex items-center justify-between gap-3">
              <h3 className="font-display text-base font-extrabold text-on-surface flex items-center gap-2">
                <Activity className="w-4 h-4 text-accent shrink-0" />
                <span>Recent Activity</span>
              </h3>
              <span className="font-label text-xs text-on-surface-variant tabular-nums">
                {activityLog.length} logged
              </span>
            </div>

            {activityLog.length === 0 ? (
              <p className="font-body text-xs text-on-surface-variant px-5 py-6">
                Updates made across sections, notices, faculty, admissions, and access roles appear here.
              </p>
            ) : (
              <div className="divide-y divide-outline/70 max-h-80 overflow-y-auto">
                {activityLog.slice(0, 10).map((entry) => (
                  <div
                    key={entry.id}
                    className="px-5 py-3 flex flex-col gap-0.5 text-xs hover:bg-surface/60 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label font-semibold text-primary truncate">
                        {entry.action}
                      </span>
                      <span className="font-label text-[11px] text-on-surface-variant tabular-nums shrink-0">
                        {formatActivityTime(entry.createdAt)}
                      </span>
                    </div>
                    <span className="font-body text-on-surface-variant line-clamp-1">
                      {entry.detail}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
