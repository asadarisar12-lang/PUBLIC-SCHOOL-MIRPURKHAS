export interface SanitizedNoticeInput {
  id: string;
  tag: 'Admissions' | 'Academic' | 'Events' | 'Scholarships' | 'Digital Campus';
  date: string;
  status: 'Closed' | 'Postponed' | 'Released' | 'Active' | 'Event';
  title: string;
  summary: string;
  pinned: boolean;
}

export interface SanitizedInquiryInput {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

export interface SanitizedAchieverInput {
  board: 'AKU-EB' | 'BISE';
  year: string;
  name: string;
  fatherName: string;
  level: string;
  grade: string;
  position?: string;
}

const VALID_NOTICE_TAGS = new Set([
  'Admissions',
  'Academic',
  'Events',
  'Scholarships',
  'Digital Campus',
]);

const VALID_NOTICE_STATUSES = new Set([
  'Closed',
  'Postponed',
  'Released',
  'Active',
  'Event',
]);

export function normalizeEmail(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  const clean = normalizeEmail(email);
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean) && clean.length <= 160;
}

export function validateAdminPassword(password: unknown): { ok: true; value: string } | { ok: false; error: string } {
  if (typeof password !== 'string') {
    return { ok: false, error: 'Password is required.' };
  }
  if (password.length < 6) {
    return { ok: false, error: 'Password must be at least 6 characters.' };
  }
  if (password.length > 128) {
    return { ok: false, error: 'Password must be 128 characters or fewer.' };
  }
  return { ok: true, value: password };
}

export function extractBearerToken(headerValue: unknown): string | null {
  if (typeof headerValue !== 'string') return null;
  const match = headerValue.match(/^Bearer\s+([A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+)$/);
  return match ? match[1] : null;
}

export function clampText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(/\s+/g, ' ').slice(0, maxLen);
}

export function validateNoticePayload(
  body: Record<string, unknown>,
  fallbackId?: string
): { ok: true; notice: SanitizedNoticeInput } | { ok: false; error: string } {
  const title = clampText(body.title, 140);
  const summary = typeof body.summary === 'string' ? body.summary.trim().slice(0, 600) : '';
  const date = clampText(body.date, 48) || 'Updated';
  const rawTag = clampText(body.tag, 32);
  const rawStatus = clampText(body.status, 24);

  if (!title) return { ok: false, error: 'Notice title is required.' };
  if (!summary) return { ok: false, error: 'Notice summary is required.' };

  const tag = (VALID_NOTICE_TAGS.has(rawTag) ? rawTag : 'Academic') as SanitizedNoticeInput['tag'];
  const status = (
    VALID_NOTICE_STATUSES.has(rawStatus) ? rawStatus : 'Active'
  ) as SanitizedNoticeInput['status'];

  const rawId = clampText(body.id, 64)
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-');

  return {
    ok: true,
    notice: {
      id: rawId || fallbackId || `notice-${Date.now()}`,
      tag,
      date,
      status,
      title,
      summary,
      pinned: Boolean(body.pinned),
    },
  };
}

export function validateAchieverPayload(
  body: Record<string, unknown>
): { ok: true; record: SanitizedAchieverInput } | { ok: false; error: string } {
  const name = clampText(body.name, 90);
  const fatherName = clampText(body.fatherName, 90);
  const year = clampText(body.year, 16);
  const level = clampText(body.level, 48);
  const grade = clampText(body.grade, 32);
  const position = clampText(body.position, 64);
  const board = body.board === 'BISE' ? 'BISE' : 'AKU-EB';

  if (!name) return { ok: false, error: 'Student name is required.' };
  if (!fatherName) return { ok: false, error: "Father's name is required." };
  if (!year) return { ok: false, error: 'Year is required.' };
  if (!level) return { ok: false, error: 'Exam level is required.' };
  if (!grade) return { ok: false, error: 'Grade or distinction is required.' };

  return {
    ok: true,
    record: {
      board,
      year,
      name,
      fatherName,
      level,
      grade,
      ...(position ? { position } : {}),
    },
  };
}

