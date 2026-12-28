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

export interface UploadedMediaRecord {
  filename: string;
  url: string;
  label: string;
  mimeType: 'image/png' | 'image/jpeg' | 'image/webp';
  sizeBytes: number;
  uploadedAt: string;
  uploadedBy: string;
}

export interface UploadedDocumentRecord {
  filename: string;
  url: string;
  label: string;
  mimeType: 'application/pdf';
  sizeBytes: number;
  uploadedAt: string;
  uploadedBy: string;
}

export interface HeritageChairmanOverride {
  name: string;
  role: string;
  office: string;
  excerpt: string;
  paragraphs: string[];
}

export interface HeritagePrincipalRecord {
  sr: number;
  name: string;
  from: string;
  to: string;
  duration: string;
  current?: boolean;
}

export interface HeritageLandDonorRecord {
  name: string;
  area: string;
  location: string;
}

export interface HeritageMonetaryDonorRecord {
  name: string;
  amount: string;
  note?: string;
}

export interface HeritageSmtMemberRecord {
  name: string;
  designation: string;
  unit: string;
  responsibility: string;
  tier: 'executive' | 'hod' | 'section';
}

export interface HeritageOverrideConfig {
  chairman?: HeritageChairmanOverride;
  principals?: HeritagePrincipalRecord[];
  schoolLandDonors?: HeritageLandDonorRecord[];
  agriLandDonors?: HeritageLandDonorRecord[];
  cashDonors?: HeritageMonetaryDonorRecord[];
  specialDonors?: HeritageMonetaryDonorRecord[];
  managementTeam?: HeritageSmtMemberRecord[];
}

export interface HeroSectionOverride {
  kicker: string;
  headline: string;
  subtitle: string;
  primaryCta: string;
  secondaryCta: string;
  col1Photos: { src: string; alt: string }[];
  col2Photos: { src: string; alt: string }[];
  col3Photos: { src: string; alt: string }[];
}

export interface CampusStatItem {
  value: number;
  suffix: string;
  label: string;
  sublabel: string;
}

export interface StatsSectionOverride {
  kicker: string;
  heading: string;
  description: string;
  items: CampusStatItem[];
}

export interface PrincipalSectionOverride {
  kicker: string;
  name: string;
  role: string;
  institution: string;
  photo: string;
  phone: string;
  email: string;
  qualifications: string;
  previousRole: string;
  academicFocus: string;
  quote: string;
  fullMessage: string[];
}

export interface AboutSectionOverride {
  kicker: string;
  estBadge: string;
  headline: string;
  description: string;
  vision: string;
  mission: string;
  photoMain: string;
  photoSub1: string;
  photoSub2: string;
}

export interface ExploreCardOverride {
  id: string;
  kicker: string;
  title: string;
  desc: string;
  img: string;
}

export interface ExploreSectionOverride {
  kicker: string;
  heading: string;
  subtitle: string;
  cards: ExploreCardOverride[];
}

export interface FacilityCardOverride {
  id: string;
  kicker: string;
  title: string;
  desc: string;
  img: string;
  points: string[];
}

export interface FacilitiesSectionOverride {
  kicker: string;
  heading: string;
  subtitle: string;
  cards: FacilityCardOverride[];
}

export interface GallerySectionOverride {
  kicker: string;
  heading: string;
  subtitle: string;
  footerText: string;
  items: { src: string; caption: string }[];
}

export interface SectionsOverrideConfig {
  hero?: HeroSectionOverride;
  stats?: StatsSectionOverride;
  principal?: PrincipalSectionOverride;
  about?: AboutSectionOverride;
  explore?: ExploreSectionOverride;
  facilities?: FacilitiesSectionOverride;
  gallery?: GallerySectionOverride;
}

export interface ManagedDownloadDoc {
  id: string;
  category: 'Admissions' | 'School Info' | 'Scholarships' | 'Exams & Fees';
  title: string;
  tinyMeta: string;
  shortDesc: string;
  fileName: string;
  updatedLabel: string;
  officePhone: string;
  officeLabel: string;
  sections: { heading: string; lines: string[] }[];
  pdfUrl?: string;
  pdfSizeBytes?: number;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  source: string;
  subscribedAt: string;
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

const VALID_DOWNLOAD_CATEGORIES = new Set([
  'Admissions',
  'School Info',
  'Scholarships',
  'Exams & Fees',
]);

export function normalizeEmail(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  const clean = normalizeEmail(email);
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean) && clean.length <= 160;
}

