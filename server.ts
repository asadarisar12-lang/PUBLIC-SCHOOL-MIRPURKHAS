import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type NextFunction, type Request, type Response } from 'express';
import {
  ALL_ADMIN_PERMISSIONS,
  clampText,
  extractBearerToken,
  isValidEmail,
  normalizeEmail,
  sanitizePermissions,
  sanitizeRole,
  validateAdminPassword,
  validateDownloadDocPayload,
  validateFacultyPayload,
  validateHeritageOverridePayload,
  validateInquiryPayload,
  validateNoticePayload,
  validateSectionsOverridePayload,
  validateSiteControlsPayload,
  validateUploadedImagePayload,
  validateUploadedPdfPayload,
  validateVacancyPayload,
  type AdminPermission,
  type AdminRole,
  type HeritageOverrideConfig,
  type ManagedDownloadDoc,
  type NewsletterSubscriber,
  type SanitizedFacultyInput,
  type SanitizedNoticeInput,
  type SectionsOverrideConfig,
  type SiteControlsConfig,
  type UploadedDocumentRecord,
  type UploadedMediaRecord,
  type VacancyRecord,
} from './src/utils/adminAuthHelpers.ts';

interface AdminCredentialRecord {
  email: string;
  salt: string;
  passwordHash: string;
  updatedAt: string;
}

export interface StoredAdminUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  permissions: AdminPermission[];
  active: boolean;
  salt: string;
  passwordHash: string;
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

export interface StoredEventItem {
  title: string;
  meta: string;
  desc: string;
  date: string;
  status: 'published' | 'draft';
}

export interface StoredDepartmentOverride {
  scope?: string;
  desc?: string;
  published?: boolean;
}

interface AdminStoreData {
  adminCredential: AdminCredentialRecord | null;
  adminUsers: StoredAdminUser[];
  noticesOverride: SanitizedNoticeInput[] | null;
  admissionsOverride: Record<string, unknown> | null;
  eventsOverride: StoredEventItem[] | null;
  departmentOverrides: Record<string, StoredDepartmentOverride>;
  facultyOverride: SanitizedFacultyInput[] | null;
  vacanciesOverride: VacancyRecord[] | null;
  siteControls: SiteControlsConfig | null;
  sectionsOverride: SectionsOverrideConfig | null;
  heritageOverride: HeritageOverrideConfig | null;
  downloadsOverride: ManagedDownloadDoc[] | null;
  uploadedMedia: UploadedMediaRecord[];
  uploadedDocuments: UploadedDocumentRecord[];
  newsletterSubscribers: NewsletterSubscriber[];
  inquiries: InquiryRecord[];
  activityLog: ActivityLogEntry[];
}

const DEFAULT_STORE: AdminStoreData = {
  adminCredential: null,
  adminUsers: [],
  noticesOverride: null,
  admissionsOverride: null,
  eventsOverride: null,
  departmentOverrides: {},
  facultyOverride: null,
  vacanciesOverride: null,
  siteControls: null,
  sectionsOverride: null,
  heritageOverride: null,
  downloadsOverride: null,
  uploadedMedia: [],
  uploadedDocuments: [],
  newsletterSubscribers: [],
  inquiries: [],
  activityLog: [],
};

const isVercel = Boolean(process.env.VERCEL);
const DATA_DIR = process.env.PSM_DATA_DIR
  ? path.resolve(process.env.PSM_DATA_DIR)
  : isVercel
    ? path.resolve(os.tmpdir(), '.psm-data')
    : path.resolve(process.cwd(), '.psm-data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const DOCS_DIR = path.resolve(UPLOADS_DIR, 'docs');
const STORE_PATH = path.resolve(DATA_DIR, 'psm-admin-store.json');
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
if (isVercel && !process.env.SESSION_SECRET) {
  console.warn(
    'PSM server: SESSION_SECRET is not set on Vercel; issued login tokens will reset on cold starts.'
  );
}

const authAttempts = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const recent = (authAttempts.get(ip) || []).filter((ts) => now - ts < windowMs);
  if (recent.length >= 20) {
    authAttempts.set(ip, recent);
    return true;
  }
  recent.push(now);
  authAttempts.set(ip, recent);
  return false;
}

function readStore(): AdminStoreData {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      return {
        ...DEFAULT_STORE,
        adminUsers: [],
        departmentOverrides: {},
        uploadedMedia: [],
        newsletterSubscribers: [],
        inquiries: [],
        activityLog: [],
      };
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<AdminStoreData>;
    return {
      adminCredential: parsed.adminCredential ?? null,
      adminUsers: Array.isArray(parsed.adminUsers) ? parsed.adminUsers : [],
      noticesOverride: Array.isArray(parsed.noticesOverride) ? parsed.noticesOverride : null,
      admissionsOverride:
        parsed.admissionsOverride && typeof parsed.admissionsOverride === 'object'
          ? parsed.admissionsOverride
          : null,
      eventsOverride: Array.isArray(parsed.eventsOverride) ? parsed.eventsOverride : null,
      departmentOverrides:
        parsed.departmentOverrides && typeof parsed.departmentOverrides === 'object'
          ? parsed.departmentOverrides
          : {},
      facultyOverride: Array.isArray(parsed.facultyOverride) ? parsed.facultyOverride : null,
      vacanciesOverride: Array.isArray(parsed.vacanciesOverride) ? parsed.vacanciesOverride : null,
      siteControls:
        parsed.siteControls && typeof parsed.siteControls === 'object'
          ? parsed.siteControls
          : null,
      sectionsOverride:
        parsed.sectionsOverride && typeof parsed.sectionsOverride === 'object'
          ? parsed.sectionsOverride
          : null,
      heritageOverride:
        parsed.heritageOverride && typeof parsed.heritageOverride === 'object'
          ? parsed.heritageOverride
          : null,
      downloadsOverride: Array.isArray(parsed.downloadsOverride) ? parsed.downloadsOverride : null,
      uploadedMedia: Array.isArray(parsed.uploadedMedia) ? parsed.uploadedMedia : [],
      uploadedDocuments: Array.isArray(parsed.uploadedDocuments) ? parsed.uploadedDocuments : [],
      newsletterSubscribers: Array.isArray(parsed.newsletterSubscribers)
        ? parsed.newsletterSubscribers
        : [],
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      activityLog: Array.isArray(parsed.activityLog) ? parsed.activityLog : [],
    };
  } catch {
    return {
      ...DEFAULT_STORE,
      adminUsers: [],
      departmentOverrides: {},
      uploadedMedia: [],
      uploadedDocuments: [],
      newsletterSubscribers: [],
      inquiries: [],
      activityLog: [],
    };
  }
}

