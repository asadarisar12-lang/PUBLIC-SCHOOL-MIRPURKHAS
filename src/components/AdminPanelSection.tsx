import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Bell,
  Briefcase,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  EyeOff,
  FileText,
  Images,
  Inbox,
  KeyRound,
  Landmark,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Pin,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Sliders,
  Trash2,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import {
  AdmissionsConfig,
  DEFAULT_ADMISSIONS_CONFIG,
  DEFAULT_DOWNLOAD_DOCS,
  DEFAULT_SL_CMS,
  Department,
  FacultyMember,
  PSM_FACULTY_DIRECTORY,
  PSM_NOTICES,
  SchoolNotice,
  SlCmsRecord,
} from '../data/psmData';
import {
  AdminDashboardBundle,
  AdminManagedUser,
  AdminSessionUser,
  DepartmentOverride,
  InquiryRecord,
  changeAdminPassword,
  clearReviewedInquiries,
  createAdminUser,
  deleteAdminDocument,
  deleteAdminMedia,
  deleteAdminUser,
  deleteInquiry,
  deleteNewsletterSubscriber,
  fetchAdminDashboard,
  resetAdminAdmissions,
  resetAdminDownloads,
  resetAdminFaculty,
  resetAdminHeritage,
  resetAdminNotices,
  resetAdminSectionsOverride,
  resetAdminSiteControls,
  resetAdminVacancies,
  saveAdminAdmissions,
  saveAdminDepartmentOverrides,
  saveAdminDownloads,
  saveAdminEvents,
  saveAdminFaculty,
  saveAdminHeritage,
  saveAdminNotices,
  saveAdminSectionsOverride,
  saveAdminSiteControls,
  saveAdminVacancies,
  updateAdminUser,
  updateInquiryStatus,
  uploadAdminDocument,
  uploadAdminMedia,
} from '../utils/adminApi';
import {
  ADMIN_ROLE_PRESETS,
  type AdminPermission,
  type AdminRole,
  type HeritageOverrideConfig,
  type ManagedDownloadDoc,
  type NewsletterSubscriber,
  type SectionsOverrideConfig,
  type SiteControlsConfig,
  type UploadedDocumentRecord,
  type UploadedMediaRecord,
  type VacancyRecord,
} from '../utils/adminAuthHelpers';
import { AdminAccessManager } from './AdminAccessManager';
import { AdminConfirmDelete } from './AdminConfirmButton';
import { AdminFacultyManager } from './AdminFacultyManager';
import { AdminHeritageEditor } from './AdminHeritageEditor';
import { AdminOverview } from './AdminOverview';
import { AdminResourcesNewsletterPanel } from './AdminResourcesNewsletterPanel';
import { AdminSectionsEditor } from './AdminSectionsEditor';
import { AdminSidebar, type AdminNavItem, type AdminTabKey } from './AdminSidebar';
import { AdminSiteControlsPanel } from './AdminSiteControlsPanel';
import { AdminVacanciesManager } from './AdminVacanciesManager';
import { evaluatePasswordChecks } from '../utils/adminListHelpers';

type AdminTab = AdminTabKey;

interface AdminPanelSectionProps {
  token: string | null;
  admin: AdminSessionUser | null;
  baseDepartments: Department[];
  onOpenLogin: () => void;
  onBackToSite: () => void;
  onSignOut: () => void;
  onCmsSynced: () => void;
}

