import type { FacultyMember } from '../data/psmData';

export interface FacultyFilterCriteria {
  query?: string;
  departmentSlug?: string;
  campus?: 'All' | 'Senior' | 'Junior' | 'Both';
  hodOnly?: boolean;
}

export function filterFacultyMembers(
  faculty: FacultyMember[],
  criteria: FacultyFilterCriteria
): { member: FacultyMember; index: number }[] {
  const q = (criteria.query ?? '').trim().toLowerCase();
  const dept = criteria.departmentSlug ?? 'all';
  const campus = criteria.campus ?? 'All';
  const hodOnly = Boolean(criteria.hodOnly);

  return faculty
    .map((member, index) => ({ member, index }))
    .filter(({ member }) => {
      if (dept !== 'all' && member.departmentSlug !== dept) return false;
      if (campus !== 'All' && (member.campus ?? 'Both') !== campus) return false;
      if (hodOnly && !member.isHod) return false;
      if (!q) return true;
      return (
        member.name.toLowerCase().includes(q) ||
        member.department.toLowerCase().includes(q) ||
        member.designation.toLowerCase().includes(q) ||
        (member.qualifications ?? '').toLowerCase().includes(q) ||
        (member.extraRole ?? '').toLowerCase().includes(q)
      );
    });
}

export function escapeCsvCell(value: unknown): string {
  const raw = String(value ?? '').replace(/\r?\n/g, ' ');
  // Guard spreadsheet formula injection when opened in Excel/Sheets
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildFacultyCsv(faculty: FacultyMember[]): string {
  const header = [
    'Name',
    'Designation',
    'Department',
    'Campus Wing',
    'Role Group',
    'HOD',
    'Qualifications',
    'Additional Role',
  ];
  const rows = faculty.map((m) => [
    m.name,
    m.designation,
    m.department,
    m.campus ?? 'Both',
    m.category,
    m.isHod ? 'Yes' : 'No',
    m.qualifications ?? '',
    m.extraRole ?? '',
  ]);
  return [header, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n');
}

export interface PasswordChecks {
  minLength: boolean;
  hasNumber: boolean;
  matchesConfirm: boolean;
  ready: boolean;
}

export function evaluatePasswordChecks(nextPw: string, confirmPw: string): PasswordChecks {
  const minLength = nextPw.length >= 6;
  const hasNumber = /\d/.test(nextPw);
  const matchesConfirm = nextPw.length > 0 && nextPw === confirmPw;
  return {
    minLength,
    hasNumber,
    matchesConfirm,
    ready: minLength && matchesConfirm,
  };
}
