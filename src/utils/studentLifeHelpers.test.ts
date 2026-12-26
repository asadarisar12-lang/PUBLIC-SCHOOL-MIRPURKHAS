import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countPillarsByGroup,
  filterPillars,
  formatEventDate,
  getMonthEventSummary,
  getPillarGroup,
  getPillarLabel,
  matchesEventCategory,
  sortEventsChronologically,
} from './studentLifeHelpers';

const FIXTURE = [
  { id: 'sports-athletics' },
  { id: 'clubs-societies' },
  { id: 'student-council' },
  { id: 'hostel-life' },
  { id: 'library-reading' },
  { id: 'educational-tours' },
  { id: 'competitions-olympiads' },
  { id: 'events-celebrations' },
  { id: 'health-wellbeing' },
  { id: 'school-houses' },
];

test('all 10 pillars map to balanced groups summing to 10', () => {
  const counts = countPillarsByGroup(FIXTURE);
  assert.equal(counts.all, 10);
  assert.equal(counts['sports-wellness'], 3);
  assert.equal(counts['clubs-academics'], 4);
  assert.equal(counts['campus-events'], 3);
});

test('filterPillars returns exact subsets for each group', () => {
  assert.equal(filterPillars(FIXTURE, 'all').length, 10);
  assert.deepEqual(
    filterPillars(FIXTURE, 'sports-wellness').map((x) => x.id),
    ['sports-athletics', 'health-wellbeing', 'school-houses']
  );
  assert.deepEqual(
    filterPillars(FIXTURE, 'campus-events').map((x) => x.id),
    ['hostel-life', 'educational-tours', 'events-celebrations']
  );
});

test('getPillarGroup and getPillarLabel provide safe fallbacks', () => {
  assert.equal(getPillarGroup('sports-athletics'), 'sports-wellness');
  assert.equal(getPillarGroup('unknown-id'), 'campus-events');
  assert.equal(getPillarLabel('school-houses'), 'Inter-House');
  assert.equal(getPillarLabel('unknown-id'), 'Campus Life');
});

test('formatEventDate parses valid ISO dates and falls back safely', () => {
  const parsed = formatEventDate('2026-03-15');
  assert.equal(parsed.day, '15');
  assert.equal(parsed.monthShort, 'Mar');
  assert.equal(parsed.year, '2026');
  assert.equal(parsed.monthIndex, 2);
  const bad = formatEventDate('not-a-date');
  assert.equal(bad.day, '--');
  assert.equal(bad.monthShort, 'TBD');
});

test('event filtering, chronological sort, and month summary work accurately', () => {
  const events = [
    { title: 'Prize Day', meta: 'Prize Distribution Ceremonies', date: '2026-04-10' },
    { title: 'Sports Day', meta: 'Sports Days', date: '2026-02-20' },
    { title: 'Entry Test', meta: 'Admissions', date: '2026-03-25' },
    { title: 'STREAM Expo', meta: 'Educational Exhibitions', date: '2026-03-15' },
  ];
  assert.deepEqual(
    sortEventsChronologically(events).map((e) => e.title),
    ['Sports Day', 'STREAM Expo', 'Entry Test', 'Prize Day']
  );
  assert.equal(matchesEventCategory('Admissions', 'Admissions'), true);
  assert.equal(matchesEventCategory('Educational Exhibitions', 'Exhibitions'), true);
  assert.equal(matchesEventCategory('Sports Days', 'Sports'), true);
  assert.equal(matchesEventCategory('School Ceremonies', 'Ceremonies'), true);
  assert.equal(matchesEventCategory('Sports Days', 'Admissions'), false);
  assert.deepEqual(getMonthEventSummary(events, 2026), [
    { month: 1, label: 'Feb', count: 1 },
    { month: 2, label: 'Mar', count: 2 },
    { month: 3, label: 'Apr', count: 1 },
  ]);
});
