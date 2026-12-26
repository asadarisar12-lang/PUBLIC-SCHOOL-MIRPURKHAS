import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Building2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  LayoutGrid,
  List,
  Phone,
  Search,
  Users,
  X,
} from 'lucide-react';
import {
  DEFAULT_DEPARTMENTS,
  FacultyCampus,
  FacultyCategory,
  FacultyMember,
  PSM_FACULTY_DIRECTORY,
} from '../data/psmData';
import { lockBodyScroll } from '../utils/scrollLock';
import { AnimatedStat, ScrollReveal } from './ScrollReveal';

interface FacultySectionProps {
  initialDepartmentSlug?: string;
  liveFaculty?: FacultyMember[] | null;
}

const CAMPUS_TABS: { id: 'all' | FacultyCampus; label: string }[] = [
  { id: 'all', label: 'All Campuses' },
  { id: 'Senior', label: 'Senior (VIII–XII)' },
  { id: 'Junior', label: 'Junior (Prep–VII)' },
];

function getInitials(name: string): string {
  const cleaned = name
    .replace(/^(Prof\.|Engr\.|Mrs\.|Ms\.|Mr\.|Dr\.)\s*/gi, '')
    .replace(/^(Prof\.|Engr\.|Mrs\.|Ms\.|Mr\.|Dr\.)\s*/gi, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getShortRole(member: FacultyMember): string {
  if (member.departmentSlug === 'administration') return 'Principal';
  if (member.departmentSlug === 'library') return 'Library Head';
  if (member.isHod) return 'Head of Department';
  const d = member.designation.toLowerCase();
  if (d.includes('coordinator')) return 'Coordinator';
  if (d.includes('lecturer')) return 'Lecturer';
  if (d.includes('pst')) return 'Primary Teacher';
  if (d.includes('est')) return 'Elementary Teacher';
  return 'Subject Specialist';
}

function getShortDept(dept: string): string {
  if (dept === 'Physical Education, Health & Sports Science') return 'Sports & PE';
  return dept;
}

function getWingLabel(member: FacultyMember): string {
  if (member.departmentSlug === 'administration') return 'Executive';
  if (member.departmentSlug === 'library') return 'Both Campuses';
  const combined = `${member.designation} ${member.extraRole || ''}`.toLowerCase();
  if (combined.includes('primary') || combined.includes('pst')) return 'Primary';
  if (combined.includes('elementary') || combined.includes('est')) return 'Elementary';
  if (combined.includes('lecturer')) return 'Higher Sec.';
  return 'Secondary';
}

function getCampusBadge(campus?: FacultyCampus): string {
  if (campus === 'Both') return 'Senior & Junior';
  if (campus === 'Senior') return 'Senior · VIII–XII';
  if (campus === 'Junior') return 'Junior · Prep–VII';
  return 'PSM Campus';
}

function extractPhone(extraRole?: string): string | null {
  if (!extraRole) return null;
  const match = extraRole.match(/\+92[\s\d]{9,14}/);
  return match ? match[0].trim() : null;
}

function getAvatarTone(member: FacultyMember): string {
  if (member.departmentSlug === 'administration') {
    return 'bg-gradient-to-br from-primary via-[#163B6B] to-accent text-white';
  }
  if (member.isHod) {
    return 'bg-gradient-to-br from-primary to-[#1D4ED8] text-white';
  }
  if (member.category === 'primary') {
    return 'bg-gradient-to-br from-accent to-[#0A5A34] text-white';
  }
  return 'bg-gradient-to-br from-[#2B4366] to-primary text-white';
}

function getDeptSummary(member: FacultyMember): string {
  if (member.departmentSlug === 'administration') {
    return 'Leads academic standards, faculty supervision, and campus governance from Prep to Class XII.';
  }
  if (member.departmentSlug === 'library') {
    return 'Manages the Central Library print collection, reference wings, and student study spaces across both campuses.';
  }
  if (member.departmentSlug === 'social-studies') {
    return 'Builds civic awareness, geography, history, and global understanding for Elementary Wing learners.';
  }
  const dept = DEFAULT_DEPARTMENTS.find((d) => d.slug === member.departmentSlug);
  return dept
    ? dept.desc
    : `Teaches and mentors students in ${member.department} at PSM Mirpurkhas.`;
}

export function FacultySection({
  initialDepartmentSlug = 'all',
  liveFaculty,
}: FacultySectionProps) {
  const facultyList = useMemo(
    () => (liveFaculty && liveFaculty.length > 0 ? liveFaculty : PSM_FACULTY_DIRECTORY),
    [liveFaculty]
  );

  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | FacultyCategory>('all');
  const [campusFilter, setCampusFilter] = useState<'all' | FacultyCampus>('all');
  const [deptFilter, setDeptFilter] = useState<string>(initialDepartmentSlug);
  const [groupMode, setGroupMode] = useState<'role' | 'department'>('role');
  const [selectedMember, setSelectedMember] = useState<FacultyMember | null>(null);
  const [closingModal, setClosingModal] = useState(false);

  useEffect(() => {
    setDeptFilter(initialDepartmentSlug || 'all');
  }, [initialDepartmentSlug]);

  const closeModalSmooth = useCallback(() => {
    if (closingModal) return;
    setClosingModal(true);
    window.setTimeout(() => {
      setClosingModal(false);
      setSelectedMember(null);
    }, 200);
  }, [closingModal]);

  const deptOptions = useMemo(() => {
    const map = new Map<string, { slug: string; name: string; count: number }>();
    facultyList.forEach((f) => {
      const existing = map.get(f.departmentSlug);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(f.departmentSlug, {
          slug: f.departmentSlug,
          name: getShortDept(f.department),
          count: 1,
        });
      }
    });
    return Array.from(map.values());
  }, [facultyList]);

  const roleTabs = useMemo(() => {
    const byCampus =
      campusFilter === 'all'
        ? facultyList
        : facultyList.filter((f) => f.campus === campusFilter || f.campus === 'Both');
    return [
      { id: 'all' as const, label: 'All', count: byCampus.length },
      {
        id: 'leadership' as const,
        label: 'Leadership',
        count: byCampus.filter((f) => f.category === 'leadership').length,
      },
      {
        id: 'specialist' as const,
        label: 'Specialists',
        count: byCampus.filter((f) => f.category === 'specialist').length,
      },
      {
        id: 'primary' as const,
        label: 'Primary',
        count: byCampus.filter((f) => f.category === 'primary').length,
      },
    ];
  }, [campusFilter, facultyList]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return facultyList.filter((f) => {
      if (roleFilter !== 'all' && f.category !== roleFilter) return false;
      if (campusFilter !== 'all' && f.campus !== campusFilter && f.campus !== 'Both') return false;
      if (deptFilter !== 'all' && f.departmentSlug !== deptFilter) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.designation.toLowerCase().includes(q) ||
        f.department.toLowerCase().includes(q) ||
        (f.extraRole ? f.extraRole.toLowerCase().includes(q) : false)
      );
    });
  }, [query, roleFilter, campusFilter, deptFilter, facultyList]);

  const showGroupedByRole =
    groupMode === 'role' &&
    roleFilter === 'all' &&
    deptFilter === 'all' &&
    query.trim() === '';

  const leadershipGroup = useMemo(
    () =>
      showGroupedByRole
        ? filtered.filter((m) => m.isHod || m.departmentSlug === 'administration')
        : [],
    [filtered, showGroupedByRole]
  );

  const facultyGroup = useMemo(
    () =>
      showGroupedByRole
        ? filtered.filter((m) => !m.isHod && m.departmentSlug !== 'administration')
        : filtered,
    [filtered, showGroupedByRole]
  );

  const departmentGroups = useMemo(() => {
    if (groupMode !== 'department') return [];
    const map = new Map<string, { slug: string; title: string; members: FacultyMember[] }>();
    filtered.forEach((m) => {
      const existing = map.get(m.departmentSlug);
      if (existing) {
        existing.members.push(m);
      } else {
        map.set(m.departmentSlug, {
          slug: m.departmentSlug,
          title: getShortDept(m.department),
          members: [m],
        });
      }
    });
    return Array.from(map.values());
  }, [filtered, groupMode]);

  const selectedIndex = useMemo(() => {
    if (!selectedMember) return -1;
    return filtered.findIndex(
      (f) => f.name === selectedMember.name && f.departmentSlug === selectedMember.departmentSlug
    );
  }, [selectedMember, filtered]);

  const goPrevMember = useCallback(() => {
    if (filtered.length <= 1 || selectedIndex === -1) return;
    setSelectedMember(filtered[(selectedIndex - 1 + filtered.length) % filtered.length]);
  }, [filtered, selectedIndex]);

  const goNextMember = useCallback(() => {
    if (filtered.length <= 1 || selectedIndex === -1) return;
    setSelectedMember(filtered[(selectedIndex + 1) % filtered.length]);
  }, [filtered, selectedIndex]);

  useEffect(() => {
    if (!selectedMember) return;
    const unlock = lockBodyScroll();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModalSmooth();
      if (e.key === 'ArrowLeft') goPrevMember();
      if (e.key === 'ArrowRight') goNextMember();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      unlock();
      window.removeEventListener('keydown', onKey);
    };
  }, [selectedMember, closeModalSmooth, goPrevMember, goNextMember]);

  const selectedColleagues = useMemo(() => {
    if (!selectedMember) return [];
    return facultyList.filter(
      (f) => f.departmentSlug === selectedMember.departmentSlug && f.name !== selectedMember.name
    );
  }, [selectedMember, facultyList]);

  const hodCount = facultyList.filter((f) => f.isHod).length;
  const hasFilters =
    Boolean(query.trim()) ||
    roleFilter !== 'all' ||
    campusFilter !== 'all' ||
    deptFilter !== 'all';

  const resetFilters = () => {
    setQuery('');
    setRoleFilter('all');
    setCampusFilter('all');
    setDeptFilter('all');
  };

  const renderCard = (member: FacultyMember, idx: number) => {
    const shortRole = getShortRole(member);
    const shortDept = getShortDept(member.department);
    const phone = extractPhone(member.extraRole);
    const isAdminOrHod = member.isHod || member.departmentSlug === 'administration';

    return (
      <article
        key={`${member.name}-${member.departmentSlug}`}
        role="button"
        tabIndex={0}
        onClick={() => setSelectedMember(member)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setSelectedMember(member);
          }
        }}
        style={{ animationDelay: `${Math.min(idx, 10) * 35}ms` }}
        className="psm-faculty-card-in psm-notice-card psm-cta-shine group rounded-2xl bg-surface-container border border-outline hover:border-primary/45 p-4 sm:p-5 flex items-center gap-3.5 cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        {/* Clean Initials Avatar with Subtle Hover Lift */}
        <div
          className={`relative w-12 h-12 sm:w-[54px] sm:h-[54px] rounded-2xl shrink-0 flex items-center justify-center font-display text-base sm:text-lg font-black shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1.2,0.36,1)] group-hover:scale-105 ${getAvatarTone(
            member
          )} ${
            isAdminOrHod
              ? 'ring-2 ring-accent/35 ring-offset-2 ring-offset-surface-container'
              : ''
          }`}
        >
          {getInitials(member.name)}
        </div>

        {/* Minimal 3-Line Scannable Info */}
        <div className="min-w-0 flex-1 flex flex-col gap-0.5">
          <h3 className="font-display text-[15px] sm:text-[15.5px] font-extrabold text-on-surface group-hover:text-primary transition-colors leading-snug">
            {member.name}
          </h3>
          <p className="font-body text-xs text-on-surface-variant truncate">
            {shortRole}
            {member.campus ? ` · ${member.campus === 'Both' ? 'All Wings' : member.campus}` : ''}
          </p>
          <p className="font-label text-[11.5px] font-semibold text-accent truncate mt-0.5">
            {shortDept}
          </p>
        </div>

        {/* Action Affordance: Direct Call or Open Profile */}
        {phone ? (
          <a
            href={`tel:${phone.replace(/[^\d+]/g, '')}`}
            onClick={(e) => e.stopPropagation()}
            aria-label={`Call ${member.name}`}
            className="ios-tap w-9 h-9 rounded-full bg-accent/10 border border-accent/25 text-accent hover:bg-accent hover:text-white flex items-center justify-center shrink-0 transition-colors"
          >
            <Phone className="w-3.5 h-3.5" />
          </a>
        ) : (
          <span className="w-8 h-8 rounded-full bg-surface border border-outline text-on-surface-variant group-hover:bg-primary group-hover:text-white group-hover:border-primary flex items-center justify-center shrink-0 transition-all duration-250">
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-250 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        )}
      </article>
    );
  };

  return (
    <section
      id="faculty-section"
      aria-label="PSM Faculty Directory"
      className="px-4 md:px-8 py-8 lg:py-12 bg-surface min-h-[75vh]"
    >
      <div className="max-w-[1180px] mx-auto flex flex-col gap-6">
        {/* Sleek Compact Hero Header */}
        <ScrollReveal
          variant="scale"
          className="relative overflow-hidden rounded-3xl bg-primary text-white px-6 py-7 sm:px-9 sm:py-8 shadow-[0_20px_48px_-24px_rgba(15,41,74,0.45)]"
        >
          <div
            className="psm-glow-primary pointer-events-none absolute -top-20 -right-14 w-64 h-64 rounded-full bg-accent/30 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex flex-col gap-1.5">
              <h1 className="font-display text-3xl sm:text-[40px] font-black leading-[1.06] tracking-[-0.5px]">
                Our Faculty
              </h1>
              <p className="font-body text-sm text-white/80">
                Verified Senior (VIII–XII) &amp; Junior (Prep–VII) campus teachers and heads.
              </p>
            </div>

            <div className="grid grid-cols-3 sm:flex items-center gap-2 sm:gap-3 shrink-0">
              <div className="rounded-2xl bg-white/10 border border-white/15 px-3 sm:px-4 py-2.5 text-center sm:min-w-[82px]">
                <span className="font-display text-lg sm:text-2xl font-black block leading-none tabular-nums">
                  <AnimatedStat target={facultyList.length} durationMs={900} />
                </span>
                <span className="font-label text-[10.5px] text-emerald-300 font-semibold mt-1 block">
                  Listed
                </span>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 px-3 sm:px-4 py-2.5 text-center sm:min-w-[82px]">
                <span className="font-display text-lg sm:text-2xl font-black block leading-none tabular-nums">
                  <AnimatedStat target={hodCount} durationMs={1050} />
                </span>
                <span className="font-label text-[10.5px] text-emerald-300 font-semibold mt-1 block">
                  HODs
                </span>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 px-3 sm:px-4 py-2.5 text-center sm:min-w-[82px]">
                <span className="font-display text-lg sm:text-2xl font-black block leading-none tabular-nums">
                  <AnimatedStat target={Math.max(120, facultyList.length)} suffix="+" durationMs={1200} />
                </span>
                <span className="font-label text-[10.5px] text-emerald-300 font-semibold mt-1 block">
                  Total Staff
                </span>
              </div>
            </div>
          </div>

          {/* Campus Switcher inside Hero */}
          <div className="relative z-10 mt-5 pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {CAMPUS_TABS.map((campus) => {
                const active = campusFilter === campus.id;
                return (
                  <button
                    key={campus.id}
                    type="button"
                    onClick={() => setCampusFilter(campus.id)}
                    className={`ios-tap inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white text-primary shadow-sm'
                        : 'bg-white/10 text-white border border-white/20 hover:bg-white/20'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>{campus.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/10 border border-white/15">
              <button
                type="button"
                onClick={() => setGroupMode('role')}
                aria-pressed={groupMode === 'role'}
                className={`ios-tap inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label text-[11.5px] font-semibold cursor-pointer ${
                  groupMode === 'role' ? 'bg-white text-primary' : 'text-white/85 hover:text-white'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>By Role</span>
              </button>
              <button
                type="button"
                onClick={() => setGroupMode('department')}
                aria-pressed={groupMode === 'department'}
                className={`ios-tap inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label text-[11.5px] font-semibold cursor-pointer ${
                  groupMode === 'department'
                    ? 'bg-white text-primary'
                    : 'text-white/85 hover:text-white'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>By Subject</span>
              </button>
            </div>
          </div>
        </ScrollReveal>

        {/* Clean Single-Row Filter & Search Bar */}
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-surface-variant/75 overflow-x-auto no-scrollbar self-start max-w-full">
              {roleTabs.map((tab) => {
                const active = roleFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRoleFilter(tab.id)}
                    className={`ios-tap shrink-0 whitespace-nowrap px-3.5 py-2 rounded-lg font-label text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 ${
                      active
                        ? 'bg-surface-container text-primary shadow-sm'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`text-[11px] tabular-nums ${
                        active ? 'text-accent font-bold' : 'opacity-65'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 lg:max-w-xl lg:justify-end">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search name, subject or role..."
                  aria-label="Search faculty"
                  className="w-full pl-10 pr-8 py-2 rounded-xl border border-outline bg-surface-container font-body text-sm text-on-surface focus:outline-none focus:border-primary transition-colors"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                aria-label="Filter by subject"
                className="sm:w-56 px-3.5 py-2 rounded-xl border border-outline bg-surface-container font-label text-xs font-semibold text-on-surface focus:outline-none focus:border-primary cursor-pointer"
              >
                <option value="all">All Subjects ({facultyList.length})</option>
                {deptOptions.map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.name} ({d.count})
                  </option>
                ))}
              </select>

              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="ios-tap shrink-0 px-3.5 py-2 rounded-xl bg-accent/10 text-accent font-label text-xs font-bold hover:bg-accent hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-on-surface-variant">
            <span className="tabular-nums">
              Showing <strong className="text-primary">{filtered.length}</strong> of{' '}
              {facultyList.length} listed faculty members
            </span>
            <span className="hidden sm:inline">
              Tap any card to view campus, qualifications &amp; colleagues.
            </span>
          </div>
        </div>

        {/* Clean Grouped / Filtered Animated Grid */}
        {filtered.length === 0 ? (
          <div className="bg-surface-container border border-outline rounded-2xl p-10 text-center flex flex-col items-center gap-3">
            <p className="font-body text-sm text-on-surface-variant">
              No teachers matched your search.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="ios-tap px-4 py-2 rounded-xl bg-primary text-white font-label text-xs font-semibold cursor-pointer"
            >
              Show All Faculty
            </button>
          </div>
        ) : groupMode === 'department' ? (
          <div
            key={`dept-${campusFilter}-${roleFilter}-${deptFilter}-${query}`}
            className="flex flex-col gap-7"
          >
            {departmentGroups.map((group) => (
              <div key={group.slug} className="flex flex-col gap-3">
                <div className="flex items-center justify-between px-0.5">
                  <h2 className="font-display text-base sm:text-lg font-extrabold text-primary inline-flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-accent" />
                    <span>{group.title}</span>
                  </h2>
                  <span className="font-label text-xs font-semibold text-on-surface-variant tabular-nums">
                    {group.members.length}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {group.members.map((member, idx) => renderCard(member, idx))}
                </div>
              </div>
            ))}
          </div>
        ) : showGroupedByRole ? (
          <div key={`role-${campusFilter}`} className="flex flex-col gap-7">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between px-0.5">
                <h2 className="font-display text-base sm:text-lg font-extrabold text-primary inline-flex items-center gap-2">
                  <Award className="w-4 h-4 text-accent" />
                  <span>Leadership &amp; Department Heads</span>
                </h2>
                <span className="font-label text-xs font-semibold text-on-surface-variant tabular-nums">
                  {leadershipGroup.length}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {leadershipGroup.map((member, idx) => renderCard(member, idx))}
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between px-0.5">
                <h2 className="font-display text-base sm:text-lg font-extrabold text-primary inline-flex items-center gap-2">
                  <Users className="w-4 h-4 text-accent" />
                  <span>Subject Specialists &amp; Teachers</span>
                </h2>
                <span className="font-label text-xs font-semibold text-on-surface-variant tabular-nums">
                  {facultyGroup.length}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {facultyGroup.map((member, idx) => renderCard(member, idx))}
              </div>
            </div>
          </div>
        ) : (
          <div
            key={`${roleFilter}-${campusFilter}-${deptFilter}-${query}`}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5"
          >
            {filtered.map((member, idx) => renderCard(member, idx))}
          </div>
        )}

        {/* Quiet Single-Line Office Contact */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-on-surface-variant">
          <span>Tap any phone icon to call directly, or tap a card for full details.</span>
          <a
            href="tel:+923332684955"
            className="inline-flex items-center gap-1.5 font-semibold text-primary hover:text-accent transition-colors tabular-nums whitespace-nowrap"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Principal Office: +92 333 2684955</span>
          </a>
        </div>
      </div>

      {/* Sleek Animated Faculty Profile Modal */}
      {selectedMember &&
        createPortal(
          (() => {
            const phone = extractPhone(selectedMember.extraRole);
            const canBrowse = filtered.length > 1 && selectedIndex !== -1;

            return (
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="faculty-modal-title"
                className={`${
                  closingModal ? 'adm-overlay-close' : 'adm-overlay-open'
                } fixed inset-0 z-[70] bg-[#091A32]/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5`}
                onClick={(e) => {
                  if (e.target === e.currentTarget) closeModalSmooth();
                }}
              >
                <article
                  key={`${selectedMember.name}-${selectedMember.departmentSlug}`}
                  className={`${
                    closingModal ? 'adm-card-close' : 'adm-card-open'
                  } relative w-full max-w-[540px] max-h-[90vh] overflow-y-auto rounded-3xl bg-surface-container border border-outline shadow-2xl flex flex-col`}
                >
                  {/* Clean Navy Header */}
                  <div className="relative bg-primary text-white p-6 sm:p-7 flex flex-col gap-4 overflow-hidden">
                    <div
                      className="pointer-events-none absolute -top-16 -right-12 w-48 h-48 rounded-full bg-accent/30 blur-3xl"
                      aria-hidden="true"
                    />
                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <span className="font-label text-[11px] font-semibold text-emerald-300 tracking-wide">
                        {getShortDept(selectedMember.department)} ·{' '}
                        {getCampusBadge(selectedMember.campus)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {canBrowse && (
                          <>
                            <button
                              type="button"
                              onClick={goPrevMember}
                              aria-label="Previous teacher"
                              className="ios-tap w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={goNextMember}
                              aria-label="Next teacher"
                              className="ios-tap w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={closeModalSmooth}
                          aria-label="Close profile"
                          className="ios-tap w-8 h-8 rounded-full bg-white/10 hover:bg-white hover:text-primary text-white flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="relative z-10 flex items-center gap-4">
                      <div
                        className={`w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl shrink-0 flex items-center justify-center font-display text-2xl font-black border-2 border-white/25 shadow-lg ${getAvatarTone(
                          selectedMember
                        )}`}
                      >
                        {getInitials(selectedMember.name)}
                      </div>
                      <div className="min-w-0">
                        <h2
                          id="faculty-modal-title"
                          className="font-display text-xl sm:text-2xl font-black leading-tight"
                        >
                          {selectedMember.name}
                        </h2>
                        <p className="font-body text-xs sm:text-sm text-white/80 mt-0.5 leading-snug">
                          {selectedMember.designation}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Scannable Body */}
                  <div className="p-6 sm:p-7 flex flex-col gap-5">
                    <dl className="grid grid-cols-3 gap-4 pb-4 border-b border-outline/80">
                      <div>
                        <dt className="font-label text-[11px] text-on-surface-variant">Subject</dt>
                        <dd className="font-display text-xs sm:text-sm font-bold text-primary mt-0.5 leading-snug">
                          {getShortDept(selectedMember.department)}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-label text-[11px] text-on-surface-variant">Wing</dt>
                        <dd className="font-display text-xs sm:text-sm font-bold text-primary mt-0.5">
                          {getWingLabel(selectedMember)}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-label text-[11px] text-on-surface-variant">Role</dt>
                        <dd className="font-display text-xs sm:text-sm font-bold text-accent mt-0.5 leading-snug">
                          {getShortRole(selectedMember)}
                        </dd>
                      </div>
                    </dl>

                    {selectedMember.qualifications && (
                      <div className="flex items-center gap-2.5 text-xs sm:text-sm text-primary font-semibold bg-surface border border-outline rounded-xl px-4 py-2.5">
                        <GraduationCap className="w-4 h-4 text-accent shrink-0" />
                        <span>{selectedMember.qualifications}</span>
                      </div>
                    )}

                    <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                      {getDeptSummary(selectedMember)}
                    </p>

                    {selectedMember.extraRole && (
                      <div className="rounded-2xl bg-accent/[0.08] border border-accent/25 px-4 py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <span className="font-label text-[10.5px] font-bold text-accent block">
                            Additional Role
                          </span>
                          <p className="font-body text-xs sm:text-sm font-semibold text-primary break-words">
                            {selectedMember.extraRole}
                          </p>
                        </div>
                        {phone && (
                          <a
                            href={`tel:${phone.replace(/[^\d+]/g, '')}`}
                            className="ios-tap shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-accent text-white font-label text-xs font-semibold whitespace-nowrap"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            <span>Call</span>
                          </a>
                        )}
                      </div>
                    )}

                    {selectedColleagues.length > 0 && (
                      <div className="flex flex-col gap-2.5 pt-1">
                        <span className="font-label text-[11px] font-semibold text-on-surface-variant">
                          Same Department ({selectedColleagues.length})
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {selectedColleagues.map((colleague) => (
                            <button
                              key={colleague.name}
                              type="button"
                              onClick={() => setSelectedMember(colleague)}
                              className="ios-tap group flex items-center gap-2.5 px-3 py-2 rounded-xl bg-surface border border-outline hover:border-primary/50 text-left cursor-pointer"
                            >
                              <span className="w-8 h-8 rounded-lg bg-primary text-white text-[10.5px] font-bold flex items-center justify-center shrink-0">
                                {getInitials(colleague.name)}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block font-label text-xs font-bold text-on-surface group-hover:text-primary truncate">
                                  {colleague.name}
                                </span>
                                <span className="block font-body text-[10.5px] text-on-surface-variant truncate">
                                  {getShortRole(colleague)}
                                </span>
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Clean Action Bar */}
                  <div className="px-6 sm:px-7 py-4 bg-surface border-t border-outline flex items-center justify-between gap-2">
                    <a
                      href={`tel:${(phone ?? '+923332684955').replace(/[^\d+]/g, '')}`}
                      className="ios-tap inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent text-white font-label text-xs font-semibold whitespace-nowrap"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>{phone ? 'Call Direct' : 'Call Office'}</span>
                    </a>

                    <button
                      type="button"
                      onClick={closeModalSmooth}
                      className="ios-tap px-5 py-2 rounded-xl bg-primary text-white font-label text-xs font-semibold cursor-pointer whitespace-nowrap"
                    >
                      Close
                    </button>
                  </div>
                </article>
              </div>
            );
          })(),
          document.body
        )}
    </section>
  );
}
