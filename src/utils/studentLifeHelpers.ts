export type PillarGroup = 'all' | 'sports-wellness' | 'clubs-academics' | 'campus-events';

export interface PillarGroupTab {
  key: PillarGroup;
  label: string;
}

export const PILLAR_GROUP_TABS: PillarGroupTab[] = [
  { key: 'all', label: 'All Pillars' },
  { key: 'sports-wellness', label: 'Sports & Care' },
  { key: 'clubs-academics', label: 'Clubs & Growth' },
  { key: 'campus-events', label: 'Campus & Events' },
];

const PILLAR_GROUP_MAP: Record<string, Exclude<PillarGroup, 'all'>> = {
  'sports-athletics': 'sports-wellness',
  'health-wellbeing': 'sports-wellness',
  'school-houses': 'sports-wellness',
  'clubs-societies': 'clubs-academics',
  'student-council': 'clubs-academics',
  'library-reading': 'clubs-academics',
  'competitions-olympiads': 'clubs-academics',
  'hostel-life': 'campus-events',
  'educational-tours': 'campus-events',
  'events-celebrations': 'campus-events',
};

const PILLAR_LABEL_MAP: Record<string, string> = {
  'sports-athletics': 'Athletics',
  'clubs-societies': 'Societies',
  'student-council': 'Leadership',
  'hostel-life': 'Residential',
  'library-reading': 'Reading',
  'educational-tours': 'Fieldwork',
  'competitions-olympiads': 'Olympiads',
  'events-celebrations': 'Annual Events',
  'health-wellbeing': 'Wellbeing',
  'school-houses': 'Inter-House',
};

export function getPillarGroup(id: string): Exclude<PillarGroup, 'all'> {
  return PILLAR_GROUP_MAP[id] ?? 'campus-events';
}

export function getPillarLabel(id: string): string {
  return PILLAR_LABEL_MAP[id] ?? 'Campus Life';
}

export function filterPillars<T extends { id: string }>(
  items: T[],
  group: PillarGroup
): T[] {
  if (group === 'all') return items;
  return items.filter((item) => getPillarGroup(item.id) === group);
}

export function countPillarsByGroup<T extends { id: string }>(
  items: T[]
): Record<PillarGroup, number> {
  const counts: Record<PillarGroup, number> = {
    all: items.length,
    'sports-wellness': 0,
    'clubs-academics': 0,
    'campus-events': 0,
  };
  for (const item of items) {
    counts[getPillarGroup(item.id)] += 1;
  }
  return counts;
}

/* Events Calendar helpers */
export type EventCategoryFilter = 'All' | 'Admissions' | 'Exhibitions' | 'Sports' | 'Ceremonies';

export const EVENT_CATEGORY_FILTERS: EventCategoryFilter[] = [
  'All',
  'Admissions',
  'Exhibitions',
  'Sports',
  'Ceremonies',
];

export interface FormattedEventDate {
  day: string;
  monthShort: string;
  year: string;
  weekday: string;
  full: string;
  monthIndex: number;
}

export function parseIsoDate(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]) - 1;
  const d = Number(match[3]);
  const dt = new Date(y, m, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m || dt.getDate() !== d) return null;
  return dt;
}

export function formatEventDate(iso: string): FormattedEventDate {
  const dt = parseIsoDate(iso);
  if (!dt) {
    return {
      day: '--',
      monthShort: 'TBD',
      year: '',
      weekday: '',
      full: iso || 'Date TBD',
      monthIndex: -1,
    };
  }
  return {
    day: String(dt.getDate()).padStart(2, '0'),
    monthShort: dt.toLocaleString('en-US', { month: 'short' }),
    year: String(dt.getFullYear()),
    weekday: dt.toLocaleString('en-US', { weekday: 'short' }),
    full: dt.toLocaleString('en-US', {
      weekday: 'short',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
    monthIndex: dt.getMonth(),
  };
}

export function matchesEventCategory(meta: string, filter: EventCategoryFilter): boolean {
  if (filter === 'All') return true;
  const m = (meta || '').toLowerCase();
  if (filter === 'Admissions') return m.includes('admission') || m.includes('session');
  if (filter === 'Exhibitions') return m.includes('exhibition') || m.includes('stream');
  if (filter === 'Sports') return m.includes('sport');
  if (filter === 'Ceremonies') return m.includes('ceremon') || m.includes('prize') || m.includes('day');
  return true;
}

export function sortEventsChronologically<T extends { date: string }>(events: T[]): T[] {
  return [...events].sort((a, b) => {
    const da = parseIsoDate(a.date)?.getTime() ?? Number.MAX_SAFE_INTEGER;
    const db = parseIsoDate(b.date)?.getTime() ?? Number.MAX_SAFE_INTEGER;
    return da - db;
  });
}

export function getMonthEventSummary<T extends { date: string }>(
  events: T[],
  year: number
): { month: number; label: string; count: number }[] {
  const counts = new Map<number, number>();
  for (const ev of events) {
    const dt = parseIsoDate(ev.date);
    if (!dt || dt.getFullYear() !== year) continue;
    counts.set(dt.getMonth(), (counts.get(dt.getMonth()) || 0) + 1);
  }
  return Array.from(counts.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([month, count]) => ({
      month,
      label: new Date(year, month, 1).toLocaleString('en-US', { month: 'short' }),
      count,
    }));
}