export function validateInquiryPayload(
  body: Record<string, unknown>
): { ok: true; inquiry: SanitizedInquiryInput } | { ok: false; error: string } {
  const name = clampText(body.name, 90);
  const email = normalizeEmail(body.email);
  const phone = clampText(body.phone, 32);
  const subject = clampText(body.subject, 120) || 'General Inquiry';
  const message = typeof body.message === 'string' ? body.message.trim().slice(0, 1000) : '';

  if (!name) return { ok: false, error: 'Your name is required.' };
  if (email && !isValidEmail(email)) return { ok: false, error: 'Please enter a valid email address.' };
  if (!phone && !email) {
    return { ok: false, error: 'Provide either a phone number or an email address.' };
  }
  if (message.length < 5) {
    return { ok: false, error: 'Please enter a short message (at least 5 characters).' };
  }

  return {
    ok: true,
    inquiry: { name, email, phone, subject, message },
  };
}

export type AdminPermission =
  | 'notices'
  | 'admissions'
  | 'events'
  | 'achievers'
  | 'departments'
  | 'faculty'
  | 'vacancies'
  | 'inquiries'
  | 'settings'
  | 'access';

export type AdminRole =
  | 'super_admin'
  | 'principal'
  | 'academic_editor'
  | 'admissions_officer'
  | 'staff_editor';

export const ALL_ADMIN_PERMISSIONS: readonly AdminPermission[] = [
  'notices',
  'admissions',
  'events',
  'achievers',
  'departments',
  'faculty',
  'vacancies',
  'inquiries',
  'settings',
  'access',
] as const;

export const ADMIN_ROLE_PRESETS: Record<
  AdminRole,
  { label: string; permissions: AdminPermission[] }
> = {
  super_admin: {
    label: 'Super Admin',
    permissions: [...ALL_ADMIN_PERMISSIONS],
  },
  principal: {
    label: 'Principal / Executive',
    permissions: [
      'notices',
      'admissions',
      'events',
      'achievers',
      'departments',
      'faculty',
      'vacancies',
      'inquiries',
      'settings',
    ],
  },
  academic_editor: {
    label: 'Academic Coordinator',
    permissions: ['notices', 'events', 'achievers', 'departments', 'faculty'],
  },
  admissions_officer: {
    label: 'Admissions Desk',
    permissions: ['notices', 'admissions', 'inquiries'],
  },
  staff_editor: {
    label: 'Staff & HR Desk',
    permissions: ['notices', 'faculty', 'vacancies', 'inquiries'],
  },
};

export interface SanitizedFacultyInput {
  name: string;
  designation: string;
  department: string;
  departmentSlug: string;
  category: 'leadership' | 'specialist' | 'primary';
  campus: 'Senior' | 'Junior' | 'Both';
  qualifications?: string;
  isHod?: boolean;
  extraRole?: string;
}

export interface VacancyRecord {
  id: string;
  title: string;
  department: string;
  wing: 'Senior' | 'Junior' | 'Both' | 'Administration';
  employmentType: 'Full-Time' | 'Contract' | 'Visiting';
  deadline: string;
  qualifications: string;
  description: string;
  active: boolean;
}

export interface SiteControlsConfig {
  bannerEnabled: boolean;
  bannerText: string;
  bannerLinkLabel: string;
  bannerTargetRoute: 'resources' | 'admissions' | 'heritage' | 'community' | 'faculty';
  principalQuote: string;
  principalPhone: string;
  principalEmail: string;
  officeHours: string;
}

const VALID_PERM_SET = new Set<string>(ALL_ADMIN_PERMISSIONS);
const VALID_ROLE_SET = new Set<string>(Object.keys(ADMIN_ROLE_PRESETS));

export function sanitizePermissions(raw: unknown, role: AdminRole): AdminPermission[] {
  if (role === 'super_admin') return [...ALL_ADMIN_PERMISSIONS];
  if (!Array.isArray(raw)) {
    return [...ADMIN_ROLE_PRESETS[role].permissions];
  }
  const filtered = Array.from(
    new Set(
      raw
        .filter((p): p is string => typeof p === 'string' && VALID_PERM_SET.has(p))
        .filter((p) => p !== 'access')
    )
  ) as AdminPermission[];
  return filtered;
}