export function validateAdminPassword(
  password: unknown
): { ok: true; value: string } | { ok: false; error: string } {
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

/**
 * Allows only safe http(s) URLs or app-relative asset/upload paths.
 * Rejects javascript:, data:, vbscript:, file:, protocol-relative //, etc.
 */
export function sanitizeMediaUrl(raw: unknown, maxLen = 500): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > maxLen) return '';
  if (/[\u0000-\u001F\s<>]/.test(trimmed)) return '';

  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//') || trimmed.includes('..')) return '';
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function validateUploadedImagePayload(body: Record<string, unknown>):
  | {
      ok: true;
      mimeType: 'image/png' | 'image/jpeg' | 'image/webp';
      ext: 'png' | 'jpg' | 'webp';
      buffer: Buffer;
      label: string;
    }
  | { ok: false; error: string } {
  const rawMime = typeof body.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';
  const rawData = typeof body.dataBase64 === 'string' ? body.dataBase64.trim() : '';
  const label = clampText(body.label || body.fileName, 80) || 'Campus Photo';

  if (!rawData) {
    return { ok: false, error: 'Image file data is required.' };
  }

  let effectiveMime = rawMime;
  let base64Body = rawData;
  const dataUriMatch = rawData.match(/^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=\s]+)$/i);
  if (dataUriMatch) {
    effectiveMime = dataUriMatch[1].toLowerCase();
    base64Body = dataUriMatch[2];
  }

  if (effectiveMime === 'image/jpg') effectiveMime = 'image/jpeg';

  if (effectiveMime !== 'image/png' && effectiveMime !== 'image/jpeg' && effectiveMime !== 'image/webp') {
    return { ok: false, error: 'Only PNG, JPG, and WebP images are permitted.' };
  }

  const cleanedBase64 = base64Body.replace(/\s+/g, '');
  if (!/^[A-Za-z0-9+/=]+$/.test(cleanedBase64)) {
    return { ok: false, error: 'Invalid base64 image encoding.' };
  }

  const buffer = Buffer.from(cleanedBase64, 'base64');
  const maxBytes = 2 * 1024 * 1024;
  if (buffer.length < 16) {
    return { ok: false, error: 'Uploaded file is empty or too small.' };
  }
  if (buffer.length > maxBytes) {
    return { ok: false, error: 'Image exceeds 2 MB maximum upload limit.' };
  }

  if (effectiveMime === 'image/png') {
    const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    const matches = sig.every((byte, idx) => buffer[idx] === byte);
    if (!matches) return { ok: false, error: 'File contents do not match PNG format.' };
    return { ok: true, mimeType: 'image/png', ext: 'png', buffer, label };
  }

  if (effectiveMime === 'image/jpeg') {
    const matches = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    if (!matches) return { ok: false, error: 'File contents do not match JPEG format.' };
    return { ok: true, mimeType: 'image/jpeg', ext: 'jpg', buffer, label };
  }

  const riff = buffer.subarray(0, 4).toString('ascii');
  const webp = buffer.subarray(8, 12).toString('ascii');
  if (riff !== 'RIFF' || webp !== 'WEBP') {
    return { ok: false, error: 'File contents do not match WebP format.' };
  }
  return { ok: true, mimeType: 'image/webp', ext: 'webp', buffer, label };
}

