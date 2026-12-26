import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cleanProjectCategory,
  filterXcubatorProjects,
  matchesXcubatorTrack,
} from './xcubatorHelpers';

const PROJECTS = [
  { title: 'Irrigation Bot', cat: 'Robotics & Engineering (Demo)', published: true },
  { title: 'Study Planner', cat: 'Coding & Software (Demo)', published: true },
  { title: 'AI Concept', cat: 'Artificial Intelligence (Demo)', published: true },
  { title: 'Draft Bot', cat: 'Robotics & Engineering', published: false },
];

test('matchesXcubatorTrack matches robotics, coding, ai, and fallback tracks', () => {
  assert.equal(matchesXcubatorTrack('Robotics & Engineering', 'robotics'), true);
  assert.equal(matchesXcubatorTrack('Coding & Software', 'coding'), true);
  assert.equal(matchesXcubatorTrack('Artificial Intelligence', 'ai'), true);
  assert.equal(matchesXcubatorTrack('Coding & Software', 'ai'), false);
  assert.equal(matchesXcubatorTrack('Anything', 'innovation'), true);
});

test('filterXcubatorProjects hides unpublished entries and filters by track', () => {
  assert.equal(filterXcubatorProjects(PROJECTS, 'all').length, 3);
  assert.deepEqual(
    filterXcubatorProjects(PROJECTS, 'robotics').map((p) => p.title),
    ['Irrigation Bot']
  );
  assert.deepEqual(
    filterXcubatorProjects(PROJECTS, 'coding').map((p) => p.title),
    ['Study Planner']
  );
});

test('cleanProjectCategory strips demo tag cleanly', () => {
  assert.equal(cleanProjectCategory('Robotics & Engineering (Demo)'), 'Robotics & Engineering');
  assert.equal(cleanProjectCategory('Artificial Intelligence'), 'Artificial Intelligence');
});
