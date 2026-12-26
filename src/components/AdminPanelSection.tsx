import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Award,
  Bell,
  Briefcase,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Download,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Pin,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Trash2,
  Trophy,
  UserCog,
  Users,
} from 'lucide-react';
import {
  AdmissionsConfig,
  DEFAULT_ADMISSIONS_CONFIG,
  DEFAULT_SL_CMS,
  Department,
  FacultyMember,
  PSM_FACULTY_DIRECTORY,
  PSM_NOTICES,
  SchoolNotice,
  SlCmsRecord,
} from '../data/psmData';
import {
  ActivityLogEntry,
  AdminDashboardBundle,
  AdminManagedUser,
  AdminSessionUser,
  DepartmentOverride,
  InquiryRecord,
  addAdminAchiever,
  changeAdminPassword,
  clearReviewedInquiries,
  createAdminUser,
  deleteAdminAchiever,
  deleteAdminUser,
  deleteInquiry,
  fetchAdminDashboard,
  resetAdminAdmissions,
  resetAdminFaculty,
  resetAdminNotices,
  resetAdminSiteControls,
  resetAdminVacancies,
  saveAdminAdmissions,
  saveAdminDepartmentOverrides,
  saveAdminEvents,
  saveAdminFaculty,
  saveAdminNotices,
  saveAdminSiteControls,
  saveAdminVacancies,
  updateAdminUser,
  updateInquiryStatus,
} from '../utils/adminApi';
import {
  ADMIN_ROLE_PRESETS,
  type AdminPermission,
  type AdminRole,
  type SanitizedAchieverInput,
  type SiteControlsConfig,
  type VacancyRecord,
} from '../utils/adminAuthHelpers';
import { AdminAccessManager } from './AdminAccessManager';
import { AdminFacultyManager } from './AdminFacultyManager';
import { AdminSiteControlsPanel } from './AdminSiteControlsPanel';
import { AdminVacanciesManager } from './AdminVacanciesManager';

type AdminTab =
  | 'overview'
  | 'notices'
  | 'admissions'
  | 'events'
  | 'achievers'
  | 'departments'
  | 'faculty'
  | 'vacancies'
  | 'inquiries'
  | 'settings'
  | 'access'
  | 'security';

interface AdminPanelSectionProps {
  token: string | null;
  admin: AdminSessionUser | null;
  baseDepartments: Department[];
  onOpenLogin: () => void;
  onBackToSite: () => void;
  onSignOut: () => void;
  onCmsSynced: () => void;
}

const ADMIN_TABS: {
  key: AdminTab;
  label: string;
  icon: typeof LayoutDashboard;
  permission?: AdminPermission;
}[] = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'notices', label: 'Notices', icon: Bell, permission: 'notices' },
  { key: 'admissions', label: 'Admissions', icon: ClipboardList, permission: 'admissions' },
  { key: 'events', label: 'Events Calendar', icon: CalendarDays, permission: 'events' },
  { key: 'achievers', label: 'High Achievers', icon: Trophy, permission: 'achievers' },
  { key: 'departments', label: 'Departments', icon: Building2, permission: 'departments' },
  { key: 'faculty', label: 'Faculty', icon: Users, permission: 'faculty' },
  { key: 'vacancies', label: 'Vacancies', icon: Briefcase, permission: 'vacancies' },
  { key: 'inquiries', label: 'Inquiries', icon: Inbox, permission: 'inquiries' },
  { key: 'settings', label: 'Site Controls', icon: Sliders, permission: 'settings' },
  { key: 'access', label: 'Access Control', icon: UserCog, permission: 'access' },
  { key: 'security', label: 'Security', icon: KeyRound },
];