export function validateUploadedPdfPayload(body: Record<string, unknown>):
  | {
      ok: true;
      mimeType: 'application/pdf';
      buffer: Buffer;
      label: string;
      originalName: string;
    }
  | { ok: false; error: string } {
  const rawMime = typeof body.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';
  const rawData = typeof body.dataBase64 === 'string' ? body.dataBase64.trim() : '';
  const rawName = clampText(body.fileName, 120).replace(/[^a-zA-Z0-9._\-\s]/g, '').trim();
  const originalName = rawName
    ? rawName.toLowerCase().endsWith('.pdf')
      ? rawName.replace(/\s+/g, '-')
      : `${rawName.replace(/\s+/g, '-')}.pdf`
    : 'PSM-Document.pdf';
  const label = clampText(body.label || originalName.replace(/\.pdf$/i, ''), 90) || 'School Document';

  if (!rawData) {
    return { ok: false, error: 'PDF file data is required.' };
  }

  let effectiveMime = rawMime;
  let base64Body = rawData;
  const dataUriMatch = rawData.match(/^data:(application\/pdf);base64,([A-Za-z0-9+/=\s]+)$/i);
  if (dataUriMatch) {
    effectiveMime = dataUriMatch[1].toLowerCase();
    base64Body = dataUriMatch[2];
  }

  if (effectiveMime && effectiveMime !== 'application/pdf') {
    return { ok: false, error: 'Only PDF documents (.pdf) are permitted.' };
  }

  const cleanedBase64 = base64Body.replace(/\s+/g, '');
  if (!/^[A-Za-z0-9+/=]+$/.test(cleanedBase64)) {
    return { ok: false, error: 'Invalid base64 PDF encoding.' };
  }

  const buffer = Buffer.from(cleanedBase64, 'base64');
  const maxBytes = 10 * 1024 * 1024;
  if (buffer.length < 32) {
    return { ok: false, error: 'Uploaded PDF file is empty or too small.' };
  }
  if (buffer.length > maxBytes) {
    return { ok: false, error: 'PDF exceeds 10 MB maximum upload limit.' };
  }

  const header = buffer.subarray(0, 5).toString('ascii');
  if (header !== '%PDF-') {
    return { ok: false, error: 'File contents do not match a valid PDF document.' };
  }

  return { ok: true, mimeType: 'application/pdf', buffer, label, originalName };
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
  | 'sections'
  | 'resources'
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
  'sections',
  'resources',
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
      'sections',
      'resources',
      'departments',
      'faculty',
      'vacancies',
      'inquiries',
      'settings',
    ],
  },
  academic_editor: {
    label: 'Academic Coordinator',
    permissions: ['notices', 'events', 'sections', 'resources', 'departments', 'faculty'],
  },
  admissions_officer: {
    label: 'Admissions Desk',
    permissions: ['notices', 'admissions', 'resources', 'inquiries'],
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
  const qualifications =
    clampText(body.qualifications, 180) || 'Relevant Master/BS degree & teaching experience';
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

function sanitizePhotoList(raw: unknown, maxItems = 12): { src: string; alt: string }[] {
  if (!Array.isArray(raw)) return [];
  const items: { src: string; alt: string }[] = [];
  for (let i = 0; i < raw.length && items.length < maxItems; i++) {
    const entry = raw[i];
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;
    const src = sanitizeMediaUrl(obj.src);
    if (!src) continue;
    items.push({
      src,
      alt: clampText(obj.alt, 140) || 'PSM Campus Photo',
    });
  }
  return items;
}

export function validateSectionsOverridePayload(raw: unknown): SectionsOverrideConfig {
  if (!raw || typeof raw !== 'object') return {};
  const obj = raw as Record<string, unknown>;
  const out: SectionsOverrideConfig = {};

  if (obj.hero && typeof obj.hero === 'object') {
    const h = obj.hero as Record<string, unknown>;
    out.hero = {
      kicker: clampText(h.kicker, 120),
      headline: clampText(h.headline, 140),
      subtitle: clampText(h.subtitle, 320),
      primaryCta: clampText(h.primaryCta, 40),
      secondaryCta: clampText(h.secondaryCta, 40),
      col1Photos: sanitizePhotoList(h.col1Photos, 8),
      col2Photos: sanitizePhotoList(h.col2Photos, 8),
      col3Photos: sanitizePhotoList(h.col3Photos, 8),
    };
  }

  if (obj.stats && typeof obj.stats === 'object') {
    const s = obj.stats as Record<string, unknown>;
    const itemsRaw = Array.isArray(s.items) ? s.items : [];
    const items: CampusStatItem[] = [];
    for (let i = 0; i < itemsRaw.length && items.length < 8; i++) {
      const it = itemsRaw[i];
      if (!it || typeof it !== 'object') continue;
      const item = it as Record<string, unknown>;
      const valNum = Number(item.value);
      items.push({
        value: Number.isFinite(valNum) ? Math.max(0, Math.min(1000000, Math.round(valNum))) : 0,
        suffix: clampText(item.suffix, 8),
        label: clampText(item.label, 40),
        sublabel: clampText(item.sublabel, 60),
      });
    }
    out.stats = {
      kicker: clampText(s.kicker, 80),
      heading: clampText(s.heading, 80),
      description: clampText(s.description, 220),
      items,
    };
  }

  if (obj.principal && typeof obj.principal === 'object') {
    const p = obj.principal as Record<string, unknown>;
    const email = normalizeEmail(p.email);
    const msgRaw = Array.isArray(p.fullMessage) ? p.fullMessage : [];
    const fullMessage = msgRaw
      .filter((line): line is string => typeof line === 'string' && line.trim().length > 0)
      .slice(0, 8)
      .map((line) => line.trim().slice(0, 600));
    out.principal = {
      kicker: clampText(p.kicker, 80),
      name: clampText(p.name, 100),
      role: clampText(p.role, 100),
      institution: clampText(p.institution, 120),
      photo: sanitizeMediaUrl(p.photo),
      phone: clampText(p.phone, 40),
      email: email && isValidEmail(email) ? email : 'Principal@psm.edu.pk',
      qualifications: clampText(p.qualifications, 160),
      previousRole: clampText(p.previousRole, 180),
      academicFocus: clampText(p.academicFocus, 200),
      quote: clampText(p.quote, 360),
      fullMessage,
    };
  }

  if (obj.about && typeof obj.about === 'object') {
    const a = obj.about as Record<string, unknown>;
    out.about = {
      kicker: clampText(a.kicker, 80),
      estBadge: clampText(a.estBadge, 40),
      headline: clampText(a.headline, 140),
      description: clampText(a.description, 420),
      vision: clampText(a.vision, 360),
      mission: clampText(a.mission, 360),
      photoMain: sanitizeMediaUrl(a.photoMain),
      photoSub1: sanitizeMediaUrl(a.photoSub1),
      photoSub2: sanitizeMediaUrl(a.photoSub2),
    };
  }

  if (obj.explore && typeof obj.explore === 'object') {
    const ex = obj.explore as Record<string, unknown>;
    const rawCards = Array.isArray(ex.cards) ? ex.cards : [];
    const cards: ExploreCardOverride[] = [];
    for (let i = 0; i < rawCards.length && cards.length < 16; i++) {
      const c = rawCards[i];
      if (!c || typeof c !== 'object') continue;
      const card = c as Record<string, unknown>;
      const id = clampText(card.id, 64);
      if (!id) continue;
      cards.push({
        id,
        kicker: clampText(card.kicker, 60),
        title: clampText(card.title, 80),
        desc: clampText(card.desc, 220),
        img: sanitizeMediaUrl(card.img),
      });
    }
    out.explore = {
      kicker: clampText(ex.kicker, 80),
      heading: clampText(ex.heading, 80),
      subtitle: clampText(ex.subtitle, 220),
      cards,
    };
  }

  if (obj.facilities && typeof obj.facilities === 'object') {
    const f = obj.facilities as Record<string, unknown>;
    const rawCards = Array.isArray(f.cards) ? f.cards : [];
    const cards: FacilityCardOverride[] = [];
    for (let i = 0; i < rawCards.length && cards.length < 10; i++) {
      const c = rawCards[i];
      if (!c || typeof c !== 'object') continue;
      const card = c as Record<string, unknown>;
      const id = clampText(card.id, 48);
      if (!id) continue;
      const points = Array.isArray(card.points)
        ? card.points
            .filter((pt): pt is string => typeof pt === 'string' && pt.trim().length > 0)
            .slice(0, 6)
            .map((pt) => clampText(pt, 80))
        : [];
      cards.push({
        id,
        kicker: clampText(card.kicker, 60),
        title: clampText(card.title, 80),
        desc: clampText(card.desc, 220),
        img: sanitizeMediaUrl(card.img),
        points,
      });
    }
    out.facilities = {
      kicker: clampText(f.kicker, 80),
      heading: clampText(f.heading, 80),
      subtitle: clampText(f.subtitle, 220),
      cards,
    };
  }

  if (obj.gallery && typeof obj.gallery === 'object') {
    const g = obj.gallery as Record<string, unknown>;
    const rawItems = Array.isArray(g.items) ? g.items : [];
    const items: { src: string; caption: string }[] = [];
    for (let i = 0; i < rawItems.length && items.length < 24; i++) {
      const it = rawItems[i];
      if (!it || typeof it !== 'object') continue;
      const item = it as Record<string, unknown>;
      const src = sanitizeMediaUrl(item.src);
      if (!src) continue;
      items.push({
        src,
        caption: clampText(item.caption, 160) || 'Life at PSM Mirpurkhas',
      });
    }
    out.gallery = {
      kicker: clampText(g.kicker, 80),
      heading: clampText(g.heading, 80),
      subtitle: clampText(g.subtitle, 220),
      footerText: clampText(g.footerText, 260),
      items,
    };
  }

  return out;
}

export function validateDownloadDocPayload(
  body: Record<string, unknown>,
  fallbackId?: string
): { ok: true; doc: ManagedDownloadDoc } | { ok: false; error: string } {
  const title = clampText(body.title, 120);
  const shortDesc = clampText(body.shortDesc, 260);
  const tinyMeta = clampText(body.tinyMeta, 80) || 'Official circular';
  const rawCat = clampText(body.category, 32);
  const category = (
    VALID_DOWNLOAD_CATEGORIES.has(rawCat) ? rawCat : 'School Info'
  ) as ManagedDownloadDoc['category'];
  const updatedLabel = clampText(body.updatedLabel, 40) || 'Session 2026–27';
  const officePhone = clampText(body.officePhone, 40) || '+92 333 2684955';
  const officeLabel = clampText(body.officeLabel, 100) || 'Administration Office';
  const rawId = clampText(body.id, 64).toLowerCase().replace(/[^a-z0-9-_]/g, '-');
  const id = rawId || fallbackId || `doc-${Date.now()}`;
  const rawFileName = clampText(body.fileName, 120).replace(/[^a-zA-Z0-9._-]/g, '-');
  const fileName = rawFileName
    ? rawFileName.toLowerCase().endsWith('.pdf')
      ? rawFileName
      : `${rawFileName}.pdf`
    : `PSM-${id}.pdf`;

  if (!title) return { ok: false, error: 'Document title is required.' };
  if (!shortDesc) return { ok: false, error: 'Document summary is required.' };

  const sections: { heading: string; lines: string[] }[] = [];
  if (Array.isArray(body.sections)) {
    for (let i = 0; i < body.sections.length && sections.length < 6; i++) {
      const s = body.sections[i];
      if (!s || typeof s !== 'object') continue;
      const sec = s as Record<string, unknown>;
      const heading = clampText(sec.heading, 100);
      const lines = Array.isArray(sec.lines)
        ? sec.lines
            .filter((l): l is string => typeof l === 'string' && l.trim().length > 0)
            .slice(0, 12)
            .map((l) => clampText(l, 220))
        : [];
      if (heading && lines.length > 0) {
        sections.push({ heading, lines });
      }
    }
  }

  if (sections.length === 0) {
    sections.push({
      heading: 'Document Details',
      lines: [shortDesc, `Office: ${officeLabel} (${officePhone})`],
    });
  }

  const rawPdfUrl = sanitizeMediaUrl(body.pdfUrl, 500);
  const rawPdfSize = Number(body.pdfSizeBytes);
  const pdfSizeBytes =
    rawPdfUrl && Number.isFinite(rawPdfSize) && rawPdfSize > 0
      ? Math.min(20 * 1024 * 1024, Math.round(rawPdfSize))
      : undefined;

  return {
    ok: true,
    doc: {
      id,
      category,
      title,
      tinyMeta,
      shortDesc,
      fileName,
      updatedLabel,
      officePhone,
      officeLabel,
      sections,
      ...(rawPdfUrl ? { pdfUrl: rawPdfUrl } : {}),
      ...(pdfSizeBytes ? { pdfSizeBytes } : {}),
    },
  };
}

function sanitizeLandDonorList(raw: unknown, maxItems = 60): HeritageLandDonorRecord[] {
  if (!Array.isArray(raw)) return [];
  const items: HeritageLandDonorRecord[] = [];
  for (let i = 0; i < raw.length && items.length < maxItems; i++) {
    const entry = raw[i];
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;
    const name = clampText(obj.name, 120);
    const area = clampText(obj.area, 40);
    if (!name || !area) continue;
    items.push({
      name,
      area,
      location: clampText(obj.location, 80) || 'Mirpurkhas',
    });
  }
  return items;
}

function sanitizeMonetaryDonorList(raw: unknown, maxItems = 80): HeritageMonetaryDonorRecord[] {
  if (!Array.isArray(raw)) return [];
  const items: HeritageMonetaryDonorRecord[] = [];
  for (let i = 0; i < raw.length && items.length < maxItems; i++) {
    const entry = raw[i];
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;
    const name = clampText(obj.name, 120);
    const amount = clampText(obj.amount, 60);
    if (!name || !amount) continue;
    const note = clampText(obj.note, 120);
    items.push({
      name,
      amount,
      ...(note ? { note } : {}),
    });
  }
  return items;
}

export function validateHeritageOverridePayload(raw: unknown): HeritageOverrideConfig {
  if (!raw || typeof raw !== 'object') return {};
  const obj = raw as Record<string, unknown>;
  const out: HeritageOverrideConfig = {};

  if (obj.chairman && typeof obj.chairman === 'object') {
    const c = obj.chairman as Record<string, unknown>;
    const name = clampText(c.name, 100);
    const paragraphs = Array.isArray(c.paragraphs)
      ? c.paragraphs
          .filter((p): p is string => typeof p === 'string' && p.trim().length > 0)
          .slice(0, 10)
          .map((p) => p.trim().slice(0, 800))
      : [];
    if (name) {
      out.chairman = {
        name,
        role: clampText(c.role, 100) || 'Chairman, Board of Governors',
        office: clampText(c.office, 120) || 'Commissioner, Mirpurkhas Division',
        excerpt: clampText(c.excerpt, 420),
        paragraphs,
      };
    }
  }

  if (Array.isArray(obj.principals)) {
    const principals: HeritagePrincipalRecord[] = [];
    for (let i = 0; i < obj.principals.length && principals.length < 60; i++) {
      const entry = obj.principals[i];
      if (!entry || typeof entry !== 'object') continue;
      const p = entry as Record<string, unknown>;
      const name = clampText(p.name, 110);
      if (!name) continue;
      const srRaw = Number(p.sr);
      principals.push({
        sr: Number.isFinite(srRaw) && srRaw > 0 ? Math.min(999, Math.round(srRaw)) : principals.length + 1,
        name,
        from: clampText(p.from, 40) || '—',
        to: clampText(p.to, 40) || 'Present',
        duration: clampText(p.duration, 60) || '—',
        ...(Boolean(p.current) ? { current: true } : {}),
      });
    }
    out.principals = principals;
  }

  if (Array.isArray(obj.schoolLandDonors)) {
    out.schoolLandDonors = sanitizeLandDonorList(obj.schoolLandDonors);
  }
  if (Array.isArray(obj.agriLandDonors)) {
    out.agriLandDonors = sanitizeLandDonorList(obj.agriLandDonors);
  }
  if (Array.isArray(obj.cashDonors)) {
    out.cashDonors = sanitizeMonetaryDonorList(obj.cashDonors);
  }
  if (Array.isArray(obj.specialDonors)) {
    out.specialDonors = sanitizeMonetaryDonorList(obj.specialDonors);
  }

  if (Array.isArray(obj.managementTeam)) {
    const managementTeam: HeritageSmtMemberRecord[] = [];
    for (let i = 0; i < obj.managementTeam.length && managementTeam.length < 40; i++) {
      const entry = obj.managementTeam[i];
      if (!entry || typeof entry !== 'object') continue;
      const m = entry as Record<string, unknown>;
      const name = clampText(m.name, 110);
      if (!name) continue;
      const tier: HeritageSmtMemberRecord['tier'] =
        m.tier === 'executive' || m.tier === 'hod' ? m.tier : 'section';
      managementTeam.push({
        name,
        designation: clampText(m.designation, 80) || 'Member',
        unit: clampText(m.unit, 80) || 'Administration',
        responsibility: clampText(m.responsibility, 220) || 'Campus operations & leadership',
        tier,
      });
    }
    out.managementTeam = managementTeam;
  }

  return out;
}
