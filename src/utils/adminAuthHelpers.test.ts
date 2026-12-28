import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_ADMIN_PERMISSIONS,
  extractBearerToken,
  isValidEmail,
  normalizeEmail,
  sanitizeMediaUrl,
  sanitizePermissions,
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

test('High Achievers permission is completely retired from RBAC permissions', () => {
  assert.equal((ALL_ADMIN_PERMISSIONS as readonly string[]).includes('achievers'), false);
  assert.equal((ALL_ADMIN_PERMISSIONS as readonly string[]).includes('sections'), true);
  assert.equal((ALL_ADMIN_PERMISSIONS as readonly string[]).includes('resources'), true);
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

test('validateInquiryPayload rejects incomplete submissions', () => {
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
  const delegated = sanitizePermissions(
    ['notices', 'faculty', 'sections', 'access', 'achievers', 'unknown'],
    'academic_editor'
  );
  assert.deepEqual(delegated, ['notices', 'faculty', 'sections']);
  const superPerms = sanitizePermissions(['notices'], 'super_admin');
  assert.equal(superPerms.length, ALL_ADMIN_PERMISSIONS.length);
  assert.equal(superPerms.includes('access'), true);
});

test('sanitizeMediaUrl allows safe URLs/paths and blocks XSS/traversal schemes', () => {
  assert.equal(sanitizeMediaUrl('/uploads/campus.jpg'), '/uploads/campus.jpg');
  assert.equal(sanitizeMediaUrl('https://psm.edu.pk/photo.webp'), 'https://psm.edu.pk/photo.webp');
  assert.equal(sanitizeMediaUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeMediaUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(sanitizeMediaUrl('//evil.com/x.png'), '');
  assert.equal(sanitizeMediaUrl('/uploads/../../etc/passwd'), '');
});

test('validateUploadedImagePayload checks MIME allowlist and binary magic bytes', () => {
  const validPngBytes = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  ]);
  const res = validateUploadedImagePayload({
    mimeType: 'image/png',
    dataBase64: `data:image/png;base64,${validPngBytes.toString('base64')}`,
    label: 'Campus Yard',
  });
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.ext, 'png');
    assert.equal(res.label, 'Campus Yard');
  }

  const badSvg = validateUploadedImagePayload({
    mimeType: 'image/svg+xml',
    dataBase64: Buffer.from('<svg onload=alert(1)>').toString('base64'),
  });
  assert.equal(badSvg.ok, false);

  const spoofedPng = validateUploadedImagePayload({
    mimeType: 'image/png',
    dataBase64: Buffer.from('not-actually-a-png-file-payload').toString('base64'),
  });
  assert.equal(spoofedPng.ok, false);
});

test('validateSectionsOverridePayload sanitizes unsafe image URLs and preserves valid text', () => {
  const clean = validateSectionsOverridePayload({
    principal: {
      name: '  Prof. Engr. Imran Ahmed Larik ',
      role: 'Principal',
      institution: 'PSM Mirpurkhas',
      photo: 'javascript:alert(1)',
      phone: '+92 333 2684955',
      email: 'principal@psm.edu.pk',
      qualifications: 'BE MUET',
      previousRole: 'Public School Hyderabad',
      academicFocus: 'STEAM',
      quote: 'Holistic education for every child.',
      fullMessage: ['Paragraph one', 'Paragraph two'],
    },
    about: {
      kicker: 'ABOUT US',
      estBadge: 'EST. 1978',
      headline: 'Updated Headline',
      description: 'Updated description text.',
      vision: 'Vision text',
      mission: 'Mission text',
      photoMain: '/uploads/campus.jpg',
      photoSub1: '',
      photoSub2: 'https://psm.edu.pk/pic.jpg',
    },
  });

  assert.equal(clean.principal?.name, 'Prof. Engr. Imran Ahmed Larik');
  assert.equal(clean.principal?.photo, '');
  assert.equal(clean.about?.photoMain, '/uploads/campus.jpg');
  assert.equal(clean.about?.photoSub2, 'https://psm.edu.pk/pic.jpg');
});

