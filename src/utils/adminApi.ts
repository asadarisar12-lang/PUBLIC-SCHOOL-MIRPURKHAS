import type { AdmissionsConfig, FacultyMember, SchoolNotice, SlCmsRecord } from '../data/psmData';
import type {
  AdminPermission,
  AdminRole,
  SanitizedAchieverInput,
  SiteControlsConfig,
  VacancyRecord,
} from './adminAuthHelpers';

export interface AdminAuthStatus {
  configured: boolean;
  envManaged: boolean;
  expectedEmailHint: string;
}

export interface AdminSessionUser {
  email: string;
  name?: string;
  role: AdminRole;
  isPrimary: boolean;
  permissions: AdminPermission[];
}

export interface AdminManagedUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  permissions: AdminPermission[];
  active: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
}

export interface ActivityLogEntry {
  id: string;
  actorEmail: string;
  action: string;
  detail: string;
  createdAt: string;
}

export interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'new' | 'reviewed';
  createdAt: string;
}

export interface DepartmentOverride {
  scope?: string;
  desc?: string;
  published?: boolean;
}

export interface PublicCmsBundle {
  noticesOverride: SchoolNotice[] | null;
  admissionsOverride: AdmissionsConfig | null;
  eventsOverride: SlCmsRecord[] | null;
  customAchievers: SanitizedAchieverInput[];
  departmentOverrides: Record<string, DepartmentOverride>;
  facultyOverride: FacultyMember[] | null;
  vacanciesOverride: VacancyRecord[] | null;
  siteControls: SiteControlsConfig | null;
}

export interface AdminDashboardBundle extends PublicCmsBundle {
  admin: AdminSessionUser;
  inquiries: InquiryRecord[];
  adminUsers: AdminManagedUser[];
  activityLog: ActivityLogEntry[];
}

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export async function fetchPublicCms(): Promise<PublicCmsBundle> {
  const res = await fetch('/api/cms/public');
  return parseJsonOrThrow<PublicCmsBundle>(res);
}

