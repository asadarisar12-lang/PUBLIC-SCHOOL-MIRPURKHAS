import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_ADMIN_PERMISSIONS,
  extractBearerToken,
  isValidEmail,
  normalizeEmail,
  sanitizePermissions,
  validateAchieverPayload,
  validateAdminPassword,
  validateFacultyPayload,
  validateInquiryPayload,
  validateNoticePayload,
  validateSiteControlsPayload,
  validateVacancyPayload,
} from './adminAuthHelpers';

test('normalizeEmail and isValidEmail validate standard Gmail addresses', () => {
  assert.equal(normalizeEmail('  AsadArisar12@Gmail.com '), 'asadarisar12@gmail.com');
  assert.equal(isValidEmail('asadarisar12@gmail.com'), true);
  assert.equal(isValidEmail('bad-email'), false);
});

test('validateAdminPassword enforces minimum and maximum lengths', () => {
  assert.equal(validateAdminPassword('12345').ok, false);
  assert.equal(validateAdminPassword('Asad.0').ok, true);
});

test('extractBearerToken parses signed two-segment tokens and rejects malformed headers', () => {
  assert.equal(extractBearerToken('Bearer abc_123.xyz-456'), 'abc_123.xyz-456');
  assert.equal(extractBearerToken('Bearer invalid'), null);
  assert.equal(extractBearerToken('Basic abc.def'), null);
  assert.equal(extractBearerToken(undefined), null);
});

test('validateNoticePayload sanitizes fields and applies safe defaults', () => {
  const valid = validateNoticePayload({
    title: '  Midterm Schedule Released  ',
    summary: 'Exams start Monday morning across Senior Campus.',
    tag: 'Academic',
    status: 'Released',
    date: '15 Oct 2026',
    pinned: true,
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.notice.title, 'Midterm Schedule Released');
    assert.equal(valid.notice.pinned, true);
    assert.equal(valid.notice.status, 'Released');
  }

  const missingTitle = validateNoticePayload({ summary: 'Text only' });
  assert.equal(missingTitle.ok, false);
});

test('validateAchieverPayload and validateInquiryPayload reject incomplete submissions', () => {
  assert.equal(
    validateAchieverPayload({
      board: 'BISE',
      year: '2026',
      name: 'Ali Raza',
      fatherName: 'Muhammad Tariq',
      level: 'HSC-II',
      grade: 'A-1',
    }).ok,
    true
  );
  assert.equal(validateAchieverPayload({ name: 'Ali Raza' }).ok, false);

  assert.equal(
    validateInquiryPayload({
      name: 'Parent Name',
      phone: '+92 333 1112233',
      subject: 'Class VI Admission',
      message: 'Please confirm entry test registration timing.',
    }).ok,
    true
  );
  assert.equal(
    validateInquiryPayload({
      name: 'Parent Name',
      message: 'No contact details provided',
    }).ok,
    false
  );
});

test('sanitizePermissions prevents non-super-admin privilege escalation to access management', () => {
  const delegated = sanitizePermissions(['notices', 'faculty', 'access', 'unknown'], 'academic_editor');
  assert.deepEqual(delegated, ['notices', 'faculty']);
  const superPerms = sanitizePermissions(['notices'], 'super_admin');
  assert.equal(superPerms.length, ALL_ADMIN_PERMISSIONS.length);
  assert.equal(superPerms.includes('access'), true);
});

test('validateFacultyPayload and validateVacancyPayload enforce clean structure', () => {
  const facultyRes = validateFacultyPayload({
    name: '  Ms. Ayesha Khan ',
    designation: 'Lecturer Chemistry',
    department: 'Chemistry',
    departmentSlug: 'chemistry',
    category: 'specialist',
    campus: 'Senior',
    qualifications: 'M.Sc Chemistry',
    isHod: true,
  });
  assert.equal(facultyRes.ok, true);
  if (facultyRes.ok) {
    assert.equal(facultyRes.member.name, 'Ms. Ayesha Khan');
    assert.equal(facultyRes.member.isHod, true);
  }
  assert.equal(validateFacultyPayload({ name: 'Incomplete' }).ok, false);

  const vacRes = validateVacancyPayload({
    title: 'Physics Lecturer',
    department: 'Physics',
    wing: 'Senior',
    description: 'M.Sc Physics candidates with BISE/AKU-EB teaching experience.',
  });
  assert.equal(vacRes.ok, true);
  assert.equal(validateVacancyPayload({ title: 'Only Title' }).ok, false);

  const siteCfg = validateSiteControlsPayload({
    bannerEnabled: true,
    bannerText: 'Entry Test Admit Cards Ready',
    principalEmail: 'invalid-email',
  });
  assert.equal(siteCfg.bannerEnabled, true);
  assert.equal(siteCfg.principalEmail, 'Principal@psm.edu.pk');
});