function writeStore(next: AdminStoreData): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(next, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function recordActivity(
  store: AdminStoreData,
  actorEmail: string,
  action: string,
  detail: string
): void {
  const entry: ActivityLogEntry = {
    id: `act-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    actorEmail,
    action: clampText(action, 60),
    detail: clampText(detail, 160),
    createdAt: new Date().toISOString(),
  };
  store.activityLog = [entry, ...store.activityLog].slice(0, 60);
}

function hashPassword(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function timingSafeEqualString(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function verifyScryptPassword(password: string, salt: string, passwordHash: string): boolean {
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(passwordHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function getExpectedAdminEmail(store: AdminStoreData): string {
  const envEmail = normalizeEmail(process.env.ADMIN_EMAIL);
  if (envEmail) return envEmail;
  if (store.adminCredential?.email) return normalizeEmail(store.adminCredential.email);
  return 'asadarisar12@gmail.com';
}

function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function signToken(email: string, isPrimary: boolean): string {
  const payloadObj = {
    sub: email,
    primary: isPrimary,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const payload = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): { sub: string; primary: boolean; exp: number } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: string;
      primary?: boolean;
      exp?: number;
    };
    if (!decoded.sub || !decoded.exp || Date.now() > decoded.exp) {
      return null;
    }
    return { sub: decoded.sub, primary: Boolean(decoded.primary), exp: decoded.exp };
  } catch {
    return null;
  }
}

export interface SessionAdminSummary {
  email: string;
  name: string;
  role: AdminRole;
  isPrimary: boolean;
  permissions: AdminPermission[];
}

interface AuthedRequest extends Request {
  adminSession?: SessionAdminSummary;
}

function sanitizeStoredAdminUser(user: StoredAdminUser) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    permissions: user.permissions,
    active: user.active,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    lastLoginAt: user.lastLoginAt,
  };
}

function resolveLiveAdminSession(
  store: AdminStoreData,
  email: string
): SessionAdminSummary | null {
  const expectedPrimary = getExpectedAdminEmail(store);
  const normalized = normalizeEmail(email);
  if (!normalized) return null;

  if (timingSafeEqualString(normalized, expectedPrimary)) {
    return {
      email: expectedPrimary,
      name: 'Primary Super Admin',
      role: 'super_admin',
      isPrimary: true,
      permissions: [...ALL_ADMIN_PERMISSIONS],
    };
  }

  const found = store.adminUsers.find(
    (u) => timingSafeEqualString(normalizeEmail(u.email), normalized) && u.active
  );
  if (!found) return null;

  return {
    email: found.email,
    name: found.name,
    role: found.role,
    isPrimary: false,
    permissions:
      found.role === 'super_admin'
        ? [...ALL_ADMIN_PERMISSIONS]
        : sanitizePermissions(found.permissions, found.role),
  };
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req.headers.authorization);
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const verified = verifyToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
    return;
  }

  const store = readStore();
  const liveSession = resolveLiveAdminSession(store, verified.sub);
  if (!liveSession) {
    res.status(403).json({ error: 'Your admin access has been suspended or revoked.' });
    return;
  }

  req.adminSession = liveSession;
  next();
}

function requirePermission(permission: AdminPermission) {
  return (req: AuthedRequest, res: Response, next: NextFunction): void => {
    const session = req.adminSession;
    if (!session) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!session.isPrimary && !session.permissions.includes(permission)) {
      res.status(403).json({
        error: `Access denied: your account does not have "${permission}" permission.`,
      });
      return;
    }
    next();
  };
}

function ensureStorageDirs(): void {
  try {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    fs.mkdirSync(DOCS_DIR, { recursive: true });
  } catch (err) {
    console.warn('PSM server: unable to initialize storage directories:', err);
  }
}

export function createApp(): express.Express {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16mb' }));

  ensureStorageDirs();

  // Serve real uploaded PDFs safely with strict filename check, containment check, and nosniff headers
  app.get('/uploads/docs/:filename', (req, res) => {
    const filename = String(req.params.filename || '').trim();
    if (!/^doc-[a-f0-9-]+\.pdf$/.test(filename)) {
      res.status(400).json({ error: 'Invalid document filename.' });
      return;
    }
    const resolvedPath = path.resolve(DOCS_DIR, filename);
    if (!resolvedPath.startsWith(DOCS_DIR + path.sep) || !fs.existsSync(resolvedPath)) {
      res.status(404).json({ error: 'Document not found.' });
      return;
    }
    const store = readStore();
    const record = store.uploadedDocuments.find((d) => d.filename === filename);
    const safeDownloadName = (record?.label || filename)
      .replace(/[^a-zA-Z0-9._\-\s]/g, '')
      .trim()
      .replace(/\s+/g, '-');
    const finalName = safeDownloadName
      ? safeDownloadName.toLowerCase().endsWith('.pdf')
        ? safeDownloadName
        : `${safeDownloadName}.pdf`
      : filename;
    const forceDownload = req.query.download === '1';

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader(
      'Content-Disposition',
      `${forceDownload ? 'attachment' : 'inline'}; filename="${finalName}"`
    );
    res.sendFile(resolvedPath);
  });

  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      fallthrough: true,
      maxAge: '1h',
    })
  );

  // 1. Public CMS bundle for live website hydration (never exposes PII or auth records)
  app.get('/api/cms/public', (_req, res) => {
    const store = readStore();
    res.json({
      noticesOverride: store.noticesOverride,
      admissionsOverride: store.admissionsOverride,
      eventsOverride: store.eventsOverride,
      departmentOverrides: store.departmentOverrides,
      facultyOverride: store.facultyOverride,
      vacanciesOverride: store.vacanciesOverride,
      siteControls: store.siteControls,
      sectionsOverride: store.sectionsOverride,
      heritageOverride: store.heritageOverride,
      downloadsOverride: store.downloadsOverride,
    });
  });

  // 2. Public Contact / Admission / Career Inquiry submission
  app.post('/api/public/inquiries', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(`inq:${clientIp}`)) {
      res.status(429).json({ error: 'Too many submissions. Please wait a few minutes.' });
      return;
    }
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const parsed = validateInquiryPayload(body);
    if (parsed.ok === false) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    const store = readStore();
    const record: InquiryRecord = {
      id: `inq-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      ...parsed.inquiry,
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    store.inquiries = [record, ...store.inquiries].slice(0, 250);
    writeStore(store);
    res.status(201).json({ ok: true, id: record.id });
  });

  // 2b. Public Newsletter Subscription capture
  app.post('/api/public/newsletter', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(`nl:${clientIp}`)) {
      res.status(429).json({ error: 'Too many requests. Please wait a few minutes.' });
      return;
    }
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const email = normalizeEmail(body.email);
    const source = clampText(body.source, 40) || 'psm-footer';
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const store = readStore();
    const existing = store.newsletterSubscribers.find((s) => normalizeEmail(s.email) === email);
    if (existing) {
      existing.subscribedAt = new Date().toISOString();
      writeStore(store);
      res.json({ ok: true, id: existing.id, alreadySubscribed: true });
      return;
    }

    const sub: NewsletterSubscriber = {
      id: `sub-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      email,
      source,
      subscribedAt: new Date().toISOString(),
    };
    store.newsletterSubscribers = [sub, ...store.newsletterSubscribers].slice(0, 1000);
    writeStore(store);
    res.status(201).json({ ok: true, id: sub.id });
  });

  // 3. Admin auth status (never returns hashes or passwords)
  app.get('/api/admin/auth-status', (_req, res) => {
    const store = readStore();
    const envPasscode = getEnvPasscode();
    const expectedEmail = getExpectedAdminEmail(store);
    const configured = Boolean(envPasscode || store.adminCredential);
    res.json({
      configured,
      envManaged: Boolean(envPasscode),
      expectedEmailHint: expectedEmail,
    });
  });

  // 4. First-run primary admin setup/claim
  app.post('/api/admin/claim', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(`auth:${clientIp}`)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a few minutes.' });
      return;
    }

    const store = readStore();
    const envPasscode = getEnvPasscode();
    if (envPasscode || store.adminCredential) {
      res.status(409).json({
        error: 'Admin account is already configured. Please log in with your Gmail and password.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const email = normalizeEmail(body.email);
    const expectedEmail = getExpectedAdminEmail(store);
    if (!isValidEmail(email) || email !== expectedEmail) {
      res.status(403).json({ error: `Admin setup is restricted to ${expectedEmail}.` });
      return;
    }

    const pwCheck = validateAdminPassword(body.password);
    if (pwCheck.ok === false) {
      res.status(400).json({ error: pwCheck.error });
      return;
    }

    const { salt, hash } = hashPassword(pwCheck.value);
    store.adminCredential = {
      email,
      salt,
      passwordHash: hash,
      updatedAt: new Date().toISOString(),
    };
    recordActivity(store, email, 'Account Activated', 'Primary Super Admin account claimed');
    writeStore(store);

    const token = signToken(email, true);
    res.status(201).json({
      token,
      admin: {
        email,
        name: 'Primary Super Admin',
        role: 'super_admin' as AdminRole,
        isPrimary: true,
        permissions: [...ALL_ADMIN_PERMISSIONS],
      },
    });
  });

  // 5. Multi-user Gmail + Password Admin Login (Primary + Delegated Admins)
  app.post('/api/admin/login', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(`auth:${clientIp}`)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait a few minutes.' });
      return;
    }

    const store = readStore();
    const envPasscode = getEnvPasscode();
    const expectedPrimaryEmail = getExpectedAdminEmail(store);
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const email = normalizeEmail(body.email);
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      res.status(400).json({ error: 'Please enter both Gmail address and password.' });
      return;
    }

    // Check primary admin first
    if (timingSafeEqualString(email, expectedPrimaryEmail)) {
      if (!envPasscode && !store.adminCredential) {
        res.status(412).json({
          error: 'Primary admin password has not been set yet. Complete initial setup first.',
        });
        return;
      }
      let passwordMatches = false;
      if (envPasscode) {
        passwordMatches = timingSafeEqualString(password, envPasscode);
      } else if (store.adminCredential) {
        passwordMatches = verifyScryptPassword(
          password,
          store.adminCredential.salt,
          store.adminCredential.passwordHash
        );
      }

      if (!passwordMatches) {
        res.status(401).json({ error: 'Invalid Gmail address or password.' });
        return;
      }

      const token = signToken(expectedPrimaryEmail, true);
      res.json({
        token,
        admin: {
          email: expectedPrimaryEmail,
          name: 'Primary Super Admin',
          role: 'super_admin' as AdminRole,
          isPrimary: true,
          permissions: [...ALL_ADMIN_PERMISSIONS],
        },
      });
      return;
    }

    // Check delegated admin accounts
    const delegated = store.adminUsers.find((u) =>
      timingSafeEqualString(normalizeEmail(u.email), email)
    );
    if (!delegated || !verifyScryptPassword(password, delegated.salt, delegated.passwordHash)) {
      res.status(401).json({ error: 'Invalid Gmail address or password.' });
      return;
    }

    if (!delegated.active) {
      res.status(403).json({
        error: 'This admin account is currently suspended. Contact the Super Admin.',
      });
      return;
    }

    delegated.lastLoginAt = new Date().toISOString();
    writeStore(store);

    const permissions =
      delegated.role === 'super_admin'
        ? [...ALL_ADMIN_PERMISSIONS]
        : sanitizePermissions(delegated.permissions, delegated.role);

    const token = signToken(delegated.email, false);
    res.json({
      token,
      admin: {
        email: delegated.email,
        name: delegated.name,
        role: delegated.role,
        isPrimary: false,
        permissions,
      },
    });
  });

  // 6. Session Check & Self Password Rotation
  app.get('/api/admin/session', requireAdmin, (req: AuthedRequest, res) => {
    const admin = req.adminSession!;
    res.json({
      authenticated: true,
      admin,
      envManaged: admin.isPrimary && Boolean(getEnvPasscode()),
    });
  });

  app.post('/api/admin/change-password', requireAdmin, (req: AuthedRequest, res) => {
    const admin = req.adminSession!;
    const envPasscode = getEnvPasscode();
    const store = readStore();
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';

    if (admin.isPrimary) {
      if (envPasscode) {
        res.status(400).json({
          error: 'Primary password is managed via server ADMIN_PASSCODE secret.',
        });
        return;
      }
      if (
        !store.adminCredential ||
        !verifyScryptPassword(
          currentPassword,
          store.adminCredential.salt,
          store.adminCredential.passwordHash
        )
      ) {
        res.status(401).json({ error: 'Current password is incorrect.' });
        return;
      }
      const pwCheck = validateAdminPassword(body.newPassword);
      if (pwCheck.ok === false) {
        res.status(400).json({ error: pwCheck.error });
        return;
      }
      const { salt, hash } = hashPassword(pwCheck.value);
      store.adminCredential = {
        email: store.adminCredential.email,
        salt,
        passwordHash: hash,
        updatedAt: new Date().toISOString(),
      };
      recordActivity(store, admin.email, 'Password Updated', 'Primary admin rotated password');
      writeStore(store);
      res.json({ ok: true });
      return;
    }

    const user = store.adminUsers.find((u) =>
      timingSafeEqualString(normalizeEmail(u.email), admin.email)
    );
    if (!user || !verifyScryptPassword(currentPassword, user.salt, user.passwordHash)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }
    const pwCheck = validateAdminPassword(body.newPassword);
    if (pwCheck.ok === false) {
      res.status(400).json({ error: pwCheck.error });
      return;
    }
    const { salt, hash } = hashPassword(pwCheck.value);
    user.salt = salt;
    user.passwordHash = hash;
    user.updatedAt = new Date().toISOString();
    recordActivity(store, admin.email, 'Password Updated', 'Delegated admin changed password');
    writeStore(store);
    res.json({ ok: true });
  });

  // 7. Protected Admin Dashboard Bundle
  app.get('/api/admin/dashboard', requireAdmin, (req: AuthedRequest, res) => {
    const admin = req.adminSession!;
    const store = readStore();
    const canSeeInquiries = admin.isPrimary || admin.permissions.includes('inquiries');
    const canSeeAccess = admin.isPrimary || admin.permissions.includes('access');
    const canSeeResources = admin.isPrimary || admin.permissions.includes('resources');
    const canSeeSections = admin.isPrimary || admin.permissions.includes('sections');

    const activeMedia = store.uploadedMedia.filter((m) => {
      if (!/^[a-zA-Z0-9_-]+\.(png|jpg|webp)$/.test(m.filename)) return false;
      const target = path.resolve(UPLOADS_DIR, m.filename);
      return target.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(target);
    });

    const activeDocuments = store.uploadedDocuments.filter((d) => {
      if (!/^doc-[a-f0-9-]+\.pdf$/.test(d.filename)) return false;
      const target = path.resolve(DOCS_DIR, d.filename);
      return target.startsWith(DOCS_DIR + path.sep) && fs.existsSync(target);
    });

    res.json({
      admin,
      noticesOverride: store.noticesOverride,
      admissionsOverride: store.admissionsOverride,
      eventsOverride: store.eventsOverride,
      departmentOverrides: store.departmentOverrides,
      facultyOverride: store.facultyOverride,
      vacanciesOverride: store.vacanciesOverride,
      siteControls: store.siteControls,
      sectionsOverride: store.sectionsOverride,
      heritageOverride: store.heritageOverride,
      downloadsOverride: store.downloadsOverride,
      uploadedMedia: canSeeSections ? activeMedia : [],
      uploadedDocuments: canSeeResources ? activeDocuments : [],
      newsletterSubscribers: canSeeResources ? store.newsletterSubscribers : [],
      inquiries: canSeeInquiries ? store.inquiries : [],
      adminUsers: canSeeAccess ? store.adminUsers.map(sanitizeStoredAdminUser) : [],
      activityLog: store.activityLog.slice(0, 30),
    });
  });

  // 8. Admin Access Control (User & Role Management — Super Admin only)
  app.post('/api/admin/users', requireAdmin, requirePermission('access'), (req: AuthedRequest, res) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const email = normalizeEmail(body.email);
    const name = clampText(body.name, 80);
    const role = sanitizeRole(body.role);
    const permissions = sanitizePermissions(body.permissions, role);

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid Gmail or email address.' });
      return;
    }
    if (!name) {
      res.status(400).json({ error: 'Staff member name is required.' });
      return;
    }
    const pwCheck = validateAdminPassword(body.password);
    if (pwCheck.ok === false) {
      res.status(400).json({ error: pwCheck.error });
      return;
    }

    const store = readStore();
    const primaryEmail = getExpectedAdminEmail(store);
    if (email === primaryEmail) {
      res.status(409).json({ error: 'Primary Super Admin already holds full access.' });
      return;
    }
    if (store.adminUsers.some((u) => normalizeEmail(u.email) === email)) {
      res.status(409).json({ error: 'An admin user with this email already exists.' });
      return;
    }

    const { salt, hash } = hashPassword(pwCheck.value);
    const now = new Date().toISOString();
    const created: StoredAdminUser = {
      id: `adm-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      email,
      name,
      role,
      permissions,
      active: body.active !== false,
      salt,
      passwordHash: hash,
      createdAt: now,
      updatedAt: now,
    };
    store.adminUsers = [created, ...store.adminUsers];
    recordActivity(store, req.adminSession!.email, 'Granted Admin Access', `${name} (${email}) · ${role}`);
    writeStore(store);
    res.status(201).json({ adminUsers: store.adminUsers.map(sanitizeStoredAdminUser) });
  });

  app.patch('/api/admin/users/:id', requireAdmin, requirePermission('access'), (req: AuthedRequest, res) => {
    const store = readStore();
    const target = store.adminUsers.find((u) => u.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Admin user not found.' });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    if (typeof body.name === 'string' && body.name.trim()) {
      target.name = clampText(body.name, 80);
    }
    if (typeof body.role === 'string') {
      target.role = sanitizeRole(body.role);
    }
    if (Array.isArray(body.permissions)) {
      target.permissions = sanitizePermissions(body.permissions, target.role);
    }
    if (typeof body.active === 'boolean') {
      target.active = body.active;
    }
    if (typeof body.newPassword === 'string' && body.newPassword.length > 0) {
      const pwCheck = validateAdminPassword(body.newPassword);
      if (pwCheck.ok === false) {
        res.status(400).json({ error: pwCheck.error });
        return;
      }
      const { salt, hash } = hashPassword(pwCheck.value);
      target.salt = salt;
      target.passwordHash = hash;
    }
    target.updatedAt = new Date().toISOString();
    recordActivity(
      store,
      req.adminSession!.email,
      'Updated Admin Access',
      `${target.email} (${target.active ? 'Active' : 'Suspended'})`
    );
    writeStore(store);
    res.json({ adminUsers: store.adminUsers.map(sanitizeStoredAdminUser) });
  });

  app.delete('/api/admin/users/:id', requireAdmin, requirePermission('access'), (req: AuthedRequest, res) => {
    const store = readStore();
    const target = store.adminUsers.find((u) => u.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Admin user not found.' });
      return;
    }
    store.adminUsers = store.adminUsers.filter((u) => u.id !== req.params.id);
    recordActivity(store, req.adminSession!.email, 'Revoked Admin Access', target.email);
    writeStore(store);
    res.json({ adminUsers: store.adminUsers.map(sanitizeStoredAdminUser) });
  });

  // 9. Notices Routes
  app.put('/api/admin/notices', requireAdmin, requirePermission('notices'), (req: AuthedRequest, res) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    if (!Array.isArray(body.notices)) {
      res.status(400).json({ error: 'Notices array is required.' });
      return;
    }
    const sanitized: SanitizedNoticeInput[] = [];
    for (let i = 0; i < body.notices.length && i < 60; i++) {
      const item = body.notices[i];
      if (!item || typeof item !== 'object') continue;
      const parsed = validateNoticePayload(item as Record<string, unknown>, `notice-${Date.now()}-${i}`);
      if (parsed.ok === false) {
        res.status(400).json({ error: parsed.error });
        return;
      }
      sanitized.push(parsed.notice);
    }

    const store = readStore();
    store.noticesOverride = sanitized;
    recordActivity(store, req.adminSession!.email, 'Updated Notices', `${sanitized.length} active items`);
    writeStore(store);
    res.json({ notices: sanitized });
  });

  app.delete('/api/admin/notices', requireAdmin, requirePermission('notices'), (req: AuthedRequest, res) => {
    const store = readStore();
    store.noticesOverride = null;
    recordActivity(store, req.adminSession!.email, 'Restored Default Notices', 'Reset circular overrides');
    writeStore(store);
    res.json({ ok: true });
  });

  // 10. Admissions Routes
  app.put('/api/admin/admissions', requireAdmin, requirePermission('admissions'), (req: AuthedRequest, res) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const cfg = body.config && typeof body.config === 'object' ? (body.config as Record<string, unknown>) : null;
    if (!cfg) {
      res.status(400).json({ error: 'Admissions config is required.' });
      return;
    }

    const nextConfig = {
      heading: clampText(cfg.heading, 120) || 'Admissions Open 2026–27',
      session: clampText(cfg.session, 40) || '2026–27',
      description: clampText(cfg.description, 320),
      classes: clampText(cfg.classes, 80) || 'Prep to Class XII',
      streams: clampText(cfg.streams, 160) || 'Pre-Medical, Pre-Engineering, Computer Science',
      dateApply: clampText(cfg.dateApply, 60),
      dateTest: clampText(cfg.dateTest, 60),
      dateInterview: clampText(cfg.dateInterview, 60),
      dateClasses: clampText(cfg.dateClasses, 60),
      contact: clampText(cfg.contact, 40) || '+92 333 7594174',
      logo: clampText(cfg.logo, 300),
      frequency:
        cfg.frequency === 'always' || cfg.frequency === 'manual' ? cfg.frequency : 'session',
      enabled: Boolean(cfg.enabled),
      verified: Boolean(cfg.verified),
    };

    const store = readStore();
    store.admissionsOverride = nextConfig;
    recordActivity(store, req.adminSession!.email, 'Updated Admissions', `${nextConfig.heading} (${nextConfig.session})`);
    writeStore(store);
    res.json({ config: nextConfig });
  });

  app.delete('/api/admin/admissions', requireAdmin, requirePermission('admissions'), (req: AuthedRequest, res) => {
    const store = readStore();
    store.admissionsOverride = null;
    recordActivity(store, req.adminSession!.email, 'Restored Default Admissions', 'Reset admissions config');
    writeStore(store);
    res.json({ ok: true });
  });

  // 11. Events Routes
  app.put('/api/admin/events', requireAdmin, requirePermission('events'), (req: AuthedRequest, res) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    if (!Array.isArray(body.events)) {
      res.status(400).json({ error: 'Events array is required.' });
      return;
    }
    const sanitized: StoredEventItem[] = [];
    for (let i = 0; i < body.events.length && i < 60; i++) {
      const ev = body.events[i];
      if (!ev || typeof ev !== 'object') continue;
      const obj = ev as Record<string, unknown>;
      const title = clampText(obj.title, 120);
      const desc = typeof obj.desc === 'string' ? obj.desc.trim().slice(0, 400) : '';
      if (!title || !desc) {
        res.status(400).json({ error: 'Each event requires a title and description.' });
        return;
      }
      sanitized.push({
        title,
        meta: clampText(obj.meta, 60) || 'Academic',
        desc,
        date: clampText(obj.date, 30) || '2026-04-01',
        status: obj.status === 'draft' ? 'draft' : 'published',
      });
    }

    const store = readStore();
    store.eventsOverride = sanitized;
    recordActivity(store, req.adminSession!.email, 'Updated Events Calendar', `${sanitized.length} events stored`);
    writeStore(store);
    res.json({ events: sanitized });
  });

  // 12. Confined Media Upload & Management Routes (Sections & Media)
  app.post('/api/admin/media/upload', requireAdmin, requirePermission('sections'), (req: AuthedRequest, res) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const parsed = validateUploadedImagePayload(body);
    if (parsed.ok === false) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    const safeFilename = `img-${crypto.randomUUID()}.${parsed.ext}`;
    const resolvedPath = path.resolve(UPLOADS_DIR, safeFilename);
    if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }

    fs.writeFileSync(resolvedPath, parsed.buffer);
    const record: UploadedMediaRecord = {
      filename: safeFilename,
      url: `/uploads/${safeFilename}`,
      label: parsed.label,
      mimeType: parsed.mimeType,
      sizeBytes: parsed.buffer.length,
      uploadedAt: new Date().toISOString(),
      uploadedBy: req.adminSession!.email,
    };

    const store = readStore();
    store.uploadedMedia = [record, ...store.uploadedMedia].slice(0, 80);
    recordActivity(store, req.adminSession!.email, 'Uploaded Campus Photo', record.label);
    writeStore(store);
    res.status(201).json({ item: record, uploadedMedia: store.uploadedMedia });
  });

  app.get('/api/admin/media', requireAdmin, requirePermission('sections'), (_req: AuthedRequest, res) => {
    const store = readStore();
    const activeMedia = store.uploadedMedia.filter((m) => {
      if (!/^[a-zA-Z0-9_-]+\.(png|jpg|webp)$/.test(m.filename)) return false;
      const target = path.resolve(UPLOADS_DIR, m.filename);
      return target.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(target);
    });
    res.json({ uploadedMedia: activeMedia });
  });

  app.delete('/api/admin/media/:filename', requireAdmin, requirePermission('sections'), (req: AuthedRequest, res) => {
    const filename = String(req.params.filename || '').trim();
    if (!/^[a-zA-Z0-9_-]+\.(png|jpg|webp)$/.test(filename)) {
      res.status(400).json({ error: 'Invalid filename.' });
      return;
    }
    const target = path.resolve(UPLOADS_DIR, filename);
    if (!target.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid file path.' });
      return;
    }
    if (fs.existsSync(target)) {
      fs.unlinkSync(target);
    }
    const store = readStore();
    store.uploadedMedia = store.uploadedMedia.filter((m) => m.filename !== filename);
    recordActivity(store, req.adminSession!.email, 'Deleted Campus Photo', filename);
    writeStore(store);
    res.json({ uploadedMedia: store.uploadedMedia });
  });

  // 12b. Section-by-Section Content & Pictures Override Routes
  app.put('/api/admin/sections', requireAdmin, requirePermission('sections'), (req: AuthedRequest, res) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    if (!body.sections || typeof body.sections !== 'object') {
      res.status(400).json({ error: 'Sections override object is required.' });
      return;
    }
    const sanitized = validateSectionsOverridePayload(body.sections);
    const store = readStore();
    store.sectionsOverride = sanitized;
    const keys = Object.keys(sanitized);
    recordActivity(
      store,
      req.adminSession!.email,
      'Updated Page Sections',
      keys.length ? `Updated: ${keys.join(', ')}` : 'Reset custom sections'
    );
    writeStore(store);
    res.json({ sectionsOverride: sanitized });
  });

  app.delete('/api/admin/sections', requireAdmin, requirePermission('sections'), (req: AuthedRequest, res) => {
    const store = readStore();
    store.sectionsOverride = null;
    recordActivity(store, req.adminSession!.email, 'Restored All Sections', 'Reset website sections to default');
    writeStore(store);
    res.json({ ok: true });
  });

  // 12b-2. Heritage & Records Override Routes (Chairman, Former Principals, Donors, SMT)
  app.put('/api/admin/heritage', requireAdmin, requirePermission('sections'), (req: AuthedRequest, res) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    if (!body.heritage || typeof body.heritage !== 'object') {
      res.status(400).json({ error: 'Heritage records object is required.' });
      return;
    }
    const sanitized = validateHeritageOverridePayload(body.heritage);
    const store = readStore();
    store.heritageOverride = sanitized;
    const keys = Object.keys(sanitized);
    recordActivity(
      store,
      req.adminSession!.email,
      'Updated Heritage & Records',
      keys.length ? `Updated: ${keys.join(', ')}` : 'Cleared custom heritage records'
    );
    writeStore(store);
    res.json({ heritageOverride: sanitized });
  });

  app.delete('/api/admin/heritage', requireAdmin, requirePermission('sections'), (req: AuthedRequest, res) => {
    const store = readStore();
    store.heritageOverride = null;
    recordActivity(store, req.adminSession!.email, 'Restored Heritage Defaults', 'Reset heritage & records to default');
    writeStore(store);
    res.json({ ok: true });
  });

  // 12c. Real PDF Document Uploads & Downloads Routes
  app.post('/api/admin/documents/upload', requireAdmin, requirePermission('resources'), (req: AuthedRequest, res) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const parsed = validateUploadedPdfPayload(body);
    if (parsed.ok === false) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    fs.mkdirSync(DOCS_DIR, { recursive: true });
    const safeFilename = `doc-${crypto.randomUUID()}.pdf`;
    const resolvedPath = path.resolve(DOCS_DIR, safeFilename);
    if (!resolvedPath.startsWith(DOCS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }

    fs.writeFileSync(resolvedPath, parsed.buffer);
    const record: UploadedDocumentRecord = {
      filename: safeFilename,
      url: `/uploads/docs/${safeFilename}`,
      label: parsed.label,
      mimeType: 'application/pdf',
      sizeBytes: parsed.buffer.length,
      uploadedAt: new Date().toISOString(),
      uploadedBy: req.adminSession!.email,
    };

    const store = readStore();
    store.uploadedDocuments = [record, ...store.uploadedDocuments].slice(0, 60);
    recordActivity(store, req.adminSession!.email, 'Uploaded School PDF', record.label);
    writeStore(store);
    res.status(201).json({ item: record, uploadedDocuments: store.uploadedDocuments });
  });

  app.get('/api/admin/documents', requireAdmin, requirePermission('resources'), (_req: AuthedRequest, res) => {
    const store = readStore();
    const activeDocuments = store.uploadedDocuments.filter((d) => {
      if (!/^doc-[a-f0-9-]+\.pdf$/.test(d.filename)) return false;
      const target = path.resolve(DOCS_DIR, d.filename);
      return target.startsWith(DOCS_DIR + path.sep) && fs.existsSync(target);
    });
    res.json({ uploadedDocuments: activeDocuments });
  });

  app.delete('/api/admin/documents/:filename', requireAdmin, requirePermission('resources'), (req: AuthedRequest, res) => {
    const filename = String(req.params.filename || '').trim();
    if (!/^doc-[a-f0-9-]+\.pdf$/.test(filename)) {
      res.status(400).json({ error: 'Invalid filename.' });
      return;
    }
    const target = path.resolve(DOCS_DIR, filename);
    if (!target.startsWith(DOCS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid file path.' });
      return;
    }
    if (fs.existsSync(target)) {
      fs.unlinkSync(target);
    }
    const store = readStore();
    store.uploadedDocuments = store.uploadedDocuments.filter((d) => d.filename !== filename);
    recordActivity(store, req.adminSession!.email, 'Deleted School PDF', filename);
    writeStore(store);
    res.json({ uploadedDocuments: store.uploadedDocuments });
  });

  // 12d. Downloads Documents & Newsletter Subscribers Routes
  app.put('/api/admin/downloads', requireAdmin, requirePermission('resources'), (req: AuthedRequest, res) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    if (!Array.isArray(body.downloads)) {
      res.status(400).json({ error: 'Downloads array is required.' });
      return;
    }
    const sanitized: ManagedDownloadDoc[] = [];
    for (let i = 0; i < body.downloads.length && i < 40; i++) {
      const item = body.downloads[i];
      if (!item || typeof item !== 'object') continue;
      const parsed = validateDownloadDocPayload(item as Record<string, unknown>, `doc-${Date.now()}-${i}`);
      if (parsed.ok === false) {
        res.status(400).json({ error: parsed.error });
        return;
      }
      sanitized.push(parsed.doc);
    }
    const store = readStore();
    store.downloadsOverride = sanitized;
    recordActivity(store, req.adminSession!.email, 'Updated Downloads Center', `${sanitized.length} official documents`);
    writeStore(store);
    res.json({ downloads: sanitized });
  });

  app.delete('/api/admin/downloads', requireAdmin, requirePermission('resources'), (req: AuthedRequest, res) => {
    const store = readStore();
    store.downloadsOverride = null;
    recordActivity(store, req.adminSession!.email, 'Restored Default Downloads', 'Reset downloads documents');
    writeStore(store);
    res.json({ ok: true });
  });

  app.delete('/api/admin/newsletter/:id', requireAdmin, requirePermission('resources'), (req: AuthedRequest, res) => {
    const store = readStore();
    store.newsletterSubscribers = store.newsletterSubscribers.filter((s) => s.id !== req.params.id);
    recordActivity(store, req.adminSession!.email, 'Removed Subscriber', req.params.id);
    writeStore(store);
    res.json({ newsletterSubscribers: store.newsletterSubscribers });
  });

  // 13. Departments Routes
  app.put('/api/admin/departments', requireAdmin, requirePermission('departments'), (req: AuthedRequest, res) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const rawMap =
      body.overrides && typeof body.overrides === 'object'
        ? (body.overrides as Record<string, unknown>)
        : null;
    if (!rawMap) {
      res.status(400).json({ error: 'Department overrides object required.' });
      return;
    }
    const sanitized: Record<string, StoredDepartmentOverride> = {};
    for (const [slug, val] of Object.entries(rawMap)) {
      const cleanSlug = clampText(slug, 64).toLowerCase().replace(/[^a-z0-9-]/g, '');
      if (!cleanSlug || !val || typeof val !== 'object') continue;
      const v = val as Record<string, unknown>;
      sanitized[cleanSlug] = {
        ...(typeof v.scope === 'string' && v.scope.trim()
          ? { scope: clampText(v.scope, 160) }
          : {}),
        ...(typeof v.desc === 'string' && v.desc.trim()
          ? { desc: clampText(v.desc, 400) }
          : {}),
        ...(typeof v.published === 'boolean' ? { published: v.published } : {}),
      };
    }

    const store = readStore();
    store.departmentOverrides = sanitized;
    recordActivity(store, req.adminSession!.email, 'Updated Departments', `${Object.keys(sanitized).length} overrides saved`);
    writeStore(store);
    res.json({ departmentOverrides: sanitized });
  });

  // 14. Faculty Directory CRUD Routes
  app.put('/api/admin/faculty', requireAdmin, requirePermission('faculty'), (req: AuthedRequest, res) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    if (!Array.isArray(body.faculty)) {
      res.status(400).json({ error: 'Faculty array is required.' });
      return;
    }

    const sanitized: SanitizedFacultyInput[] = [];
    for (let i = 0; i < body.faculty.length && i < 200; i++) {
      const item = body.faculty[i];
      if (!item || typeof item !== 'object') continue;
      const parsed = validateFacultyPayload(item as Record<string, unknown>);
      if (parsed.ok === false) {
        res.status(400).json({ error: parsed.error });
        return;
      }
      sanitized.push(parsed.member);
    }

    const store = readStore();
    store.facultyOverride = sanitized;
    recordActivity(store, req.adminSession!.email, 'Updated Faculty Directory', `${sanitized.length} staff members listed`);
    writeStore(store);
    res.json({ faculty: sanitized });
  });

  app.delete('/api/admin/faculty', requireAdmin, requirePermission('faculty'), (req: AuthedRequest, res) => {
    const store = readStore();
    store.facultyOverride = null;
    recordActivity(store, req.adminSession!.email, 'Restored Official Faculty', 'Reset directory to baseline');
    writeStore(store);
    res.json({ ok: true });
  });

  // 15. Careers & Vacancies CRUD Routes
  app.put('/api/admin/vacancies', requireAdmin, requirePermission('vacancies'), (req: AuthedRequest, res) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    if (!Array.isArray(body.vacancies)) {
      res.status(400).json({ error: 'Vacancies array is required.' });
      return;
    }
    const sanitized: VacancyRecord[] = [];
    for (let i = 0; i < body.vacancies.length && i < 50; i++) {
      const item = body.vacancies[i];
      if (!item || typeof item !== 'object') continue;
      const parsed = validateVacancyPayload(item as Record<string, unknown>, `vac-${Date.now()}-${i}`);
      if (parsed.ok === false) {
        res.status(400).json({ error: parsed.error });
        return;
      }
      sanitized.push(parsed.vacancy);
    }
    const store = readStore();
    store.vacanciesOverride = sanitized;
    recordActivity(store, req.adminSession!.email, 'Updated Job Vacancies', `${sanitized.filter((v) => v.active).length} active openings`);
    writeStore(store);
    res.json({ vacancies: sanitized });
  });

  app.delete('/api/admin/vacancies', requireAdmin, requirePermission('vacancies'), (req: AuthedRequest, res) => {
    const store = readStore();
    store.vacanciesOverride = null;
    recordActivity(store, req.adminSession!.email, 'Cleared Custom Vacancies', 'Reset job listings');
    writeStore(store);
    res.json({ ok: true });
  });

  // 16. Site Banner & Principal Controls Routes
  app.put('/api/admin/site-controls', requireAdmin, requirePermission('settings'), (req: AuthedRequest, res) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const cfg = body.controls && typeof body.controls === 'object' ? (body.controls as Record<string, unknown>) : null;
    if (!cfg) {
      res.status(400).json({ error: 'Site controls object required.' });
      return;
    }
    const next = validateSiteControlsPayload(cfg);
    const store = readStore();
    store.siteControls = next;
    recordActivity(
      store,
      req.adminSession!.email,
      'Updated Site Settings',
      next.bannerEnabled ? `Banner ON: ${next.bannerText || 'Active'}` : 'Principal & Banner Settings'
    );
    writeStore(store);
    res.json({ siteControls: next });
  });

  app.delete('/api/admin/site-controls', requireAdmin, requirePermission('settings'), (req: AuthedRequest, res) => {
    const store = readStore();
    store.siteControls = null;
    recordActivity(store, req.adminSession!.email, 'Restored Site Defaults', 'Reset banner and contact defaults');
    writeStore(store);
    res.json({ ok: true });
  });

  // 17. Inquiries Inbox Routes
  app.patch('/api/admin/inquiries/:id', requireAdmin, requirePermission('inquiries'), (req: AuthedRequest, res) => {
    const store = readStore();
    const target = store.inquiries.find((i) => i.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    target.status = body.status === 'reviewed' ? 'reviewed' : 'new';
    recordActivity(store, req.adminSession!.email, 'Updated Inquiry', `${target.name} marked ${target.status}`);
    writeStore(store);
    res.json({ inquiries: store.inquiries });
  });

  app.post('/api/admin/inquiries/clear-reviewed', requireAdmin, requirePermission('inquiries'), (req: AuthedRequest, res) => {
    const store = readStore();
    const before = store.inquiries.length;
    store.inquiries = store.inquiries.filter((i) => i.status !== 'reviewed');
    const removedCount = before - store.inquiries.length;
    recordActivity(store, req.adminSession!.email, 'Cleared Reviewed Inquiries', `${removedCount} archived`);
    writeStore(store);
    res.json({ inquiries: store.inquiries });
  });

  app.delete('/api/admin/inquiries/:id', requireAdmin, requirePermission('inquiries'), (req: AuthedRequest, res) => {
    const store = readStore();
    store.inquiries = store.inquiries.filter((i) => i.id !== req.params.id);
    recordActivity(store, req.adminSession!.email, 'Deleted Inquiry', req.params.id);
    writeStore(store);
    res.json({ inquiries: store.inquiries });
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  return app;
}

export const app = createApp();

async function startServer() {
  const serverApp = app;

  // Frontend serving (Vite dev middleware in development, built dist in production)
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    serverApp.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    serverApp.use(express.static(distDir));
    serverApp.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  serverApp.listen(port, '0.0.0.0', () => {
    console.log(`PSM server running on http://localhost:${port}`);
  });
}

const isDirectExecution = (() => {
  if (isVercel || !process.argv[1]) return false;
  try {
    return path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
})();

if (isDirectExecution) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}