export function sanitizeRole(raw: unknown): AdminRole {
  return typeof raw === 'string' && VALID_ROLE_SET.has(raw) ? (raw as AdminRole) : 'academic_editor';
}

export function validateFacultyPayload(
  body: Record<string, unknown>
): { ok: true; member: SanitizedFacultyInput } | { ok: false; error: string } {
  const name = clampText(body.name, 90);
  const designation = clampText(body.designation, 120);
  const department = clampText(body.department, 80);
  const rawSlug = clampText(body.departmentSlug, 64)
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-|-$/g, '');
  const fallbackSlug = department
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const departmentSlug = rawSlug || fallbackSlug;
  const category =
    body.category === 'leadership' || body.category === 'primary' ? body.category : 'specialist';
  const campus =
    body.campus === 'Senior' || body.campus === 'Junior' ? body.campus : 'Both';
  const qualifications = clampText(body.qualifications, 140);
  const extraRole = clampText(body.extraRole, 120);

  if (!name) return { ok: false, error: 'Faculty member name is required.' };
  if (!designation) return { ok: false, error: 'Designation is required.' };
  if (!department || !departmentSlug) return { ok: false, error: 'Department is required.' };

  return {
    ok: true,
    member: {
      name,
      designation,
      department,
      departmentSlug,
      category,
      campus,
      ...(qualifications ? { qualifications } : {}),
      ...(Boolean(body.isHod) ? { isHod: true } : {}),
      ...(extraRole ? { extraRole } : {}),
    },
  };
}

export function validateVacancyPayload(
  body: Record<string, unknown>,
  fallbackId?: string
): { ok: true; vacancy: VacancyRecord } | { ok: false; error: string } {
  const title = clampText(body.title, 120);
  const department = clampText(body.department, 80) || 'Academics';
  const wing =
    body.wing === 'Senior' || body.wing === 'Junior' || body.wing === 'Administration'
      ? body.wing
      : 'Both';
  const employmentType =
    body.employmentType === 'Contract' || body.employmentType === 'Visiting'
      ? body.employmentType
      : 'Full-Time';
  const deadline = clampText(body.deadline, 48) || 'Open until filled';
  const qualifications = clampText(body.qualifications, 180) || 'Relevant Master/BS degree & teaching experience';
  const description = typeof body.description === 'string' ? body.description.trim().slice(0, 500) : '';
  const rawId = clampText(body.id, 64).toLowerCase().replace(/[^a-z0-9-_]/g, '-');

  if (!title) return { ok: false, error: 'Job title is required.' };
  if (!description) return { ok: false, error: 'Job description is required.' };

  return {
    ok: true,
    vacancy: {
      id: rawId || fallbackId || `vac-${Date.now()}`,
      title,
      department,
      wing,
      employmentType,
      deadline,
      qualifications,
      description,
      active: body.active !== false,
    },
  };
}

export function validateSiteControlsPayload(body: Record<string, unknown>): SiteControlsConfig {
  const validTargets = new Set(['resources', 'admissions', 'heritage', 'community', 'faculty']);
  const target =
    typeof body.bannerTargetRoute === 'string' && validTargets.has(body.bannerTargetRoute)
      ? (body.bannerTargetRoute as SiteControlsConfig['bannerTargetRoute'])
      : 'resources';
  const email = normalizeEmail(body.principalEmail);
  return {
    bannerEnabled: Boolean(body.bannerEnabled),
    bannerText: clampText(body.bannerText, 180),
    bannerLinkLabel: clampText(body.bannerLinkLabel, 40) || 'View Details',
    bannerTargetRoute: target,
    principalQuote: clampText(body.principalQuote, 360),
    principalPhone: clampText(body.principalPhone, 40) || '+92 333 2684955',
    principalEmail: email && isValidEmail(email) ? email : 'Principal@psm.edu.pk',
    officeHours: clampText(body.officeHours, 60) || 'Mon–Sat • 8:00 AM – 2:00 PM',
  };
}

