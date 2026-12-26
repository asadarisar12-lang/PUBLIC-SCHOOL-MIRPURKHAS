export type XcubatorTrackKey = 'all' | 'robotics' | 'coding' | 'ai' | 'innovation';

export interface XcubatorFilterTab {
  key: Exclude<XcubatorTrackKey, 'innovation'>;
  label: string;
}

export const XCUBATOR_FILTER_TABS: XcubatorFilterTab[] = [
  { key: 'all', label: 'All Projects' },
  { key: 'robotics', label: 'Robotics' },
  { key: 'coding', label: 'Coding' },
  { key: 'ai', label: 'AI' },
];

export function matchesXcubatorTrack(
  category: string,
  track: XcubatorTrackKey
): boolean {
  if (track === 'all' || track === 'innovation') return true;
  const c = (category || '').toLowerCase();
  if (track === 'robotics') return c.includes('robot') || c.includes('engineer');
  if (track === 'coding') return c.includes('cod') || c.includes('software') || c.includes('web');
  if (track === 'ai') return c.includes('artificial') || c.includes('ai');
  return true;
}

export function cleanProjectCategory(category: string): string {
  return (category || 'Student Project').replace(/\s*\(demo\)\s*/gi, '').trim();
}

export function filterXcubatorProjects<T extends { cat: string; published?: boolean }>(
  projects: T[],
  track: XcubatorTrackKey
): T[] {
  return projects.filter(
    (p) => p.published !== false && matchesXcubatorTrack(p.cat, track)
  );
}
