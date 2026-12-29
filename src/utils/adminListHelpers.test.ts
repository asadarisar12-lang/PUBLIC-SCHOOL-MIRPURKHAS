import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFacultyCsv,
  escapeCsvCell,
  evaluatePasswordChecks,
  filterFacultyMembers,
} from './adminListHelpers';
import type { FacultyMember } from '../data/psmData';

const SAMPLE_FACULTY: FacultyMember[] = [
  {
    name: 'Prof. Imran Larik',
    designation: 'Principal',
    department: 'Administration',
    departmentSlug: 'administration',
    category: 'leadership',
    campus: 'Both',
    isHod: true,
    qualifications: 'BE-MUET, M.Ed',
  },
  {
    name: 'Ms. Sehar Aijaz',
    designation: 'Subject Specialist',
    department: 'Mathematics',
    departmentSlug: 'mathematics',
    category: 'specialist',
    campus: 'Senior',
  },
  {
    name: 'Mr. Ali Raza',
    designation: 'PST Teacher',
    department: 'Mathematics',
    departmentSlug: 'mathematics',
    category: 'primary',
    campus: 'Junior',
    extraRole: 'Science Club',
  },
];

test('filterFacultyMembers filters by department, campus, HOD, and search query', () => {
  assert.equal(filterFacultyMembers(SAMPLE_FACULTY, { departmentSlug: 'mathematics' }).length, 2);
  assert.equal(filterFacultyMembers(SAMPLE_FACULTY, { campus: 'Junior' }).length, 1);
  assert.equal(filterFacultyMembers(SAMPLE_FACULTY, { hodOnly: true }).length, 1);
  assert.equal(filterFacultyMembers(SAMPLE_FACULTY, { query: 'm.ed' }).length, 1);
  assert.equal(filterFacultyMembers(SAMPLE_FACULTY, { query: 'science club' }).length, 1);
  assert.equal(
    filterFacultyMembers(SAMPLE_FACULTY, { departmentSlug: 'mathematics', campus: 'Senior' })[0]
      .index,
    1
  );
});

test('escapeCsvCell neutralizes formula prefixes and escapes quotes', () => {
  assert.equal(escapeCsvCell('=CMD|calc'), `"'=CMD|calc"`);
  assert.equal(escapeCsvCell('Hello "World"'), `"Hello ""World"""`);
  assert.equal(escapeCsvCell('Line 1\nLine 2'), `"Line 1 Line 2"`);
});

test('buildFacultyCsv emits header and all faculty rows', () => {
  const csv = buildFacultyCsv(SAMPLE_FACULTY);
  const lines = csv.split('\n');
  assert.equal(lines.length, 4);
  assert.ok(lines[0].includes('"Department"'));
  assert.ok(lines[1].includes('"Prof. Imran Larik"'));
  assert.ok(lines[1].includes('"Yes"'));
});

test('evaluatePasswordChecks validates length, number, and confirmation', () => {
  assert.deepEqual(evaluatePasswordChecks('abc', 'abc'), {
    minLength: false,
    hasNumber: false,
    matchesConfirm: true,
    ready: false,
  });
  assert.deepEqual(evaluatePasswordChecks('Secret1', 'Secret2'), {
    minLength: true,
    hasNumber: true,
    matchesConfirm: false,
    ready: false,
  });
  assert.deepEqual(evaluatePasswordChecks('Secret1', 'Secret1'), {
    minLength: true,
    hasNumber: true,
    matchesConfirm: true,
    ready: true,
  });
});