const ADMIN_TABS: AdminNavItem[] = [
  {
    key: 'overview',
    label: 'Overview',
    description: 'Executive summary of school updates, modules, and recent submissions',
    group: 'workspace',
    icon: LayoutDashboard,
  },
  {
    key: 'sections',
    label: 'Sections & Media',
    description: 'Edit Principal bio, Hero, About, Stats, Facilities, Gallery & uploads',
    group: 'content',
    icon: Images,
    permission: 'sections',
  },
  {
    key: 'heritage',
    label: 'Heritage & Records',
    description: "Edit Chairman's Message, Former Principals, Donors, and SMT chart",
    group: 'content',
    icon: Landmark,
    permission: 'sections',
  },
  {
    key: 'notices',
    label: 'Notices',
    description: 'Publish, pin, search, and update school circulars & alerts',
    group: 'content',
    icon: Bell,
    permission: 'notices',
  },
  {
    key: 'resources',
    label: 'Downloads & Subscribers',
    description: 'Manage PDF guides and footer newsletter subscriber lists',
    group: 'content',
    icon: FileText,
    permission: 'resources',
  },
  {
    key: 'admissions',
    label: 'Admissions',
    description: 'Control the Apply Now announcement schedule and streams',
    group: 'content',
    icon: ClipboardList,
    permission: 'admissions',
  },
  {
    key: 'events',
    label: 'Events Calendar',
    description: 'Add, edit, and publish Student Life calendar events',
    group: 'content',
    icon: CalendarDays,
    permission: 'events',
  },
  {
    key: 'faculty',
    label: 'Faculty',
    description: 'Add teachers, edit profiles, and assign HOD designations',
    group: 'directory',
    icon: Users,
    permission: 'faculty',
  },
  {
    key: 'departments',
    label: 'Departments',
    description: 'Update department scopes, overviews, and visibility',
    group: 'directory',
    icon: Building2,
    permission: 'departments',
  },
  {
    key: 'vacancies',
    label: 'Vacancies',
    description: 'Publish faculty & staff career openings on the site',
    group: 'directory',
    icon: Briefcase,
    permission: 'vacancies',
  },
  {
    key: 'inquiries',
    label: 'Inquiries',
    description: 'Review contact office, career, and vendor messages',
    group: 'system',
    icon: Inbox,
    permission: 'inquiries',
  },
  {
    key: 'settings',
    label: 'Site Controls',
    description: 'Toggle top campus banner and Principal spotlight settings',
    group: 'system',
    icon: Sliders,
    permission: 'settings',
  },
  {
    key: 'access',
    label: 'Access Control',
    description: 'Create staff accounts and assign granular module permissions',
    group: 'system',
    icon: UserCog,
    permission: 'access',
  },
  {
    key: 'security',
    label: 'Security',
    description: 'Inspect your active session and update your admin password',
    group: 'system',
    icon: KeyRound,
  },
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

  // Sections, Media, Heritage, Downloads & Subscribers state
  const [sectionsOverride, setSectionsOverride] = useState<SectionsOverrideConfig | null>(null);
  const [heritageOverride, setHeritageOverride] = useState<HeritageOverrideConfig | null>(null);
  const [uploadedMedia, setUploadedMedia] = useState<UploadedMediaRecord[]>([]);
  const [uploadedDocuments, setUploadedDocuments] = useState<UploadedDocumentRecord[]>([]);
  const [downloadsList, setDownloadsList] = useState<ManagedDownloadDoc[]>(DEFAULT_DOWNLOAD_DOCS);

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
  const [showPasswords, setShowPasswords] = useState(false);

  // Workspace navigation & list search/filter state
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [noticeSearch, setNoticeSearch] = useState('');
  const [noticeFilterTag, setNoticeFilterTag] = useState<'All' | SchoolNotice['tag']>('All');
  const [noticeFilterStatus, setNoticeFilterStatus] = useState<'All' | 'Pinned' | NonNullable<SchoolNotice['status']>>('All');
  const [inquirySearch, setInquirySearch] = useState('');
  const [eventSearch, setEventSearch] = useState('');
  const [deptSearch, setDeptSearch] = useState('');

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
      setSectionsOverride(data.sectionsOverride ?? null);
      setHeritageOverride(data.heritageOverride ?? null);
      setUploadedMedia(data.uploadedMedia ?? []);
      setUploadedDocuments(data.uploadedDocuments ?? []);
      setDownloadsList(
        data.downloadsOverride && data.downloadsOverride.length > 0
          ? data.downloadsOverride
          : DEFAULT_DOWNLOAD_DOCS
      );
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
  const reviewedInquiriesCount = useMemo(
    () => inquiries.filter((i) => i.status === 'reviewed').length,
    [inquiries]
  );
  const filteredInquiries = useMemo(() => {
    const q = inquirySearch.trim().toLowerCase();
    return inquiries.filter((i) => {
      if (inquiryFilter !== 'all' && i.status !== inquiryFilter) return false;
      if (!q) return true;
      return (
        i.name.toLowerCase().includes(q) ||
        i.email.toLowerCase().includes(q) ||
        i.phone.toLowerCase().includes(q) ||
        i.subject.toLowerCase().includes(q) ||
        i.message.toLowerCase().includes(q)
      );
    });
  }, [inquiries, inquiryFilter, inquirySearch]);
  const newsletterSubscribers: NewsletterSubscriber[] = useMemo(
    () => dashboard?.newsletterSubscribers ?? [],
    [dashboard]
  );
  const managedUsers: AdminManagedUser[] = useMemo(
    () => dashboard?.adminUsers ?? [],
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

  // Sections, Media, Downloads & Newsletter Handlers
  const handleUploadMediaFile = async (file: File, label: string): Promise<string | null> => {
    const dataBase64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => reject(new Error('Could not read selected file.'));
      reader.readAsDataURL(file);
    });
    const res = await uploadAdminMedia(token, {
      fileName: file.name,
      mimeType: file.type,
      dataBase64,
      label,
    });
    setUploadedMedia(res.uploadedMedia);
    showToast('ok', `Photo uploaded to campus media gallery.`);
    return res.item.url;
  };

  const handleDeleteUploadedMedia = async (filename: string) => {
    try {
      const res = await deleteAdminMedia(token, filename);
      setUploadedMedia(res.uploadedMedia);
      showToast('ok', 'Uploaded image deleted.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to delete media file.');
    }
  };

  const handleSaveSections = async (next: SectionsOverrideConfig) => {
    try {
      const res = await saveAdminSectionsOverride(token, next);
      setSectionsOverride(res.sectionsOverride);
      onCmsSynced();
      loadDashboard();
      showToast('ok', 'Website section photos, bio & titles published live.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to update section.');
    }
  };

  const handleResetAllSections = async () => {
    try {
      await resetAdminSectionsOverride(token);
      setSectionsOverride(null);
      onCmsSynced();
      loadDashboard();
      showToast('ok', 'All section pictures & bios restored to defaults.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to reset sections.');
    }
  };

  const handleSaveDownloads = async (next: ManagedDownloadDoc[]) => {
    try {
      const res = await saveAdminDownloads(token, next);
      setDownloadsList(res.downloads);
      onCmsSynced();
      loadDashboard();
      showToast('ok', 'Downloads center updated live.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to save downloads.');
    }
  };

  const handleResetDownloads = async () => {
    try {
      await resetAdminDownloads(token);
      setDownloadsList(DEFAULT_DOWNLOAD_DOCS);
      onCmsSynced();
      showToast('ok', 'Default download documents restored.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to restore defaults.');
    }
  };

  const handleUploadDocumentFile = async (
    file: File,
    label: string
  ): Promise<UploadedDocumentRecord | null> => {
    const dataBase64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => reject(new Error('Could not read selected PDF file.'));
      reader.readAsDataURL(file);
    });
    const res = await uploadAdminDocument(token, {
      fileName: file.name,
      mimeType: file.type || 'application/pdf',
      dataBase64,
      label,
    });
    setUploadedDocuments(res.uploadedDocuments);
    showToast('ok', `Uploaded PDF "${res.item.label}" successfully.`);
    return res.item;
  };

  const handleDeleteUploadedDocument = async (filename: string) => {
    try {
      const res = await deleteAdminDocument(token, filename);
      setUploadedDocuments(res.uploadedDocuments);
      showToast('ok', 'Uploaded PDF deleted from server.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to delete PDF file.');
    }
  };

  const handleSaveHeritage = async (next: HeritageOverrideConfig) => {
    try {
      const res = await saveAdminHeritage(token, next);
      setHeritageOverride(res.heritageOverride);
      onCmsSynced();
      loadDashboard();
      showToast('ok', 'Heritage & Records published live.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to save heritage records.');
    }
  };

  const handleResetHeritage = async () => {
    try {
      await resetAdminHeritage(token);
      setHeritageOverride(null);
      onCmsSynced();
      loadDashboard();
      showToast('ok', 'Heritage & Records restored to defaults.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to reset heritage records.');
    }
  };

  const handleDeleteSubscriber = async (id: string) => {
    try {
      const res = await deleteNewsletterSubscriber(token, id);
      setDashboard((prev) =>
        prev ? { ...prev, newsletterSubscribers: res.newsletterSubscribers } : prev
      );
      showToast('ok', 'Subscriber removed.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to remove subscriber.');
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

  const activeNavItem = visibleTabs.find((t) => t.key === activeTab) ?? visibleTabs[0];

  const sidebarCounts: Partial<Record<AdminTabKey, { value: number; highlight?: boolean }>> = {
    notices: { value: notices.length },
    resources: { value: downloadsList.length },
    faculty: { value: facultyList.length },
    vacancies: { value: vacancies.filter((v) => v.active).length },
    inquiries: {
      value: newInquiriesCount > 0 ? newInquiriesCount : inquiries.length,
      highlight: newInquiriesCount > 0,
    },
  };

  const indexedNotices = notices
    .map((notice, idx) => ({ notice, idx }))
    .filter(({ notice }) => {
      if (noticeFilterTag !== 'All' && notice.tag !== noticeFilterTag) return false;
      if (noticeFilterStatus === 'Pinned' && !notice.pinned) return false;
      if (
        noticeFilterStatus !== 'All' &&
        noticeFilterStatus !== 'Pinned' &&
        notice.status !== noticeFilterStatus
      ) {
        return false;
      }
      const q = noticeSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        notice.title.toLowerCase().includes(q) ||
        notice.summary.toLowerCase().includes(q) ||
        notice.date.toLowerCase().includes(q)
      );
    });

  const passwordChecks = evaluatePasswordChecks(newPw, confirmNewPw);

  const indexedEvents = events
    .map((ev, idx) => ({ ev, idx }))
    .filter(({ ev }) => {
      const q = eventSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.meta.toLowerCase().includes(q) ||
        ev.date.toLowerCase().includes(q) ||
        ev.desc.toLowerCase().includes(q)
      );
    });

  const filteredDepartments = baseDepartments.filter((dept) => {
    const q = deptSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      dept.name.toLowerCase().includes(q) ||
      dept.scope.toLowerCase().includes(q) ||
      dept.desc.toLowerCase().includes(q)
    );
  });

  return (
    <div
      id="admin-panel-section"
      className="w-full min-h-screen bg-surface flex items-stretch overflow-x-clip"
    >
      <AdminSidebar
        items={visibleTabs}
        activeTab={activeTab}
        counts={sidebarCounts}
        roleLabel={roleBadgeLabel}
        adminEmail={admin.email}
        adminName={admin.name || 'Admin'}
        mobileOpen={mobileNavOpen}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'auto' });
        }}
        onCloseMobile={() => setMobileNavOpen(false)}
        onSignOut={onSignOut}
      />

      {/* Right Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Slim Sticky 64px Workspace Topbar */}
        <header className="sticky top-0 z-40 h-16 bg-surface-container border-b border-outline px-4 md:px-7 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-outline bg-surface text-on-surface hover:border-primary cursor-pointer shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="min-w-0 flex flex-col">
              <div className="flex items-center gap-1.5 text-xs font-label text-on-surface-variant whitespace-nowrap">
                <span className="hidden sm:inline">PSM Admin</span>
                <span className="hidden sm:inline" aria-hidden="true">
                  /
                </span>
                <h1 className="font-display text-sm sm:text-base font-extrabold text-on-surface truncate">
                  {activeNavItem?.label ?? 'Overview'}
                </h1>
              </div>
              <p className="hidden md:block font-body text-[11.5px] text-on-surface-variant truncate max-w-md">
                {activeNavItem?.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={loadDashboard}
              disabled={loading}
              aria-label="Refresh dashboard data"
              title="Refresh data"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-outline bg-surface hover:border-primary text-on-surface-variant hover:text-primary cursor-pointer transition-colors shrink-0 disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-outline bg-surface hover:border-primary text-on-surface font-label text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0"
            >
              <span className="hidden sm:inline">Public Site</span>
              <span className="sm:hidden">Site</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-on-surface-variant shrink-0" />
            </button>
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <section className="flex-1 w-full max-w-[1280px] mx-auto px-4 md:px-7 py-6 sm:py-7 flex flex-col gap-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <AdminOverview
              adminName={admin.name || 'Admin'}
              roleLabel={roleBadgeLabel}
              notices={notices}
              faculty={facultyList}
              vacancies={vacancies}
              downloadsCount={downloadsList.length}
              events={events}
              departmentsCount={baseDepartments.length}
              admDraft={admDraft}
              siteControls={siteControls}
              sectionsOverride={sectionsOverride}
              heritageOverride={heritageOverride}
              uploadedMedia={uploadedMedia}
              inquiries={inquiries}
              subscribers={newsletterSubscribers}
              managedUsersCount={managedUsers.length}
              hasPermission={hasPermission}
              onNavigate={(tab) => {
                setActiveTab(tab);
                window.scrollTo({ top: 0, behavior: 'auto' });
              }}
            />
          )}

        {/* TAB 2: NOTICES MANAGER */}
        {activeTab === 'notices' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveNotice}
              className="lg:col-span-5 lg:sticky lg:top-20 bg-surface-container border border-outline rounded-2xl p-6 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between border-b border-outline pb-3">
                <h2 className="font-display text-lg font-extrabold text-on-surface">
                  {editNoticeIdx >= 0 ? 'Edit Notice' : 'Post New Notice'}
                </h2>
                {editNoticeIdx >= 0 && (
                  <button
                    type="button"
                    onClick={clearNoticeForm}
                    className="font-label text-xs text-primary font-semibold hover:underline cursor-pointer"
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
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary text-white py-2.5 px-4 font-label text-xs font-semibold hover:bg-[#163B6B] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>{editNoticeIdx >= 0 ? 'Update Notice' : 'Publish Notice'}</span>
              </button>
            </form>

            <div className="lg:col-span-7 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-extrabold text-on-surface tabular-nums">
                  Published Notices ({indexedNotices.length}/{notices.length})
                </h3>
                <button
                  type="button"
                  onClick={handleResetNotices}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-outline bg-surface-container text-xs font-label font-semibold text-on-surface-variant hover:text-primary cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore Defaults</span>
                </button>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={noticeSearch}
                    onChange={(e) => setNoticeSearch(e.target.value)}
                    placeholder="Search notices by title or date…"
                    className="w-full pl-8 pr-3 py-2 rounded-lg border border-outline bg-surface-container font-body text-xs text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <select
                  value={noticeFilterTag}
                  onChange={(e) =>
                    setNoticeFilterTag(e.target.value as 'All' | SchoolNotice['tag'])
                  }
                  aria-label="Filter notices by category"
                  className="px-3 py-2 rounded-lg border border-outline bg-surface-container font-label text-xs font-semibold text-on-surface focus:outline-none focus:border-primary"
                >
                  <option value="All">All Categories</option>
                  <option value="Admissions">Admissions</option>
                  <option value="Academic">Academic</option>
                  <option value="Scholarships">Scholarships</option>
                  <option value="Events">Events</option>
                  <option value="Digital Campus">Digital Campus</option>
                </select>
                <select
                  value={noticeFilterStatus}
                  onChange={(e) =>
                    setNoticeFilterStatus(
                      e.target.value as 'All' | 'Pinned' | NonNullable<SchoolNotice['status']>
                    )
                  }
                  aria-label="Filter notices by status"
                  className="px-3 py-2 rounded-lg border border-outline bg-surface-container font-label text-xs font-semibold text-on-surface focus:outline-none focus:border-primary"
                >
                  <option value="All">All Statuses</option>
                  <option value="Pinned">Pinned Only</option>
                  <option value="Active">Active</option>
                  <option value="Released">Released</option>
                  <option value="Event">Event</option>
                  <option value="Postponed">Postponed</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              {indexedNotices.length === 0 ? (
                <div className="bg-surface-container border border-outline rounded-2xl p-8 text-center font-body text-xs text-on-surface-variant">
                  No notices match your filter. Clear the search or publish a new notice.
                </div>
              ) : (
                indexedNotices.map(({ notice: n, idx }) => (
                  <div
                    key={`${n.id}-${idx}`}
                    className="bg-surface-container border border-outline rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-label font-semibold">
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
                        className={`p-2 rounded-lg border cursor-pointer ${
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
                        className="px-3 py-1.5 rounded-lg border border-outline bg-surface text-xs font-label font-semibold text-on-surface hover:border-primary cursor-pointer"
                      >
                        Edit
                      </button>
                      <AdminConfirmDelete
                        ariaLabel={`Delete ${n.title}`}
                        onConfirm={() => handleDeleteNotice(idx)}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 3: ADMISSIONS CONTROL */}
        {activeTab === 'admissions' && (
          <form
            onSubmit={handleSaveAdmissions}
            className="bg-surface-container border border-outline rounded-2xl p-6 sm:p-7 flex flex-col gap-5 max-w-4xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline pb-4">
              <div>
                <h2 className="font-display text-xl font-extrabold text-on-surface">
                  Admissions Announcement Settings
                </h2>
                <p className="font-body text-xs text-on-surface-variant mt-0.5">
                  Changes sync directly with the &ldquo;Apply Now&rdquo; popup modal site-wide.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetAdmissions}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-outline bg-surface text-xs font-label font-semibold text-on-surface-variant hover:text-primary cursor-pointer"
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
              className="self-start inline-flex items-center gap-2 rounded-lg bg-primary text-white py-2.5 px-5 font-label text-xs font-semibold hover:bg-[#163B6B] transition-colors cursor-pointer"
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
              className="lg:col-span-5 lg:sticky lg:top-20 bg-surface-container border border-outline rounded-2xl p-6 flex flex-col gap-4"
            >
              <h2 className="font-display text-lg font-extrabold text-on-surface border-b border-outline pb-3">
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
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary text-white py-2.5 px-4 font-label text-xs font-semibold hover:bg-[#163B6B] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>{editEventIdx >= 0 ? 'Update Event' : 'Add Event'}</span>
              </button>
            </form>

            <div className="lg:col-span-7 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-extrabold text-on-surface tabular-nums">
                  Events List ({indexedEvents.length}/{events.length})
                </h3>
                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={eventSearch}
                    onChange={(e) => setEventSearch(e.target.value)}
                    placeholder="Search events…"
                    className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-outline bg-surface-container font-body text-xs text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
              {indexedEvents.length === 0 ? (
                <div className="bg-surface-container border border-outline rounded-2xl p-8 text-center font-body text-xs text-on-surface-variant">
                  No events match your search.
                </div>
              ) : (
                indexedEvents.map(({ ev, idx }) => (
                  <div
                    key={`${ev.title}-${idx}`}
                    className="bg-surface-container border border-outline rounded-2xl p-4 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <span className="font-label text-[11px] font-semibold text-accent">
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
                        className="px-3 py-1.5 rounded-lg border border-outline bg-surface text-xs font-label font-semibold cursor-pointer hover:border-primary"
                      >
                        Edit
                      </button>
                      <AdminConfirmDelete
                        ariaLabel={`Delete ${ev.title}`}
                        onConfirm={() => handleDeleteEvent(idx)}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 2B: SECTIONS & MEDIA EDITOR */}
        {activeTab === 'sections' && (
          <AdminSectionsEditor
            sectionsOverride={sectionsOverride}
            uploadedMedia={uploadedMedia}
            onUploadFile={handleUploadMediaFile}
            onDeleteUploaded={handleDeleteUploadedMedia}
            onSaveSections={handleSaveSections}
            onResetAllSections={handleResetAllSections}
          />
        )}

        {/* TAB 2C: HERITAGE & RECORDS EDITOR */}
        {activeTab === 'heritage' && (
          <AdminHeritageEditor
            heritageOverride={heritageOverride}
            onSaveHeritage={handleSaveHeritage}
            onResetHeritage={handleResetHeritage}
          />
        )}

        {/* TAB 3B: DOWNLOADS & SUBSCRIBERS */}
        {activeTab === 'resources' && (
          <AdminResourcesNewsletterPanel
            downloads={downloadsList}
            uploadedDocuments={uploadedDocuments}
            subscribers={newsletterSubscribers}
            onSaveDownloads={handleSaveDownloads}
            onResetDownloads={handleResetDownloads}
            onUploadDocument={handleUploadDocumentFile}
            onDeleteDocument={handleDeleteUploadedDocument}
            onDeleteSubscriber={handleDeleteSubscriber}
          />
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
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={deptSearch}
                    onChange={(e) => setDeptSearch(e.target.value)}
                    placeholder="Filter departments…"
                    className="pl-8 pr-3 py-2 rounded-lg border border-outline bg-surface-container font-body text-xs text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleSaveDepartments}
                  className="inline-flex items-center gap-2 rounded-lg bg-primary text-white py-2 px-5 font-label text-xs font-bold hover:bg-[#163B6B] cursor-pointer whitespace-nowrap"
                >
                  Save Changes
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredDepartments.map((dept) => {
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
                <h2 className="font-display text-xl font-extrabold text-on-surface tabular-nums">
                  Campus, Career &amp; Admissions Inquiries ({inquiries.length})
                </h2>
                <p className="font-body text-xs text-on-surface-variant">
                  Submissions from Contact Office, Career Portal, and Vendor Inquiries arrive here.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-surface-container border border-outline">
                  {(
                    [
                      { key: 'all', label: `All (${inquiries.length})` },
                      { key: 'new', label: `New (${newInquiriesCount})` },
                      { key: 'reviewed', label: `Reviewed (${reviewedInquiriesCount})` },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setInquiryFilter(item.key)}
                      className={`px-2.5 py-1 rounded-md font-label text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors tabular-nums ${
                        inquiryFilter === item.key
                          ? 'bg-primary text-white shadow-sm'
                          : 'text-on-surface-variant hover:text-primary'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                {inquiries.length > 0 && (
                  <button
                    type="button"
                    onClick={handleExportInquiriesCsv}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-outline bg-surface-container text-xs font-label font-semibold text-primary hover:border-primary cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export CSV</span>
                  </button>
                )}
                {inquiries.some((i) => i.status === 'reviewed') && (
                  <button
                    type="button"
                    onClick={handleClearReviewed}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-outline bg-surface-container text-xs font-label font-semibold text-[#B3261E] hover:bg-[#B3261E]/10 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear Reviewed</span>
                  </button>
                )}
              </div>
            </div>

            {inquiries.length > 0 && (
              <div className="relative max-w-md">
                <Search className="w-3.5 h-3.5 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={inquirySearch}
                  onChange={(e) => setInquirySearch(e.target.value)}
                  placeholder="Search inquiries by name, phone, email, or message…"
                  aria-label="Search inquiries"
                  className="w-full pl-8 pr-3 py-2 rounded-lg border border-outline bg-surface-container font-body text-xs text-on-surface focus:outline-none focus:border-primary"
                />
              </div>
            )}

            {filteredInquiries.length === 0 ? (
              <div className="bg-surface-container border border-outline rounded-2xl p-10 text-center flex flex-col items-center gap-2">
                <Inbox className="w-6 h-6 text-on-surface-variant/60" />
                <p className="font-label text-sm font-semibold text-on-surface">
                  No inquiries match this view
                </p>
                <p className="font-body text-xs text-on-surface-variant max-w-sm">
                  Submissions from Contact Office, Career Portal, and Vendor Inquiries will appear
                  here automatically.
                </p>
              </div>
            ) : (
              <div className="bg-surface-container border border-outline rounded-2xl divide-y divide-outline/70 overflow-hidden">
                {filteredInquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-surface/60 transition-colors"
                  >
                    <div className="min-w-0 flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-x-1.5 text-[11px] font-label font-semibold">
                        <span
                          className={
                            inq.status === 'new' ? 'text-accent' : 'text-on-surface-variant'
                          }
                        >
                          {inq.status === 'new' ? 'New Inquiry' : 'Reviewed'}
                        </span>
                        <span className="text-on-surface-variant" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-primary">{inq.subject}</span>
                        <span className="text-on-surface-variant" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-on-surface-variant tabular-nums">
                          {new Date(inq.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="font-display text-base font-bold text-on-surface">
                        {inq.name}
                      </h3>
                      <p className="font-body text-xs text-primary font-medium">
                        {[inq.phone, inq.email].filter(Boolean).join(' · ')}
                      </p>
                      <p className="font-body text-xs text-on-surface-variant leading-relaxed mt-0.5">
                        {inq.message}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleInquiry(inq)}
                        className="px-3 py-1.5 rounded-lg border border-outline bg-surface text-xs font-label font-semibold hover:border-primary cursor-pointer whitespace-nowrap"
                      >
                        {inq.status === 'new' ? 'Mark Reviewed' : 'Reopen'}
                      </button>
                      <AdminConfirmDelete
                        ariaLabel={`Delete inquiry from ${inq.name}`}
                        onConfirm={() => handleDeleteInquiry(inq.id)}
                      />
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
            <div className="bg-surface-container border border-outline rounded-2xl p-6 flex flex-col gap-4">
              <div>
                <span className="font-label text-xs font-semibold text-accent">
                  Active Session · {roleBadgeLabel}
                </span>
                <h2 className="font-display text-xl font-bold text-on-surface mt-1 break-all">
                  {admin.email}
                </h2>
                <p className="font-body text-xs text-on-surface-variant leading-relaxed mt-1.5">
                  Your session token is held strictly in browser memory and checked against your
                  assigned permissions on every admin action.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-outline">
                <div>
                  <span className="block font-label text-[11px] text-on-surface-variant">
                    Account Type
                  </span>
                  <span className="block font-display text-sm font-bold text-on-surface mt-0.5">
                    {admin.isPrimary ? 'Primary Super Admin' : 'Delegated Staff'}
                  </span>
                </div>
                <div>
                  <span className="block font-label text-[11px] text-on-surface-variant">
                    Accessible Modules
                  </span>
                  <span className="block font-display text-sm font-bold text-on-surface tabular-nums mt-0.5">
                    {visibleTabs.length} of {ADMIN_TABS.length}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onSignOut}
                className="self-start inline-flex items-center gap-2 rounded-lg bg-[#B3261E] hover:bg-[#991B1B] text-white px-4 py-2 font-label text-xs font-semibold transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Sign Out Now</span>
              </button>
            </div>

            <form
              onSubmit={handleChangePassword}
              className="bg-surface-container border border-outline rounded-2xl p-6 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between gap-2 border-b border-outline pb-3">
                <h2 className="font-display text-lg font-extrabold text-on-surface">
                  Update Your Password
                </h2>
                <button
                  type="button"
                  onClick={() => setShowPasswords((v) => !v)}
                  className="inline-flex items-center gap-1 font-label text-xs font-semibold text-primary hover:underline cursor-pointer"
                >
                  {showPasswords ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Hide</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Show</span>
                    </>
                  )}
                </button>
              </div>
              <label className="flex flex-col gap-1">
                <span className="font-label text-xs text-on-surface-variant font-medium">
                  Current Password
                </span>
                <input
                  type={showPasswords ? 'text' : 'password'}
                  required
                  value={curPw}
                  onChange={(e) => setCurPw(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-xs text-on-surface-variant font-medium">
                  New Password
                </span>
                <input
                  type={showPasswords ? 'text' : 'password'}
                  required
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-xs text-on-surface-variant font-medium">
                  Confirm New Password
                </span>
                <input
                  type={showPasswords ? 'text' : 'password'}
                  required
                  value={confirmNewPw}
                  onChange={(e) => setConfirmNewPw(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>

              {(newPw.length > 0 || confirmNewPw.length > 0) && (
                <div className="flex flex-col gap-1 text-xs font-body pt-1">
                  <span
                    className={`inline-flex items-center gap-1.5 ${
                      passwordChecks.minLength ? 'text-accent font-medium' : 'text-on-surface-variant'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>At least 6 characters</span>
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 ${
                      passwordChecks.hasNumber ? 'text-accent font-medium' : 'text-on-surface-variant'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Includes a number (recommended)</span>
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 ${
                      passwordChecks.matchesConfirm ? 'text-accent font-medium' : 'text-[#B3261E]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Matches confirmation password</span>
                  </span>
                </div>
              )}

              <button
                type="submit"
                className="self-start rounded-lg bg-primary text-white px-5 py-2.5 font-label text-xs font-semibold hover:bg-[#163B6B] transition-colors cursor-pointer"
              >
                Update Password
              </button>
            </form>
          </div>
        )}
        </section>
      </div>

      {/* Floating Feedback Toast */}
      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-[90] max-w-sm rounded-xl px-4 py-3 border shadow-xl flex items-center gap-3 font-body text-xs sm:text-sm font-medium ${
            feedback.type === 'ok'
              ? 'bg-[#0F294A] border-[#0E7C47] text-white'
              : 'bg-[#7F1D1D] border-[#B3261E] text-white'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 text-[#86EFAC] shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-[#FCA5A5] shrink-0" />
          )}
          <span className="flex-1 leading-snug">{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
            className="text-white/75 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