export function AdminPanelSection({
  token,
  admin,
  baseDepartments,
  onOpenLogin,
  onBackToSite,
  onSignOut,
  onCmsSynced,
}: AdminPanelSectionProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [dashboard, setDashboard] = useState<AdminDashboardBundle | null>(null);

  // Notices draft state
  const [notices, setNotices] = useState<SchoolNotice[]>(PSM_NOTICES);
  const [editNoticeIdx, setEditNoticeIdx] = useState<number>(-1);
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeTag, setNoticeTag] = useState<SchoolNotice['tag']>('Admissions');
  const [noticeStatus, setNoticeStatus] = useState<NonNullable<SchoolNotice['status']>>('Active');
  const [noticeDate, setNoticeDate] = useState('April 2026');
  const [noticeSummary, setNoticeSummary] = useState('');
  const [noticePinned, setNoticePinned] = useState(false);

  // Admissions draft state
  const [admDraft, setAdmDraft] = useState<AdmissionsConfig>(DEFAULT_ADMISSIONS_CONFIG);

  // Events draft state
  const [events, setEvents] = useState<SlCmsRecord[]>(DEFAULT_SL_CMS.events);
  const [editEventIdx, setEditEventIdx] = useState<number>(-1);
  const [evTitle, setEvTitle] = useState('');
  const [evMeta, setEvMeta] = useState('Academic');
  const [evDate, setEvDate] = useState('2026-04-15');
  const [evDesc, setEvDesc] = useState('');
  const [evPublished, setEvPublished] = useState(true);

  // Achiever form state
  const [achBoard, setAchBoard] = useState<'AKU-EB' | 'BISE'>('BISE');
  const [achYear, setAchYear] = useState('2026');
  const [achName, setAchName] = useState('');
  const [achFather, setAchFather] = useState('');
  const [achLevel, setAchLevel] = useState('SSC');
  const [achGrade, setAchGrade] = useState('A-1');
  const [achPos, setAchPos] = useState('');

  // Department overrides
  const [deptOverrides, setDeptOverrides] = useState<Record<string, DepartmentOverride>>({});

  // Faculty, Vacancies, Site Controls & Inquiries filter state
  const [facultyList, setFacultyList] = useState<FacultyMember[]>(PSM_FACULTY_DIRECTORY);
  const [vacancies, setVacancies] = useState<VacancyRecord[]>([]);
  const [siteControls, setSiteControls] = useState<SiteControlsConfig | null>(null);
  const [inquiryFilter, setInquiryFilter] = useState<'all' | 'new' | 'reviewed'>('all');

  // Password rotation state
  const [curPw, setCurPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmNewPw, setConfirmNewPw] = useState('');

  const hasPermission = useCallback(
    (perm?: AdminPermission) => {
      if (!perm) return true;
      if (!admin) return false;
      if (admin.isPrimary) return true;
      return admin.permissions.includes(perm);
    },
    [admin]
  );

  const visibleTabs = useMemo(
    () => ADMIN_TABS.filter((t) => hasPermission(t.permission)),
    [hasPermission]
  );

  useEffect(() => {
    if (!visibleTabs.some((t) => t.key === activeTab)) {
      setActiveTab('overview');
    }
  }, [visibleTabs, activeTab]);

  const showToast = useCallback((type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  }, []);

  const loadDashboard = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const data = await fetchAdminDashboard(token);
      setDashboard(data);
      setNotices(data.noticesOverride ?? PSM_NOTICES);
      setAdmDraft(data.admissionsOverride ?? DEFAULT_ADMISSIONS_CONFIG);
      setEvents(data.eventsOverride ?? DEFAULT_SL_CMS.events);
      setDeptOverrides(data.departmentOverrides ?? {});
      setFacultyList(
        data.facultyOverride && data.facultyOverride.length > 0
          ? data.facultyOverride
          : PSM_FACULTY_DIRECTORY
      );
      setVacancies(data.vacanciesOverride ?? []);
      setSiteControls(data.siteControls ?? null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Session error.';
      showToast('err', msg);
      if (
        msg.toLowerCase().includes('session') ||
        msg.toLowerCase().includes('authentication') ||
        msg.toLowerCase().includes('suspended')
      ) {
        onSignOut();
      }
    } finally {
      setLoading(false);
    }
  }, [token, onSignOut, showToast]);

  useEffect(() => {
    if (token) {
      loadDashboard();
    }
  }, [token, loadDashboard]);

  const inquiries: InquiryRecord[] = useMemo(() => dashboard?.inquiries ?? [], [dashboard]);
  const newInquiriesCount = useMemo(
    () => inquiries.filter((i) => i.status === 'new').length,
    [inquiries]
  );
  const filteredInquiries = useMemo(
    () =>
      inquiryFilter === 'all'
        ? inquiries
        : inquiries.filter((i) => i.status === inquiryFilter),
    [inquiries, inquiryFilter]
  );
  const customAchievers: SanitizedAchieverInput[] = useMemo(
    () => dashboard?.customAchievers ?? [],
    [dashboard]
  );
  const managedUsers: AdminManagedUser[] = useMemo(
    () => dashboard?.adminUsers ?? [],
    [dashboard]
  );
  const activityLog: ActivityLogEntry[] = useMemo(
    () => dashboard?.activityLog ?? [],
    [dashboard]
  );

  // If unauthenticated, show crisp gated access screen prompting Login
  if (!token || !admin) {
    return (
      <section className="max-w-[780px] mx-auto px-4 py-16 sm:py-24">
        <div className="bg-surface-container border border-outline rounded-[28px] p-8 sm:p-12 text-center flex flex-col items-center gap-4 shadow-[0_24px_60px_-24px_rgba(15,41,74,0.2)]">
          <div className="w-14 h-14 rounded-2xl bg-primary text-white inline-flex items-center justify-center shadow-sm">
            <Lock className="w-6 h-6" />
          </div>
          <span className="font-label text-label-sm uppercase tracking-widest text-accent font-bold">
            Restricted Institutional Console
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-black uppercase text-on-surface">
            PSM Admin Panel
          </h1>
          <p className="font-body text-sm sm:text-base text-on-surface-variant max-w-md leading-relaxed">
            Sign in with your authorized Admin Gmail address and password to manage school notices,
            faculty staff, admissions, vacancies, site controls, and admin access.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
            <button
              type="button"
              onClick={onOpenLogin}
              className="ios-tap inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-6 py-3 font-label text-xs uppercase tracking-wider font-bold hover:bg-[#163B6B] cursor-pointer shadow-md"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Open Admin Login</span>
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="ios-tap inline-flex items-center gap-2 rounded-full border border-outline bg-surface text-on-surface px-5 py-3 font-label text-xs uppercase tracking-wider font-bold hover:border-primary cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Website</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Notice Handlers
  const clearNoticeForm = () => {
    setEditNoticeIdx(-1);
    setNoticeTitle('');
    setNoticeTag('Admissions');
    setNoticeStatus('Active');
    setNoticeDate('April 2026');
    setNoticeSummary('');
    setNoticePinned(false);
  };

  const handleSaveNotice = async (e: FormEvent) => {
    e.preventDefault();
    if (!noticeTitle.trim() || !noticeSummary.trim()) return;
    const item: SchoolNotice = {
      id:
        editNoticeIdx >= 0 && notices[editNoticeIdx]
          ? notices[editNoticeIdx].id
          : `notice-${Date.now()}`,
      tag: noticeTag,
      status: noticeStatus,
      date: noticeDate.trim() || 'Updated',
      title: noticeTitle.trim(),
      summary: noticeSummary.trim(),
      linkLabel: 'Read Notice',
      href: '#resources',
      pinned: noticePinned,
    };

    const nextList =
      editNoticeIdx >= 0
        ? notices.map((n, idx) => (idx === editNoticeIdx ? item : n))
        : [item, ...notices];

    try {
      const res = await saveAdminNotices(token, nextList);
      setNotices(res.notices);
      clearNoticeForm();
      onCmsSynced();
      loadDashboard();
      showToast('ok', 'Notices updated and published to live website.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to save notice.');
    }
  };

  const handleDeleteNotice = async (idx: number) => {
    const nextList = notices.filter((_, i) => i !== idx);
    try {
      const res = await saveAdminNotices(token, nextList);
      setNotices(res.notices);
      if (editNoticeIdx === idx) clearNoticeForm();
      onCmsSynced();
      showToast('ok', 'Notice removed.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to delete notice.');
    }
  };

  const handleToggleNoticePin = async (idx: number) => {
    const nextList = notices.map((n, i) => (i === idx ? { ...n, pinned: !n.pinned } : n));
    try {
      const res = await saveAdminNotices(token, nextList);
      setNotices(res.notices);
      onCmsSynced();
      showToast('ok', 'Notice pin state updated.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to update notice.');
    }
  };

  const handleResetNotices = async () => {
    try {
      await resetAdminNotices(token);
      setNotices(PSM_NOTICES);
      clearNoticeForm();
      onCmsSynced();
      showToast('ok', 'Official default notices restored.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Reset failed.');
    }
  };

  // Admissions Handler
  const handleSaveAdmissions = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await saveAdminAdmissions(token, admDraft);
      setAdmDraft(res.config);
      onCmsSynced();
      showToast('ok', 'Admissions schedule updated across site.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to save admissions.');
    }
  };

  const handleResetAdmissions = async () => {
    try {
      await resetAdminAdmissions(token);
      setAdmDraft(DEFAULT_ADMISSIONS_CONFIG);
      onCmsSynced();
      showToast('ok', 'Admissions schedule restored to defaults.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Reset failed.');
    }
  };

  // Events Handlers
  const clearEventForm = () => {
    setEditEventIdx(-1);
    setEvTitle('');
    setEvMeta('Academic');
    setEvDate('2026-04-15');
    setEvDesc('');
    setEvPublished(true);
  };

  const handleSaveEvent = async (e: FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim() || !evDesc.trim()) return;
    const item: SlCmsRecord = {
      title: evTitle.trim(),
      meta: evMeta.trim() || 'Academic',
      date: evDate.trim() || '2026-04-15',
      desc: evDesc.trim(),
      status: evPublished ? 'published' : 'draft',
    };
    const nextList =
      editEventIdx >= 0
        ? events.map((ev, idx) => (idx === editEventIdx ? item : ev))
        : [item, ...events];

    try {
      const res = await saveAdminEvents(token, nextList);
      setEvents(res.events);
      clearEventForm();
      onCmsSynced();
      showToast('ok', 'Events calendar updated.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to save event.');
    }
  };

  const handleDeleteEvent = async (idx: number) => {
    const nextList = events.filter((_, i) => i !== idx);
    try {
      const res = await saveAdminEvents(token, nextList);
      setEvents(res.events);
      if (editEventIdx === idx) clearEventForm();
      onCmsSynced();
      showToast('ok', 'Event deleted.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  // Achiever Handlers
  const handleAddAchiever = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await addAdminAchiever(token, {
        board: achBoard,
        year: achYear.trim(),
        name: achName.trim(),
        fatherName: achFather.trim(),
        level: achLevel.trim(),
        grade: achGrade.trim(),
        position: achPos.trim() || undefined,
      });
      setDashboard((prev) => (prev ? { ...prev, customAchievers: res.customAchievers } : prev));
      setAchName('');
      setAchFather('');
      setAchPos('');
      onCmsSynced();
      showToast('ok', 'High achiever published to Heritage & Honors.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to add record.');
    }
  };

  const handleDeleteAchiever = async (idx: number) => {
    try {
      const res = await deleteAdminAchiever(token, idx);
      setDashboard((prev) => (prev ? { ...prev, customAchievers: res.customAchievers } : prev));
      onCmsSynced();
      showToast('ok', 'Achiever entry removed.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to delete entry.');
    }
  };

  // Department Overrides Handler
  const handleSaveDepartments = async () => {
    try {
      const res = await saveAdminDepartmentOverrides(token, deptOverrides);
      setDeptOverrides(res.departmentOverrides);
      onCmsSynced();
      showToast('ok', 'Department directory changes published.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to update departments.');
    }
  };

  // Faculty Handlers
  const handleSaveFaculty = async (next: FacultyMember[]) => {
    try {
      const res = await saveAdminFaculty(token, next);
      setFacultyList(res.faculty);
      onCmsSynced();
      showToast('ok', 'Faculty directory updated and synced live.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to update faculty directory.');
    }
  };

  const handleResetFaculty = async () => {
    try {
      await resetAdminFaculty(token);
      setFacultyList(PSM_FACULTY_DIRECTORY);
      onCmsSynced();
      showToast('ok', 'Official faculty directory restored.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Reset failed.');
    }
  };

  // Vacancy Handlers
  const handleSaveVacancies = async (next: VacancyRecord[]) => {
    try {
      const res = await saveAdminVacancies(token, next);
      setVacancies(res.vacancies);
      onCmsSynced();
      showToast('ok', 'Careers & vacancies list published.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to save vacancies.');
    }
  };

  const handleResetVacancies = async () => {
    try {
      await resetAdminVacancies(token);
      setVacancies([]);
      onCmsSynced();
      showToast('ok', 'Custom career vacancies cleared.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Reset failed.');
    }
  };

  // Site Controls Handlers
  const handleSaveSiteControls = async (next: SiteControlsConfig) => {
    try {
      const res = await saveAdminSiteControls(token, next);
      setSiteControls(res.siteControls);
      onCmsSynced();
      showToast('ok', 'Campus banner & Principal spotlight updated live.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to update settings.');
    }
  };

  const handleResetSiteControls = async () => {
    try {
      await resetAdminSiteControls(token);
      setSiteControls(null);
      onCmsSynced();
      showToast('ok', 'Site controls restored to institutional defaults.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Reset failed.');
    }
  };

  // Admin Access Control Handlers
  const handleCreateAdminUser = async (payload: {
    name: string;
    email: string;
    password: string;
    role: AdminRole;
    permissions: AdminPermission[];
    active: boolean;
  }) => {
    try {
      const res = await createAdminUser(token, payload);
      setDashboard((prev) => (prev ? { ...prev, adminUsers: res.adminUsers } : prev));
      showToast('ok', `Admin access granted to ${payload.email}.`);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to grant admin access.');
    }
  };

  const handleUpdateAdminUser = async (
    id: string,
    payload: {
      name?: string;
      role?: AdminRole;
      permissions?: AdminPermission[];
      active?: boolean;
      newPassword?: string;
    }
  ) => {
    try {
      const res = await updateAdminUser(token, id, payload);
      setDashboard((prev) => (prev ? { ...prev, adminUsers: res.adminUsers } : prev));
      showToast('ok', 'Staff admin permissions updated.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to update admin user.');
    }
  };

  const handleDeleteAdminUser = async (id: string) => {
    try {
      const res = await deleteAdminUser(token, id);
      setDashboard((prev) => (prev ? { ...prev, adminUsers: res.adminUsers } : prev));
      showToast('ok', 'Admin access revoked.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to revoke access.');
    }
  };

  // Inquiry Handlers
  const handleToggleInquiry = async (inq: InquiryRecord) => {
    const nextStatus = inq.status === 'new' ? 'reviewed' : 'new';
    try {
      const res = await updateInquiryStatus(token, inq.id, nextStatus);
      setDashboard((prev) => (prev ? { ...prev, inquiries: res.inquiries } : prev));
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to update inquiry.');
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    try {
      const res = await deleteInquiry(token, id);
      setDashboard((prev) => (prev ? { ...prev, inquiries: res.inquiries } : prev));
      showToast('ok', 'Inquiry deleted.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleClearReviewed = async () => {
    try {
      const res = await clearReviewedInquiries(token);
      setDashboard((prev) => (prev ? { ...prev, inquiries: res.inquiries } : prev));
      showToast('ok', 'Reviewed inquiries cleared.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Clear failed.');
    }
  };

  const handleExportInquiriesCsv = () => {
    const rows = [
      ['Date', 'Status', 'Name', 'Phone', 'Email', 'Subject', 'Message'],
      ...inquiries.map((inq) => [
        new Date(inq.createdAt).toLocaleDateString(),
        inq.status,
        inq.name,
        inq.phone,
        inq.email,
        inq.subject,
        inq.message.replace(/\r?\n/g, ' '),
      ]),
    ];
    const csv = rows
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `psm-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Change Password Handler
  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (newPw !== confirmNewPw) {
      showToast('err', 'New passwords do not match.');
      return;
    }
    try {
      await changeAdminPassword(token, curPw, newPw);
      setCurPw('');
      setNewPw('');
      setConfirmNewPw('');
      showToast('ok', 'Admin password updated securely.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Unable to update password.');
    }
  };

  const roleBadgeLabel =
    ADMIN_ROLE_PRESETS[admin.role]?.label || (admin.isPrimary ? 'Super Admin' : 'Admin');

  return (
    <div id="admin-panel-section" className="w-full bg-surface min-h-[calc(100vh-80px)] pb-14">
      {/* Admin Header Banner */}
      <section className="bg-primary text-white border-b border-primary/20">
        <div className="max-w-[1260px] mx-auto px-4 md:px-8 py-8 sm:py-9 flex flex-col gap-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 text-[#86EFAC] min-w-0 max-w-full">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span className="font-label text-[10.5px] uppercase tracking-widest font-bold truncate">
                  {roleBadgeLabel} · {admin.email}
                </span>
              </div>
              <h1 className="font-display text-3xl sm:text-[40px] font-black uppercase leading-none mt-1.5">
                PSM Admin Panel
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onBackToSite}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 font-label text-xs font-semibold cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Public Site</span>
              </button>
              <button
                type="button"
                onClick={loadDashboard}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 font-label text-xs font-semibold cursor-pointer transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#B3261E] hover:bg-[#931c15] text-white font-label text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          {/* Admin Navigation Tabs */}
          <div
            role="tablist"
            aria-label="Admin Panel Modules"
            className="flex flex-nowrap lg:flex-wrap overflow-x-auto items-center gap-1.5 p-1.5 rounded-2xl bg-white/10 border border-white/15 w-full"
          >
            {visibleTabs.map((t) => {
              const Icon = t.icon;
              const isActive = activeTab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(t.key)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-label text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-white text-primary shadow-sm'
                      : 'text-white/85 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.label}</span>
                  {t.key === 'inquiries' && newInquiriesCount > 0 && (
                    <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-accent text-white text-[10px] font-bold">
                      {newInquiriesCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Workspace */}
      <section className="max-w-[1260px] mx-auto px-4 md:px-8 pt-8 flex flex-col gap-6">
        {feedback && (
          <div
            role="status"
            className={`rounded-2xl px-4 py-3 border font-body text-sm flex items-center justify-between gap-3 ${
              feedback.type === 'ok'
                ? 'bg-accent/10 border-accent/30 text-accent font-medium'
                : 'bg-[#B3261E]/10 border-[#B3261E]/30 text-[#B3261E] font-medium'
            }`}
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{feedback.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-xs font-label uppercase font-bold cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="flex flex-col gap-8">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              <div className="bg-surface-container border border-outline rounded-[20px] p-5">
                <span className="font-label text-[10.5px] uppercase tracking-wider text-on-surface-variant font-semibold block">
                  School Notices
                </span>
                <span className="font-display text-3xl font-black text-primary mt-1 block tabular-nums">
                  {notices.length}
                </span>
                <span className="font-body text-xs text-accent mt-1 block">
                  {notices.filter((n) => n.pinned).length} pinned to top
                </span>
              </div>

              <div className="bg-surface-container border border-outline rounded-[20px] p-5">
                <span className="font-label text-[10.5px] uppercase tracking-wider text-on-surface-variant font-semibold block">
                  Faculty Staff
                </span>
                <span className="font-display text-3xl font-black text-primary mt-1 block tabular-nums">
                  {facultyList.length}
                </span>
                <span className="font-body text-xs text-on-surface-variant mt-1 block">
                  {facultyList.filter((f) => f.isHod).length} HODs listed
                </span>
              </div>

              <div className="bg-surface-container border border-outline rounded-[20px] p-5">
                <span className="font-label text-[10.5px] uppercase tracking-wider text-on-surface-variant font-semibold block">
                  Job Vacancies
                </span>
                <span className="font-display text-3xl font-black text-primary mt-1 block tabular-nums">
                  {vacancies.filter((v) => v.active).length}
                </span>
                <span className="font-body text-xs text-on-surface-variant mt-1 block">
                  {vacancies.length} total posted
                </span>
              </div>

              <div className="bg-surface-container border border-outline rounded-[20px] p-5">
                <span className="font-label text-[10.5px] uppercase tracking-wider text-on-surface-variant font-semibold block">
                  Admissions Popup
                </span>
                <span className="font-display text-2xl sm:text-3xl font-black text-primary mt-1 block">
                  {admDraft.enabled ? 'Active' : 'Paused'}
                </span>
                <span className="font-body text-xs text-on-surface-variant mt-1 block truncate">
                  {admDraft.session}
                </span>
              </div>

              <div className="bg-surface-container border border-outline rounded-[20px] p-5 col-span-2 md:col-span-1">
                <span className="font-label text-[10.5px] uppercase tracking-wider text-on-surface-variant font-semibold block">
                  Campus Inquiries
                </span>
                <span className="font-display text-3xl font-black text-accent mt-1 block tabular-nums">
                  {inquiries.length}
                </span>
                <span className="font-body text-xs text-on-surface-variant mt-1 block">
                  {newInquiriesCount} pending review
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {hasPermission('faculty') && (
                <button
                  type="button"
                  onClick={() => setActiveTab('faculty')}
                  className="text-left bg-surface-container hover:border-primary border border-outline rounded-[22px] p-5 flex flex-col gap-2 transition-colors cursor-pointer"
                >
                  <Users className="w-5 h-5 text-accent" />
                  <h2 className="font-display text-base font-extrabold uppercase text-on-surface">
                    Manage Faculty Staff
                  </h2>
                  <p className="font-body text-xs text-on-surface-variant leading-relaxed">
                    Add teachers, assign HOD badges, and sync live to the Faculty directory &amp; search.
                  </p>
                </button>
              )}

              {hasPermission('access') && (
                <button
                  type="button"
                  onClick={() => setActiveTab('access')}
                  className="text-left bg-surface-container hover:border-primary border border-outline rounded-[22px] p-5 flex flex-col gap-2 transition-colors cursor-pointer"
                >
                  <UserCog className="w-5 h-5 text-[#1D4ED8]" />
                  <h2 className="font-display text-base font-extrabold uppercase text-on-surface">
                    Admin Access Control
                  </h2>
                  <p className="font-body text-xs text-on-surface-variant leading-relaxed">
                    Grant or restrict Admin Panel login access for coordinators and admissions staff.
                  </p>
                </button>
              )}

              {hasPermission('notices') && (
                <button
                  type="button"
                  onClick={() => setActiveTab('notices')}
                  className="text-left bg-surface-container hover:border-primary border border-outline rounded-[22px] p-5 flex flex-col gap-2 transition-colors cursor-pointer"
                >
                  <Bell className="w-5 h-5 text-primary" />
                  <h2 className="font-display text-base font-extrabold uppercase text-on-surface">
                    Publish Notice
                  </h2>
                  <p className="font-body text-xs text-on-surface-variant leading-relaxed">
                    Post circulars, exam schedules, and scholarship updates directly to Resources.
                  </p>
                </button>
              )}

              {hasPermission('settings') && (
                <button
                  type="button"
                  onClick={() => setActiveTab('settings')}
                  className="text-left bg-surface-container hover:border-primary border border-outline rounded-[22px] p-5 flex flex-col gap-2 transition-colors cursor-pointer"
                >
                  <Sliders className="w-5 h-5 text-accent" />
                  <h2 className="font-display text-base font-extrabold uppercase text-on-surface">
                    Banner &amp; Principal
                  </h2>
                  <p className="font-body text-xs text-on-surface-variant leading-relaxed">
                    Toggle urgent campus-wide header alerts or update Principal&apos;s Office details.
                  </p>
                </button>
              )}
            </div>

            {/* Recent Admin Activity Log */}
            <div className="bg-surface-container border border-outline rounded-[24px] p-6 flex flex-col gap-3">
              <div className="flex items-center justify-between border-b border-outline pb-3">
                <h2 className="font-display text-lg font-black uppercase text-on-surface flex items-center gap-2">
                  <Activity className="w-4 h-4 text-accent" />
                  <span>Recent Admin Activity</span>
                </h2>
                <span className="font-label text-[11px] font-semibold text-on-surface-variant">
                  {activityLog.length} logged actions
                </span>
              </div>

              {activityLog.length === 0 ? (
                <p className="font-body text-xs text-on-surface-variant py-3">
                  Recent updates made across Notices, Faculty, Admissions, and Access Control will
                  appear here.
                </p>
              ) : (
                <div className="flex flex-col divide-y divide-outline/70 max-h-64 overflow-y-auto">
                  {activityLog.slice(0, 12).map((entry) => (
                    <div
                      key={entry.id}
                      className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
                    >
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <span className="font-label font-bold text-primary">{entry.action}</span>
                        <span className="font-body text-on-surface-variant truncate">
                          · {entry.detail}
                        </span>
                      </div>
                      <span className="font-label text-[11px] text-on-surface-variant shrink-0">
                        {entry.actorEmail} · {new Date(entry.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: NOTICES MANAGER */}
        {activeTab === 'notices' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveNotice}
              className="lg:col-span-5 bg-surface-container border border-outline rounded-[24px] p-6 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between border-b border-outline pb-3">
                <h2 className="font-display text-xl font-black uppercase text-on-surface">
                  {editNoticeIdx >= 0 ? 'Edit Notice' : 'Post New Notice'}
                </h2>
                {editNoticeIdx >= 0 && (
                  <button
                    type="button"
                    onClick={clearNoticeForm}
                    className="font-label text-xs text-primary font-semibold cursor-pointer"
                  >
                    + Create New
                  </button>
                )}
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Notice Title
                </span>
                <input
                  type="text"
                  required
                  value={noticeTitle}
                  onChange={(e) => setNoticeTitle(e.target.value)}
                  placeholder="e.g., Summer Vacation Schedule 2026"
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                    Category Tag
                  </span>
                  <select
                    value={noticeTag}
                    onChange={(e) => setNoticeTag(e.target.value as SchoolNotice['tag'])}
                    className="px-3 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                  >
                    <option value="Admissions">Admissions</option>
                    <option value="Academic">Academic</option>
                    <option value="Scholarships">Scholarships</option>
                    <option value="Events">Events</option>
                    <option value="Digital Campus">Digital Campus</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                    Status Badge
                  </span>
                  <select
                    value={noticeStatus}
                    onChange={(e) =>
                      setNoticeStatus(e.target.value as NonNullable<SchoolNotice['status']>)
                    }
                    className="px-3 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                  >
                    <option value="Active">Active</option>
                    <option value="Released">Released</option>
                    <option value="Event">Event</option>
                    <option value="Postponed">Postponed</option>
                    <option value="Closed">Closed</option>
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Display Date
                </span>
                <input
                  type="text"
                  value={noticeDate}
                  onChange={(e) => setNoticeDate(e.target.value)}
                  placeholder="e.g., 15 April 2026"
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Circular Details
                </span>
                <textarea
                  rows={4}
                  required
                  value={noticeSummary}
                  onChange={(e) => setNoticeSummary(e.target.value)}
                  placeholder="Enter full notice instructions for students and parents..."
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>

              <label className="inline-flex items-center gap-2 font-body text-sm text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={noticePinned}
                  onChange={(e) => setNoticePinned(e.target.checked)}
                  className="rounded border-outline text-primary"
                />
                <span>Pin notice to spotlight</span>
              </label>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-white py-2.5 px-5 font-label text-xs uppercase tracking-wider font-bold hover:bg-[#163B6B] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{editNoticeIdx >= 0 ? 'Update Notice' : 'Publish Notice'}</span>
              </button>
            </form>

            <div className="lg:col-span-7 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-extrabold uppercase text-on-surface">
                  Published Notices ({notices.length})
                </h3>
                <button
                  type="button"
                  onClick={handleResetNotices}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-outline bg-surface-container text-xs font-label font-semibold text-on-surface-variant hover:text-primary cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore Defaults</span>
                </button>
              </div>

              {notices.map((n, idx) => (
                <div
                  key={`${n.id}-${idx}`}
                  className="bg-surface-container border border-outline rounded-[20px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-label font-bold uppercase">
                      <span className="text-accent">{n.tag}</span>
                      <span className="text-on-surface-variant">· {n.date}</span>
                      {n.status && <span className="text-primary">· {n.status}</span>}
                      {n.pinned && <span className="text-[#1D4ED8]">· Pinned</span>}
                    </div>
                    <h4 className="font-display text-base font-extrabold text-on-surface">
                      {n.title}
                    </h4>
                    <p className="font-body text-xs text-on-surface-variant line-clamp-2">
                      {n.summary}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleNoticePin(idx)}
                      aria-label={`Toggle pin for ${n.title}`}
                      className={`p-2 rounded-full border cursor-pointer ${
                        n.pinned
                          ? 'bg-primary text-white border-primary'
                          : 'bg-surface border-outline text-on-surface-variant hover:text-primary'
                      }`}
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditNoticeIdx(idx);
                        setNoticeTitle(n.title);
                        setNoticeTag(n.tag);
                        setNoticeStatus(n.status ?? 'Active');
                        setNoticeDate(n.date);
                        setNoticeSummary(n.summary);
                        setNoticePinned(Boolean(n.pinned));
                      }}
                      className="px-3 py-1.5 rounded-full border border-outline bg-surface text-xs font-label font-semibold text-on-surface hover:border-primary cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteNotice(idx)}
                      aria-label={`Delete ${n.title}`}
                      className="p-2 rounded-full border border-outline bg-surface text-[#B3261E] hover:bg-[#B3261E]/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: ADMISSIONS CONTROL */}
        {activeTab === 'admissions' && (
          <form
            onSubmit={handleSaveAdmissions}
            className="bg-surface-container border border-outline rounded-[24px] p-6 sm:p-8 flex flex-col gap-5 max-w-4xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline pb-4">
              <div>
                <h2 className="font-display text-2xl font-black uppercase text-on-surface">
                  Admissions Announcement Settings
                </h2>
                <p className="font-body text-xs text-on-surface-variant mt-0.5">
                  Changes sync directly with the &ldquo;Apply Now&rdquo; popup modal site-wide.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetAdmissions}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-outline bg-surface text-xs font-label font-semibold text-on-surface-variant hover:text-primary cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore Defaults</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Heading
                </span>
                <input
                  type="text"
                  value={admDraft.heading}
                  onChange={(e) => setAdmDraft({ ...admDraft, heading: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Academic Session
                </span>
                <input
                  type="text"
                  value={admDraft.session}
                  onChange={(e) => setAdmDraft({ ...admDraft, session: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Announcement Summary
                </span>
                <input
                  type="text"
                  value={admDraft.description}
                  onChange={(e) => setAdmDraft({ ...admDraft, description: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Classes Covered
                </span>
                <input
                  type="text"
                  value={admDraft.classes}
                  onChange={(e) => setAdmDraft({ ...admDraft, classes: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Admissions Contact
                </span>
                <input
                  type="text"
                  value={admDraft.contact}
                  onChange={(e) => setAdmDraft({ ...admDraft, contact: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Higher Secondary Streams (comma-separated)
                </span>
                <input
                  type="text"
                  value={admDraft.streams}
                  onChange={(e) => setAdmDraft({ ...admDraft, streams: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Last Date to Apply
                </span>
                <input
                  type="text"
                  value={admDraft.dateApply}
                  onChange={(e) => setAdmDraft({ ...admDraft, dateApply: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Entry Test Date
                </span>
                <input
                  type="text"
                  value={admDraft.dateTest}
                  onChange={(e) => setAdmDraft({ ...admDraft, dateTest: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Interview Window
                </span>
                <input
                  type="text"
                  value={admDraft.dateInterview}
                  onChange={(e) => setAdmDraft({ ...admDraft, dateInterview: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Classes Begin
                </span>
                <input
                  type="text"
                  value={admDraft.dateClasses}
                  onChange={(e) => setAdmDraft({ ...admDraft, dateClasses: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2">
              <label className="inline-flex items-center gap-2 font-body text-sm text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={admDraft.enabled}
                  onChange={(e) => setAdmDraft({ ...admDraft, enabled: e.target.checked })}
                  className="rounded border-outline text-primary"
                />
                <span>Announcement Enabled</span>
              </label>
              <label className="inline-flex items-center gap-2 font-body text-sm text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={admDraft.verified}
                  onChange={(e) => setAdmDraft({ ...admDraft, verified: e.target.checked })}
                  className="rounded border-outline text-primary"
                />
                <span>Show Verified Official Schedule Badge</span>
              </label>
            </div>

            <button
              type="submit"
              className="self-start inline-flex items-center gap-2 rounded-full bg-primary text-white py-2.5 px-6 font-label text-xs uppercase tracking-wider font-bold hover:bg-[#163B6B] cursor-pointer"
            >
              Save &amp; Publish Admissions
            </button>
          </form>
        )}

        {/* TAB 4: EVENTS CALENDAR */}
        {activeTab === 'events' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveEvent}
              className="lg:col-span-5 bg-surface-container border border-outline rounded-[24px] p-6 flex flex-col gap-4"
            >
              <h2 className="font-display text-xl font-black uppercase text-on-surface border-b border-outline pb-3">
                {editEventIdx >= 0 ? 'Edit Calendar Event' : 'Add Campus Event'}
              </h2>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Event Title
                </span>
                <input
                  type="text"
                  required
                  value={evTitle}
                  onChange={(e) => setEvTitle(e.target.value)}
                  placeholder="e.g., Annual Science Fair"
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                    Category
                  </span>
                  <input
                    type="text"
                    value={evMeta}
                    onChange={(e) => setEvMeta(e.target.value)}
                    placeholder="Academic / Sports"
                    className="px-3 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                    Date (YYYY-MM-DD)
                  </span>
                  <input
                    type="text"
                    value={evDate}
                    onChange={(e) => setEvDate(e.target.value)}
                    placeholder="2026-04-15"
                    className="px-3 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Description
                </span>
                <textarea
                  rows={3}
                  required
                  value={evDesc}
                  onChange={(e) => setEvDesc(e.target.value)}
                  placeholder="Event venue, timing, and participant details"
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>
              <label className="inline-flex items-center gap-2 font-body text-sm text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={evPublished}
                  onChange={(e) => setEvPublished(e.target.checked)}
                />
                <span>Published on Student Life Calendar</span>
              </label>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-white py-2.5 px-5 font-label text-xs uppercase tracking-wider font-bold hover:bg-[#163B6B] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{editEventIdx >= 0 ? 'Update Event' : 'Add Event'}</span>
              </button>
            </form>

            <div className="lg:col-span-7 flex flex-col gap-3">
              <h3 className="font-display text-lg font-extrabold uppercase text-on-surface">
                Events List ({events.length})
              </h3>
              {events.map((ev, idx) => (
                <div
                  key={`${ev.title}-${idx}`}
                  className="bg-surface-container border border-outline rounded-[18px] p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="font-label text-[10.5px] uppercase tracking-wider text-accent font-bold">
                      {ev.meta} · {ev.date} · {ev.status}
                    </span>
                    <h4 className="font-display text-base font-extrabold text-on-surface">
                      {ev.title}
                    </h4>
                    <p className="font-body text-xs text-on-surface-variant truncate">{ev.desc}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditEventIdx(idx);
                        setEvTitle(ev.title);
                        setEvMeta(ev.meta);
                        setEvDate(ev.date);
                        setEvDesc(ev.desc);
                        setEvPublished(ev.status === 'published');
                      }}
                      className="px-3 py-1.5 rounded-full border border-outline bg-surface text-xs font-label font-semibold cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteEvent(idx)}
                      aria-label={`Delete ${ev.title}`}
                      className="p-2 rounded-full border border-outline bg-surface text-[#B3261E] hover:bg-[#B3261E]/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: HIGH ACHIEVERS REGISTRY */}
        {activeTab === 'achievers' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleAddAchiever}
              className="lg:col-span-5 bg-surface-container border border-outline rounded-[24px] p-6 flex flex-col gap-4"
            >
              <h2 className="font-display text-xl font-black uppercase text-on-surface border-b border-outline pb-3">
                Add High Achiever Record
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                    Board
                  </span>
                  <select
                    value={achBoard}
                    onChange={(e) => setAchBoard(e.target.value as 'AKU-EB' | 'BISE')}
                    className="px-3 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                  >
                    <option value="BISE">BISE Mirpurkhas</option>
                    <option value="AKU-EB">AKU-EB Karachi</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                    Year
                  </span>
                  <input
                    type="text"
                    required
                    value={achYear}
                    onChange={(e) => setAchYear(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Student Name
                </span>
                <input
                  type="text"
                  required
                  value={achName}
                  onChange={(e) => setAchName(e.target.value)}
                  placeholder="Student full name"
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Father&apos;s Name
                </span>
                <input
                  type="text"
                  required
                  value={achFather}
                  onChange={(e) => setAchFather(e.target.value)}
                  placeholder="Father full name"
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                    Level
                  </span>
                  <input
                    type="text"
                    required
                    value={achLevel}
                    onChange={(e) => setAchLevel(e.target.value)}
                    placeholder="SSC / HSC"
                    className="px-3 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                    Grade
                  </span>
                  <input
                    type="text"
                    required
                    value={achGrade}
                    onChange={(e) => setAchGrade(e.target.value)}
                    placeholder="A-1 / A"
                    className="px-3 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Board Distinction (optional)
                </span>
                <input
                  type="text"
                  value={achPos}
                  onChange={(e) => setAchPos(e.target.value)}
                  placeholder="e.g., 1st Position BISE"
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-white py-2.5 px-5 font-label text-xs uppercase tracking-wider font-bold hover:bg-[#163B6B] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add to High Achievers</span>
              </button>
            </form>

            <div className="lg:col-span-7 flex flex-col gap-3">
              <h3 className="font-display text-lg font-extrabold uppercase text-on-surface">
                Added High Achievers ({customAchievers.length})
              </h3>
              {customAchievers.length === 0 ? (
                <div className="bg-surface-container border border-outline rounded-[20px] p-8 text-center font-body text-sm text-on-surface-variant">
                  No custom board achievers added yet. Official archive entries are already live on
                  Heritage &amp; Honors.
                </div>
              ) : (
                customAchievers.map((rec, idx) => (
                  <div
                    key={`${rec.name}-${idx}`}
                    className="bg-surface-container border border-outline rounded-[18px] p-4 flex items-center justify-between gap-3"
                  >
                    <div>
                      <span className="font-label text-[10.5px] uppercase text-accent font-bold">
                        {rec.board} · {rec.year} · {rec.level} · Grade {rec.grade}
                      </span>
                      <h4 className="font-display text-base font-extrabold text-on-surface">
                        {rec.name}
                      </h4>
                      <p className="font-body text-xs text-on-surface-variant">
                        S/O {rec.fatherName}
                        {rec.position ? ` · ${rec.position}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAchiever(idx)}
                      aria-label={`Remove ${rec.name}`}
                      className="p-2 rounded-full border border-outline bg-surface text-[#B3261E] hover:bg-[#B3261E]/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 6: DEPARTMENTS */}
        {activeTab === 'departments' && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-black uppercase text-on-surface">
                  Academic Departments Directory
                </h2>
                <p className="font-body text-xs text-on-surface-variant">
                  Update department scopes or visibility live across Academics, Departments, and Search.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSaveDepartments}
                className="inline-flex items-center gap-2 rounded-full bg-primary text-white py-2.5 px-6 font-label text-xs uppercase tracking-wider font-bold hover:bg-[#163B6B] cursor-pointer"
              >
                Save Department Changes
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {baseDepartments.map((dept) => {
                const ov = deptOverrides[dept.slug] ?? {};
                const currentScope = ov.scope ?? dept.scope;
                const currentDesc = ov.desc ?? dept.desc;
                const currentPublished = ov.published ?? dept.published;
                return (
                  <div
                    key={dept.slug}
                    className="bg-surface-container border border-outline rounded-[20px] p-5 flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-base font-extrabold uppercase text-on-surface">
                        {dept.name}
                      </h3>
                      <label className="inline-flex items-center gap-1.5 text-xs font-body cursor-pointer">
                        <input
                          type="checkbox"
                          checked={currentPublished}
                          onChange={(e) =>
                            setDeptOverrides((prev) => ({
                              ...prev,
                              [dept.slug]: { ...prev[dept.slug], published: e.target.checked },
                            }))
                          }
                        />
                        <span>Visible</span>
                      </label>
                    </div>

                    <label className="flex flex-col gap-1">
                      <span className="font-label text-[10.5px] uppercase text-on-surface-variant font-semibold">
                        Teaching Scope &amp; Wings
                      </span>
                      <input
                        type="text"
                        value={currentScope}
                        onChange={(e) =>
                          setDeptOverrides((prev) => ({
                            ...prev,
                            [dept.slug]: { ...prev[dept.slug], scope: e.target.value },
                          }))
                        }
                        className="px-3 py-1.5 rounded-xl border border-outline bg-surface font-body text-xs text-on-surface focus:outline-none focus:border-primary"
                      />
                    </label>

                    <label className="flex flex-col gap-1">
                      <span className="font-label text-[10.5px] uppercase text-on-surface-variant font-semibold">
                        Overview
                      </span>
                      <textarea
                        rows={2}
                        value={currentDesc}
                        onChange={(e) =>
                          setDeptOverrides((prev) => ({
                            ...prev,
                            [dept.slug]: { ...prev[dept.slug], desc: e.target.value },
                          }))
                        }
                        className="px-3 py-1.5 rounded-xl border border-outline bg-surface font-body text-xs text-on-surface focus:outline-none focus:border-primary resize-none"
                      />
                    </label>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 7: FACULTY MANAGER */}
        {activeTab === 'faculty' && (
          <AdminFacultyManager
            faculty={facultyList}
            departments={baseDepartments}
            onSaveFaculty={handleSaveFaculty}
            onResetFaculty={handleResetFaculty}
          />
        )}

        {/* TAB 8: VACANCIES MANAGER */}
        {activeTab === 'vacancies' && (
          <AdminVacanciesManager
            vacancies={vacancies}
            onSaveVacancies={handleSaveVacancies}
            onResetVacancies={handleResetVacancies}
          />
        )}

        {/* TAB 9: INQUIRIES INBOX */}
        {activeTab === 'inquiries' && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-black uppercase text-on-surface">
                  Campus, Career &amp; Admissions Inquiries ({inquiries.length})
                </h2>
                <p className="font-body text-xs text-on-surface-variant">
                  Submissions from Contact Office, Career Portal, and Vendor Inquiries arrive here.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {(['all', 'new', 'reviewed'] as const).map((statusKey) => (
                  <button
                    key={statusKey}
                    type="button"
                    onClick={() => setInquiryFilter(statusKey)}
                    className={`px-3 py-1.5 rounded-full font-label text-xs font-semibold capitalize cursor-pointer border ${
                      inquiryFilter === statusKey
                        ? 'bg-primary text-white border-primary'
                        : 'bg-surface-container text-on-surface-variant border-outline'
                    }`}
                  >
                    {statusKey}
                  </button>
                ))}
                {inquiries.length > 0 && (
                  <button
                    type="button"
                    onClick={handleExportInquiriesCsv}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-outline bg-surface-container text-xs font-label font-semibold text-primary hover:border-primary cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export CSV</span>
                  </button>
                )}
                {inquiries.some((i) => i.status === 'reviewed') && (
                  <button
                    type="button"
                    onClick={handleClearReviewed}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-outline bg-surface-container text-xs font-label font-semibold text-[#B3261E] hover:bg-[#B3261E]/10 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear Reviewed</span>
                  </button>
                )}
              </div>
            </div>

            {filteredInquiries.length === 0 ? (
              <div className="bg-surface-container border border-outline rounded-[22px] p-10 text-center font-body text-sm text-on-surface-variant">
                No inquiries match this view. Submissions from the Contact &amp; Careers portals appear
                here.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {filteredInquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className="bg-surface-container border border-outline rounded-[20px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0 flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-label font-bold uppercase">
                        <span
                          className={
                            inq.status === 'new' ? 'text-accent' : 'text-on-surface-variant'
                          }
                        >
                          {inq.status === 'new' ? 'New Inquiry' : 'Reviewed'}
                        </span>
                        <span className="text-primary">· {inq.subject}</span>
                        <span className="text-on-surface-variant">
                          · {new Date(inq.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="font-display text-base font-extrabold text-on-surface">
                        {inq.name}
                      </h3>
                      <p className="font-body text-xs text-primary font-medium">
                        {[inq.phone, inq.email].filter(Boolean).join(' · ')}
                      </p>
                      <p className="font-body text-xs text-on-surface-variant leading-relaxed mt-1">
                        {inq.message}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleInquiry(inq)}
                        className="px-3.5 py-1.5 rounded-full border border-outline bg-surface text-xs font-label font-semibold hover:border-primary cursor-pointer"
                      >
                        {inq.status === 'new' ? 'Mark Reviewed' : 'Reopen'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteInquiry(inq.id)}
                        aria-label={`Delete inquiry from ${inq.name}`}
                        className="p-2 rounded-full border border-outline bg-surface text-[#B3261E] hover:bg-[#B3261E]/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 10: SITE CONTROLS */}
        {activeTab === 'settings' && (
          <AdminSiteControlsPanel
            siteControls={siteControls}
            onSaveSiteControls={handleSaveSiteControls}
            onResetSiteControls={handleResetSiteControls}
          />
        )}

        {/* TAB 11: ADMIN ACCESS CONTROL */}
        {activeTab === 'access' && hasPermission('access') && (
          <AdminAccessManager
            primaryEmail={admin.email}
            users={managedUsers}
            onCreateUser={handleCreateAdminUser}
            onUpdateUser={handleUpdateAdminUser}
            onDeleteUser={handleDeleteAdminUser}
          />
        )}

        {/* TAB 12: SECURITY & PASSWORD */}
        {activeTab === 'security' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="bg-surface-container border border-outline rounded-[24px] p-6 flex flex-col gap-3">
              <span className="font-label text-[10.5px] uppercase tracking-wider text-accent font-bold">
                Active Session · {roleBadgeLabel}
              </span>
              <h2 className="font-display text-xl font-black uppercase text-on-surface">
                {admin.email}
              </h2>
              <p className="font-body text-xs text-on-surface-variant leading-relaxed">
                Signed-in session tokens are held exclusively in browser memory and verified against
                live permissions on every admin request.
              </p>
              <button
                type="button"
                onClick={onSignOut}
                className="self-start mt-2 inline-flex items-center gap-2 rounded-full bg-[#B3261E] text-white px-5 py-2.5 font-label text-xs uppercase tracking-wider font-bold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out Now</span>
              </button>
            </div>

            <form
              onSubmit={handleChangePassword}
              className="bg-surface-container border border-outline rounded-[24px] p-6 flex flex-col gap-4"
            >
              <h2 className="font-display text-xl font-black uppercase text-on-surface">
                Update Your Password
              </h2>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Current Password
                </span>
                <input
                  type="password"
                  required
                  value={curPw}
                  onChange={(e) => setCurPw(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  New Password
                </span>
                <input
                  type="password"
                  required
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Confirm New Password
                </span>
                <input
                  type="password"
                  required
                  value={confirmNewPw}
                  onChange={(e) => setConfirmNewPw(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>
              <button
                type="submit"
                className="self-start rounded-full bg-primary text-white px-5 py-2.5 font-label text-xs uppercase tracking-wider font-bold hover:bg-[#163B6B] cursor-pointer"
              >
                Update Password
              </button>
            </form>
          </div>
        )}
      </section>
    </div>
  );
}