export async function submitPublicInquiry(payload: {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}): Promise<{ ok: boolean; id: string }> {
  const res = await fetch('/api/public/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}

export async function fetchAdminAuthStatus(): Promise<AdminAuthStatus> {
  const res = await fetch('/api/admin/auth-status');
  return parseJsonOrThrow(res);
}

export async function claimAdminAccount(payload: {
  email: string;
  password: string;
}): Promise<{ token: string; admin: AdminSessionUser }> {
  const res = await fetch('/api/admin/claim', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}

export async function loginAdmin(payload: {
  email: string;
  password: string;
}): Promise<{ token: string; admin: AdminSessionUser }> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}

function authHeaders(token: string): HeadersInit {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

export async function fetchAdminDashboard(token: string): Promise<AdminDashboardBundle> {
  const res = await fetch('/api/admin/dashboard', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJsonOrThrow(res);
}

export async function saveAdminNotices(
  token: string,
  notices: SchoolNotice[]
): Promise<{ notices: SchoolNotice[] }> {
  const res = await fetch('/api/admin/notices', {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify({ notices }),
  });
  return parseJsonOrThrow(res);
}

export async function resetAdminNotices(token: string): Promise<void> {
  const res = await fetch('/api/admin/notices', {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  await parseJsonOrThrow(res);
}

export async function saveAdminAdmissions(
  token: string,
  config: AdmissionsConfig
): Promise<{ config: AdmissionsConfig }> {
  const res = await fetch('/api/admin/admissions', {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify({ config }),
  });
  return parseJsonOrThrow(res);
}

export async function resetAdminAdmissions(token: string): Promise<void> {
  const res = await fetch('/api/admin/admissions', {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  await parseJsonOrThrow(res);
}

export async function saveAdminEvents(
  token: string,
  events: SlCmsRecord[]
): Promise<{ events: SlCmsRecord[] }> {
  const res = await fetch('/api/admin/events', {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify({ events }),
  });
  return parseJsonOrThrow(res);
}

export async function addAdminAchiever(
  token: string,
  record: SanitizedAchieverInput
): Promise<{ customAchievers: SanitizedAchieverInput[] }> {
  const res = await fetch('/api/admin/achievers', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(record),
  });
  return parseJsonOrThrow(res);
}

export async function deleteAdminAchiever(
  token: string,
  index: number
): Promise<{ customAchievers: SanitizedAchieverInput[] }> {
  const res = await fetch(`/api/admin/achievers/${index}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJsonOrThrow(res);
}

export async function saveAdminDepartmentOverrides(
  token: string,
  overrides: Record<string, DepartmentOverride>
): Promise<{ departmentOverrides: Record<string, DepartmentOverride> }> {
  const res = await fetch('/api/admin/departments', {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify({ overrides }),
  });
  return parseJsonOrThrow(res);
}

export async function saveAdminFaculty(
  token: string,
  faculty: FacultyMember[]
): Promise<{ faculty: FacultyMember[] }> {
  const res = await fetch('/api/admin/faculty', {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify({ faculty }),
  });
  return parseJsonOrThrow(res);
}

export async function resetAdminFaculty(token: string): Promise<void> {
  const res = await fetch('/api/admin/faculty', {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  await parseJsonOrThrow(res);
}

export async function saveAdminVacancies(
  token: string,
  vacancies: VacancyRecord[]
): Promise<{ vacancies: VacancyRecord[] }> {
  const res = await fetch('/api/admin/vacancies', {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify({ vacancies }),
  });
  return parseJsonOrThrow(res);
}

export async function resetAdminVacancies(token: string): Promise<void> {
  const res = await fetch('/api/admin/vacancies', {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  await parseJsonOrThrow(res);
}

export async function saveAdminSiteControls(
  token: string,
  controls: SiteControlsConfig
): Promise<{ siteControls: SiteControlsConfig }> {
  const res = await fetch('/api/admin/site-controls', {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify({ controls }),
  });
  return parseJsonOrThrow(res);
}

export async function resetAdminSiteControls(token: string): Promise<void> {
  const res = await fetch('/api/admin/site-controls', {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  await parseJsonOrThrow(res);
}

export async function createAdminUser(
  token: string,
  payload: {
    name: string;
    email: string;
    password: string;
    role: AdminRole;
    permissions: AdminPermission[];
    active: boolean;
  }
): Promise<{ adminUsers: AdminManagedUser[] }> {
  const res = await fetch('/api/admin/users', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}

export async function updateAdminUser(
  token: string,
  id: string,
  payload: {
    name?: string;
    role?: AdminRole;
    permissions?: AdminPermission[];
    active?: boolean;
    newPassword?: string;
  }
): Promise<{ adminUsers: AdminManagedUser[] }> {
  const res = await fetch(`/api/admin/users/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}

export async function deleteAdminUser(
  token: string,
  id: string
): Promise<{ adminUsers: AdminManagedUser[] }> {
  const res = await fetch(`/api/admin/users/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJsonOrThrow(res);
}

export async function updateInquiryStatus(
  token: string,
  id: string,
  status: 'new' | 'reviewed'
): Promise<{ inquiries: InquiryRecord[] }> {
  const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify({ status }),
  });
  return parseJsonOrThrow(res);
}

export async function clearReviewedInquiries(
  token: string
): Promise<{ inquiries: InquiryRecord[] }> {
  const res = await fetch('/api/admin/inquiries/clear-reviewed', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJsonOrThrow(res);
}

export async function deleteInquiry(
  token: string,
  id: string
): Promise<{ inquiries: InquiryRecord[] }> {
  const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJsonOrThrow(res);
}

export async function changeAdminPassword(
  token: string,
  currentPassword: string,
  newPassword: string
): Promise<{ ok: boolean }> {
  const res = await fetch('/api/admin/change-password', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  return parseJsonOrThrow(res);
}
