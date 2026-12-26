import assert from 'node:assert/strict';
import test from 'node:test';
import { buildSearchIndex, searchSiteIndex } from './siteSearch';

const SAMPLE_INDEX = buildSearchIndex({
  departments: [
    {
      slug: 'mathematics',
      name: 'Mathematics',
      desc: 'Problem solving and analytical reasoning.',
      scope: 'Class I–XII',
      img: '',
      published: true,
    },
    {
      slug: 'hidden-dept',
      name: 'Unpublished Dept',
      desc: 'Hidden.',
      scope: 'Test',
      img: '',
      published: false,
    },
  ],
  faculty: [
    {
      name: 'Prof. Engr. Imran Ahmed Larik',
      designation: 'Principal / Executive Head',
      department: 'Administration',
      departmentSlug: 'administration',
      category: 'leadership',
      campus: 'Both',
    },
    {
      name: 'Mr. Ali Hassan',
      designation: 'Subject Teacher',
      department: 'Physics',
      departmentSlug: 'physics',
      category: 'specialist',
      campus: 'Senior',
    },
  ],
  facilities: [
    {
      id: 'library',
      kicker: 'Reading & Study',
      title: 'Central Library',
      desc: 'Quiet study hall serving both campuses.',
      img: '',
      points: ['Senior & Junior access'],
    },
  ],
  labs: [
    {
      id: 'physics-lab',
      name: 'Physics Lab',
      assistant: 'Sadia Aftab',
      equipment: 'LCD projectors, optics & STEM kits',
    },
  ],
  hostels: [
    {
      name: 'Shah Abdul Latif Hostel',
      type: 'Boys House',
      desc: 'Study routine, mentorship & sports.',
    },
  ],
  studentLife: [
    {
      id: 'sports-athletics',
      title: 'Sports & Athletics',
      desc: '11 campus sports and tournaments.',
      img: '',
      span: '',
      h: '',
    },
  ],
  notices: [
    {
      id: 'adm-2026-27',
      tag: 'Admissions',
      date: '25 March 2026',
      title: 'Admissions 2026–27 Schedule',
      summary: 'Entry test and interviews schedule.',
      linkLabel: 'Read Notice',
      href: '#resources',
    },
  ],
});

test('buildSearchIndex skips unpublished departments and includes core data', () => {
  assert.equal(
    SAMPLE_INDEX.some((item) => item.id === 'dept-hidden-dept'),
    false
  );
  assert.equal(
    SAMPLE_INDEX.some((item) => item.title === 'Physics Lab'),
    true
  );
  assert.equal(
    SAMPLE_INDEX.some((item) => item.title === 'Shah Abdul Latif Hostel'),
    true
  );
});

test('empty query returns curated featured items on all tab', () => {
  const results = searchSiteIndex(SAMPLE_INDEX, '', 'all');
  assert.ok(results.length > 0);
  assert.ok(results.every((item) => item.featured === true));
});

test('multi-word search ranks exact title matches ahead of keyword matches', () => {
  const results = searchSiteIndex(SAMPLE_INDEX, 'physics lab', 'all');
  assert.equal(results[0]?.title, 'Physics Lab');
});

test('filterTab scopes results to the selected category', () => {
  const results = searchSiteIndex(SAMPLE_INDEX, 'ali', 'faculty');
  assert.equal(results.length, 1);
  assert.equal(results[0]?.title, 'Mr. Ali Hassan');
});

test('search matches lab assistants and faculty departments', () => {
  const assistantMatch = searchSiteIndex(SAMPLE_INDEX, 'Sadia Aftab', 'facility');
  assert.equal(assistantMatch[0]?.title, 'Physics Lab');

  const deptMatch = searchSiteIndex(SAMPLE_INDEX, 'Administration', 'faculty');
  assert.equal(deptMatch[0]?.title, 'Prof. Engr. Imran Ahmed Larik');
});