test('validateFacultyPayload, validateVacancyPayload, validateSiteControlsPayload, and validateDownloadDocPayload enforce structure', () => {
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

  const docRes = validateDownloadDocPayload({
    category: 'Exams & Fees',
    title: 'Summer Camp Circular 2026',
    shortDesc: 'Timings and schedule for optional summer academic workshops.',
    pdfUrl: '/uploads/docs/doc-1234.pdf',
    pdfSizeBytes: 245760,
  });
  assert.equal(docRes.ok, true);
  if (docRes.ok) {
    assert.equal(docRes.doc.category, 'Exams & Fees');
    assert.ok(docRes.doc.fileName.endsWith('.pdf'));
    assert.equal(docRes.doc.pdfUrl, '/uploads/docs/doc-1234.pdf');
    assert.equal(docRes.doc.pdfSizeBytes, 245760);
  }

  const unsafeDoc = validateDownloadDocPayload({
    category: 'Admissions',
    title: 'Test Form',
    shortDesc: 'Checks unsafe URL rejection.',
    pdfUrl: 'javascript:alert(1)',
  });
  assert.equal(unsafeDoc.ok, true);
  if (unsafeDoc.ok) {
    assert.equal(unsafeDoc.doc.pdfUrl, undefined);
  }
});

test('validateUploadedPdfPayload checks PDF MIME allowlist and %PDF- magic header', () => {
  const validPdf = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n', 'ascii');
  const ok = validateUploadedPdfPayload({
    fileName: 'Admission Form 2026.pdf',
    mimeType: 'application/pdf',
    dataBase64: `data:application/pdf;base64,${validPdf.toString('base64')}`,
    label: 'Admission Form 2026',
  });
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.equal(ok.mimeType, 'application/pdf');
    assert.equal(ok.label, 'Admission Form 2026');
  }

  const spoofed = validateUploadedPdfPayload({
    fileName: 'fake.pdf',
    mimeType: 'application/pdf',
    dataBase64: Buffer.from('<html><script>alert(1)</script></html>padding-bytes').toString('base64'),
  });
  assert.equal(spoofed.ok, false);

  const wrongMime = validateUploadedPdfPayload({
    fileName: 'script.js',
    mimeType: 'application/javascript',
    dataBase64: validPdf.toString('base64'),
  });
  assert.equal(wrongMime.ok, false);
});

test('validateHeritageOverridePayload sanitizes Chairman, Principals, Donors, and SMT tiers', () => {
  const clean = validateHeritageOverridePayload({
    chairman: {
      name: '  Faisal Ahmed Uqaili ',
      role: 'Chairman, BoG',
      office: 'Commissioner, Mirpurkhas',
      excerpt: 'Welcome to PSM.',
      paragraphs: ['Para 1', '', 'Para 2'],
    },
    principals: [
      { sr: 17, name: 'Prof. Imran Larik', from: '02-05-2023', to: 'Present', duration: 'Current', current: true },
      { sr: 18, name: '', from: '2025', to: '2026', duration: '1 year' },
    ],
    schoolLandDonors: [
      { name: 'Mir Mohammad Khan', area: '26-00 Acres', location: 'Mirpurkhas' },
      { name: '', area: '1 Acre', location: 'Test' },
    ],
    cashDonors: [
      { name: 'SEF Grant', amount: 'Rs. 9M', note: '2024' },
    ],
    managementTeam: [
      { name: 'Prof. Imran', designation: 'Principal', unit: 'Executive', responsibility: 'Head', tier: 'executive' },
      { name: 'Mr. Ali', designation: 'Admin', unit: 'Office', responsibility: 'Records', tier: 'invalid-tier' },
    ],
  });

  assert.equal(clean.chairman?.name, 'Faisal Ahmed Uqaili');
  assert.deepEqual(clean.chairman?.paragraphs, ['Para 1', 'Para 2']);
  assert.equal(clean.principals?.length, 1);
  assert.equal(clean.principals?.[0].current, true);
  assert.equal(clean.schoolLandDonors?.length, 1);
  assert.equal(clean.cashDonors?.[0].amount, 'Rs. 9M');
  assert.equal(clean.managementTeam?.[0].tier, 'executive');
  assert.equal(clean.managementTeam?.[1].tier, 'section');
});
