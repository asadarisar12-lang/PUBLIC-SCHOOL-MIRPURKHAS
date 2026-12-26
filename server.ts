import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import {
  ALL_ADMIN_PERMISSIONS,
  clampText,
  extractBearerToken,
  isValidEmail,
  normalizeEmail,
  sanitizePermissions,
  sanitizeRole,
  validateAchieverPayload,
  validateAdminPassword,
  validateFacultyPayload,
  validateInquiryPayload,
  validateNoticePayload,
  validateSiteControlsPayload,
  validateVacancyPayload,
  type AdminPermission,
  type AdminRole,
  type SanitizedAchieverInput,
  type SanitizedFacultyInput,
  type SanitizedNoticeInput,
  type SiteControlsConfig,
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
  customAchievers: SanitizedAchieverInput[];
  departmentOverrides: Record<string, StoredDepartmentOverride>;
  facultyOverride: SanitizedFacultyInput[] | null;
  vacanciesOverride: VacancyRecord[] | null;
  siteControls: SiteControlsConfig | null;
  inquiries: InquiryRecord[];
  activityLog: ActivityLogEntry[];
}

const DEFAULT_STORE: AdminStoreData = {
  adminCredential: null,
  adminUsers: [],
  noticesOverride: null,
  admissionsOverride: null,
  eventsOverride: null,
  customAchievers: [],
  departmentOverrides: {},
  facultyOverride: null,
  vacanciesOverride: null,
  siteControls: null,
  inquiries: [],
  activityLog: [],
};

const DATA_DIR = path.resolve(process.cwd(), '.psm-data');
const STORE_PATH = path.resolve(DATA_DIR, 'psm-admin-store.json');
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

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
        customAchievers: [],
        departmentOverrides: {},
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
      customAchievers: Array.isArray(parsed.customAchievers) ? parsed.customAchievers : [],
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
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      activityLog: Array.isArray(parsed.activityLog) ? parsed.activityLog : [],
    };
  } catch {
    return {
      ...DEFAULT_STORE,
      adminUsers: [],
      customAchievers: [],
      departmentOverrides: {},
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

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '512kb' }));

  // 1. Public CMS bundle for live website hydration (never exposes PII or auth records)
  app.get('/api/cms/public', (_req, res) => {
    const store = readStore();
    res.json({
      noticesOverride: store.noticesOverride,
      admissionsOverride: store.admissionsOverride,
      eventsOverride: store.eventsOverride,
      customAchievers: store.customAchievers,
      departmentOverrides: store.departmentOverrides,
      facultyOverride: store.facultyOverride,
      vacanciesOverride: store.vacanciesOverride,
      siteControls: store.siteControls,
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

    res.json({
      admin,
      noticesOverride: store.noticesOverride,
      admissionsOverride: store.admissionsOverride,
      eventsOverride: store.eventsOverride,
      customAchievers: store.customAchievers,
      departmentOverrides: store.departmentOverrides,
      facultyOverride: store.facultyOverride,
      vacanciesOverride: store.vacanciesOverride,
      siteControls: store.siteControls,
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

  // 12. High Achievers Routes
  app.post('/api/admin/achievers', requireAdmin, requirePermission('achievers'), (req: AuthedRequest, res) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const parsed = validateAchieverPayload(body);
    if (parsed.ok === false) {
      res.status(400).json({ error: parsed.error });
      return;
    }
    const store = readStore();
    store.customAchievers = [parsed.record, ...store.customAchievers].slice(0, 100);
    recordActivity(store, req.adminSession!.email, 'Added High Achiever', `${parsed.record.name} (${parsed.record.board})`);
    writeStore(store);
    res.status(201).json({ customAchievers: store.customAchievers });
  });

  app.delete('/api/admin/achievers/:index', requireAdmin, requirePermission('achievers'), (req: AuthedRequest, res) => {
    const idx = Number.parseInt(req.params.index, 10);
    const store = readStore();
    if (!Number.isFinite(idx) || idx < 0 || idx >= store.customAchievers.length) {
      res.status(404).json({ error: 'Achiever record not found.' });
      return;
    }
    const removed = store.customAchievers[idx];
    store.customAchievers = store.customAchievers.filter((_, i) => i !== idx);
    recordActivity(store, req.adminSession!.email, 'Removed High Achiever', removed?.name || 'Achiever entry');
    writeStore(store);
    res.json({ customAchievers: store.customAchievers });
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

  // Frontend serving (Vite dev middleware in development, built dist in production)
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`PSM server running on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
