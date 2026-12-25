import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { lockBodyScroll } from '../utils/scrollLock';
import {
  ArrowUpRight,
  Award,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  GraduationCap,
  Layers,
  Phone,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  DEFAULT_DEPARTMENTS,
  FacultyCategory,
  FacultyMember,
  PSM_CAMPUS_PHOTOS,
  PSM_FACULTY_DIRECTORY,
  PSM_IMAGES,
  PSM_SCHOOL_INFO,
} from '../data/psmData';
import { ResilientImage } from './ResilientImage';
import { AnimatedStat, ScrollReveal } from './ScrollReveal';

interface FacultySectionProps {
  initialDepartmentSlug?: string;
}

const ROLE_TABS: { id: 'all' | FacultyCategory; label: string }[] = [
  { id: 'all', label: 'All Published Faculty' },
  { id: 'leadership', label: 'Leadership & HODs' },
  { id: 'specialist', label: 'Coordinators & Specialists' },
  { id: 'primary', label: 'Elementary & Primary' },
];

const DEPT_BANNER_MAP: Record<string, string> = {
  administration: PSM_IMAGES.maingate,
  mathematics: PSM_IMAGES.academic1,
  'computer-science-it': PSM_CAMPUS_PHOTOS.roboticsLab,
  physics: PSM_IMAGES.visit,
  chemistry: PSM_IMAGES.academic2,
  biology: PSM_IMAGES.academic2,
  english: PSM_CAMPUS_PHOTOS.library,
  sindhi: PSM_CAMPUS_PHOTOS.hostel,
  urdu: PSM_CAMPUS_PHOTOS.library,
  'pakistan-studies': PSM_IMAGES.maingate,
  art: PSM_IMAGES.incubation,
  islamiyat: PSM_IMAGES.academic1,
  ethics: PSM_IMAGES.admissions,
  'physical-education': PSM_CAMPUS_PHOTOS.sportsGround,
  science: PSM_CAMPUS_PHOTOS.roboticsLab,
};

function getBannerForDept(slug: string): string {
  return DEPT_BANNER_MAP[slug] || PSM_IMAGES.maingate;
}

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

export function FacultySection({ initialDepartmentSlug = 'all' }: FacultySectionProps) {
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | FacultyCategory>('all');
  const [deptFilter, setDeptFilter] = useState<string>(initialDepartmentSlug);
  const [selectedMember, setSelectedMember] = useState<FacultyMember | null>(null);
  const [closingModal, setClosingModal] = useState(false);

  const closeModalSmooth = useCallback(() => {
    if (closingModal) return;
    setClosingModal(true);
    window.setTimeout(() => {
      setClosingModal(false);
      setSelectedMember(null);
    }, 220);
  }, [closingModal]);

  const deptOptions = useMemo(() => {
    const map = new Map<string, string>();
    PSM_FACULTY_DIRECTORY.forEach((f) => {
      if (!map.has(f.departmentSlug)) {
        map.set(f.departmentSlug, f.department);
      }
    });
    return Array.from(map.entries()).map(([slug, name]) => ({ slug, name }));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PSM_FACULTY_DIRECTORY.filter((f) => {
      if (roleFilter !== 'all' && f.category !== roleFilter) return false;
      if (deptFilter !== 'all' && f.departmentSlug !== deptFilter) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.designation.toLowerCase().includes(q) ||
        f.department.toLowerCase().includes(q) ||
        (f.extraRole && f.extraRole.toLowerCase().includes(q))
      );
    });
  }, [query, roleFilter, deptFilter]);

  const selectedIndex = useMemo(() => {
    if (!selectedMember) return -1;
    const idx = filtered.findIndex(
      (f) => f.name === selectedMember.name && f.departmentSlug === selectedMember.departmentSlug
    );
    return idx;
  }, [selectedMember, filtered]);

  const goPrevMember = useCallback(() => {
    if (filtered.length <= 1 || selectedIndex === -1) return;
    const prevIdx = (selectedIndex - 1 + filtered.length) % filtered.length;
    setSelectedMember(filtered[prevIdx]);
  }, [filtered, selectedIndex]);

  const goNextMember = useCallback(() => {
    if (filtered.length <= 1 || selectedIndex === -1) return;
    const nextIdx = (selectedIndex + 1) % filtered.length;
    setSelectedMember(filtered[nextIdx]);
  }, [filtered, selectedIndex]);

  useEffect(() => {
    if (!selectedMember) return;
    const unlock = lockBodyScroll();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModalSmooth();
      if (e.key === 'ArrowLeft') goPrevMember();
      if (e.key === 'ArrowRight') goNextMember();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      unlock();
      document.removeEventListener('keydown', onKey);
    };
  }, [selectedMember, closeModalSmooth, goPrevMember, goNextMember]);

  const getWingLabel = (member: FacultyMember) => {
    if (member.departmentSlug === 'administration') return 'Executive Office';
    const combined = `${member.designation} ${member.extraRole || ''}`.toLowerCase();
    if (combined.includes('primary') || combined.includes('pst')) return 'Primary Section';
    if (combined.includes('elementary') || combined.includes('est')) return 'Elementary Wing';
    if (combined.includes('lecturer')) return 'Higher Secondary';
    return 'Secondary & XII';
  };

  const getShortColleagueBadge = (member: FacultyMember) => {
    if (member.isHod) return 'HOD';
    if (member.designation.toLowerCase().includes('coordinator')) return 'Coord.';
    if (member.designation.toLowerCase().includes('pst')) return 'PST';
    if (member.designation.toLowerCase().includes('est')) return 'EST';
    return 'Faculty';
  };

  const getSubjectDetails = (member: FacultyMember) => {
    if (member.departmentSlug === 'administration') {
      return {
        label: 'Executive Leadership & School Governance',
        desc: 'Leads overall institutional strategy, academic standards, STREAM transformation, faculty supervision, and Board of Governors coordination.',
        scope: 'Oversees all Prep to Class XII academic wings, residential hostels, and 14 academic departments.',
      };
    }
    const dept = DEFAULT_DEPARTMENTS.find((d) => d.slug === member.departmentSlug);
    if (dept) {
      return {
        label: dept.name,
        desc: dept.desc,
        scope: dept.scope,
      };
    }
    return {
      label: member.department,
      desc: `Dedicated instruction and academic mentoring in ${member.department}.`,
      scope: 'Mir Sher Muhammad Khan Talpur Public School, Mirpurkhas.',
    };
  };

  const getRoleLevelLabel = (member: FacultyMember) => {
    if (member.departmentSlug === 'administration') return 'Executive Head';
    if (member.isHod) return 'Head of Department';
    if (member.category === 'leadership') return 'Section Coordinator & Leadership';
    if (member.category === 'primary') return 'Primary / Elementary Teacher';
    return 'Subject Specialist';
  };

  const selectedColleagues = useMemo(() => {
    if (!selectedMember) return [];
    return PSM_FACULTY_DIRECTORY.filter(
      (f) => f.departmentSlug === selectedMember.departmentSlug && f.name !== selectedMember.name
    );
  }, [selectedMember]);

  const hodCount = PSM_FACULTY_DIRECTORY.filter((f) => f.isHod).length;

  const extractPhone = (extraRole?: string) => {
    if (!extraRole) return null;
    const match = extraRole.match(/\+92[\s\d]{9,14}/);
    return match ? match[0].trim() : null;
  };

  return (
    <section
      id="faculty-section"
      aria-label="PSM Faculty Members Directory"
      className="px-4 md:px-8 py-12 lg:py-16 bg-surface min-h-[75vh]"
    >
      <div className="max-w-[1260px] mx-auto flex flex-col gap-8">
        {/* Animated Hero Header */}
        <ScrollReveal
          variant="scale"
          className="relative overflow-hidden rounded-[26px] bg-primary text-on-primary p-7 sm:p-10 shadow-[0_24px_60px_-24px_rgba(15,41,74,0.45)]"
        >
          <div
            className="psm-glow-primary pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-accent/35 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="psm-glow-secondary pointer-events-none absolute -bottom-24 left-12 w-72 h-72 rounded-full bg-[#1D4ED8]/30 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="flex flex-col gap-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 font-label text-[11px] uppercase tracking-[1.2px] text-emerald-300 font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>OFFICIAL STAFF DIRECTORY • SOURCE: PSM.EDU.PK</span>
              </span>
              <h1 className="font-display text-display-xl-mobile sm:text-[46px] font-black leading-[1.02] tracking-[-0.8px] uppercase">
                FACULTY MEMBERS
              </h1>
              <p className="font-body text-sm sm:text-base text-white/80 leading-relaxed">
                Dedicated educators, heads of departments, coordinators, and subject specialists
                guiding scholars across Primary, Elementary, Secondary, and Higher Secondary
                levels at Mir Sher Muhammad Khan Talpur Public School, Mirpurkhas.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div className="psm-card-lift bg-white/10 border border-white/15 backdrop-blur-sm rounded-2xl px-4 py-3 text-center min-w-[112px]">
                <span className="font-display text-2xl font-black block leading-none tabular-nums">
                  <AnimatedStat target={PSM_FACULTY_DIRECTORY.length} durationMs={1100} />
                </span>
                <span className="font-label text-[10px] uppercase tracking-[0.8px] text-emerald-300 font-semibold">
                  Listed Staff
                </span>
              </div>
              <div className="psm-card-lift bg-white/10 border border-white/15 backdrop-blur-sm rounded-2xl px-4 py-3 text-center min-w-[112px]">
                <span className="font-display text-2xl font-black block leading-none tabular-nums">
                  <AnimatedStat target={hodCount} durationMs={1250} />
                </span>
                <span className="font-label text-[10px] uppercase tracking-[0.8px] text-emerald-300 font-semibold">
                  HODs &amp; Heads
                </span>
              </div>
              <div className="psm-card-lift bg-white/10 border border-white/15 backdrop-blur-sm rounded-2xl px-4 py-3 text-center min-w-[112px]">
                <span className="font-display text-2xl font-black block leading-none tabular-nums">
                  <AnimatedStat target={120} suffix="+" durationMs={1400} />
                </span>
                <span className="font-label text-[10px] uppercase tracking-[0.8px] text-emerald-300 font-semibold">
                  Total Faculty
                </span>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Search & Filter Controls */}
        <div className="bg-surface-container border border-outline rounded-[22px] p-4 sm:p-5 flex flex-col gap-4 shadow-sm">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by teacher name, designation, or department..."
                className="w-full pl-10 pr-4 py-2.5 rounded-full border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary transition-colors"
              />
            </div>

            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              aria-label="Filter by Department"
              className="md:w-72 px-4 py-2.5 rounded-full border border-outline bg-surface font-label text-xs font-semibold text-on-surface focus:outline-none focus:border-primary cursor-pointer"
            >
              <option value="all">All Departments ({deptOptions.length})</option>
              {deptOptions.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {ROLE_TABS.map((tab) => {
              const active = roleFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRoleFilter(tab.id)}
                  className={`shrink-0 px-4 py-1.5 rounded-full font-label text-xs font-semibold whitespace-nowrap transition-all duration-250 cursor-pointer ${
                    active
                      ? 'bg-primary text-on-primary shadow-md scale-[1.02]'
                      : 'bg-surface border border-outline text-on-surface-variant hover:border-primary hover:text-primary'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Reset Filters Button (only when filtered) */}
        {(query || roleFilter !== 'all' || deptFilter !== 'all') && (
          <div className="flex items-center justify-end px-1">
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setRoleFilter('all');
                setDeptFilter('all');
              }}
              className="px-4 py-1.5 rounded-full border border-accent/40 bg-accent/10 font-label text-xs uppercase tracking-[0.8px] font-semibold text-accent hover:bg-accent hover:text-white transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Animated Faculty Cards Grid with Department Photography & Spinning Halo Avatars */}
        {filtered.length === 0 ? (
          <div className="bg-surface-container border border-outline rounded-[22px] p-10 text-center">
            <p className="font-body text-sm text-on-surface-variant">
              No faculty members match your current filters.
            </p>
          </div>
        ) : (
          <div
            key={`${roleFilter}-${deptFilter}-${query}`}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {filtered.map((member, idx) => {
              const banner = getBannerForDept(member.departmentSlug);
              return (
                <article
                  key={`${member.name}-${member.departmentSlug}`}
                  onClick={() => setSelectedMember(member)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedMember(member);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  style={{ animationDelay: `${Math.min(idx, 11) * 55}ms` }}
                  className="psm-faculty-card-in psm-cta-shine group relative h-full bg-surface-container border border-outline hover:border-[#1D4ED8]/60 rounded-[24px] overflow-hidden shadow-[0_10px_28px_-18px_rgba(15,41,74,0.16)] hover:shadow-[0_26px_54px_-16px_rgba(15,41,74,0.28)] hover:-translate-y-2 transition-all duration-400 flex flex-col cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  {/* Animated Top Accent Bar */}
                  <div
                    className="absolute top-0 left-0 right-0 z-20 h-1 bg-gradient-to-r from-primary via-[#1D4ED8] to-accent scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500"
                    aria-hidden="true"
                  />

                  {/* Department Campus Photo Header */}
                  <div className="relative h-28 w-full overflow-hidden bg-primary">
                    <ResilientImage
                      src={banner}
                      alt={`${member.department} — PSM Mirpurkhas`}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#091A32]/85 via-[#091A32]/35 to-transparent" />

                    {/* Top-Right Role Badge */}
                    <div className="absolute top-3 right-3 z-10">
                      {member.isHod ? (
                        <span className="psm-award-float inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-accent text-white font-label text-[10px] uppercase tracking-[0.7px] font-semibold shadow-md">
                          <Award className="w-3 h-3" />
                          <span>HOD / Head</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#091A32]/75 backdrop-blur-sm border border-white/20 text-white font-label text-[10px] uppercase tracking-[0.7px] font-semibold">
                          <GraduationCap className="w-3 h-3 text-emerald-300" />
                          <span>{member.category === 'primary' ? 'PST / EST' : 'Specialist'}</span>
                        </span>
                      )}
                    </div>

                    {/* Small PSM Crest Watermark */}
                    <div className="absolute top-3 left-3 z-10 w-8 h-8 rounded-full bg-white/95 p-0.5 shadow-sm overflow-hidden">
                      <ResilientImage
                        src={PSM_IMAGES.logo}
                        alt="PSM Crest"
                        className="w-full h-full object-contain rounded-full"
                      />
                    </div>
                  </div>

                  {/* Overlapping Avatar Medallion with Rotating Halo Ring */}
                  <div className="relative px-5 pb-5 pt-0 flex flex-col flex-1 gap-2.5">
                    <div className="-mt-9 mb-0.5 flex items-end justify-between gap-2">
                      <div className="relative w-[72px] h-[72px] flex items-center justify-center shrink-0">
                        {/* Rotating Gradient Ring */}
                        <div
                          className={`absolute inset-0 rounded-full p-[3px] transition-opacity duration-300 ${
                            member.isHod
                              ? 'psm-faculty-ring bg-[conic-gradient(from_0deg,#0F294A,#0E7C47,#1D4ED8,#0F294A)] opacity-100'
                              : 'bg-[conic-gradient(from_0deg,#1D4ED8,#0E7C47,#0F294A,#1D4ED8)] opacity-75 group-hover:opacity-100 group-hover:animate-spin'
                          }`}
                          aria-hidden="true"
                        />
                        {/* Inner Avatar Disc */}
                        <div
                          className={`relative z-10 w-[64px] h-[64px] rounded-full border-[3px] border-surface-container flex items-center justify-center font-display text-lg font-black text-white shadow-md transition-transform duration-300 group-hover:scale-105 ${
                            member.isHod
                              ? 'bg-gradient-to-br from-primary via-[#163B6B] to-accent'
                              : member.category === 'specialist'
                                ? 'bg-gradient-to-br from-[#1D4ED8] to-primary'
                                : 'bg-gradient-to-br from-accent to-[#095933]'
                          }`}
                        >
                          {getInitials(member.name)}
                        </div>
                      </div>

                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-surface border border-outline text-primary group-hover:bg-primary group-hover:text-white group-hover:border-primary transition-all duration-300 shrink-0 mb-1">
                        <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>

                    <div className="flex flex-col gap-1">
                      <h2 className="font-display text-[18px] font-extrabold text-on-surface group-hover:text-primary transition-colors leading-snug">
                        {member.name}
                      </h2>
                      <p className="font-body text-xs sm:text-[13px] font-medium text-on-surface-variant leading-snug">
                        {member.designation}
                      </p>
                    </div>

                    <div className="mt-0.5 rounded-2xl bg-gradient-to-r from-primary/[0.06] via-[#1D4ED8]/[0.06] to-accent/[0.08] border border-primary/15 px-3 py-2 flex items-start gap-2 group-hover:border-accent/40 transition-colors">
                      <BookOpen className="w-3.5 h-3.5 text-accent shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <span className="block font-label text-[9.5px] uppercase tracking-[0.8px] text-on-surface-variant font-semibold">
                          Subject / Area
                        </span>
                        <span className="block font-label text-xs font-bold text-primary leading-snug">
                          {member.department}
                        </span>
                      </div>
                    </div>

                    {member.extraRole && (
                      <p className="mt-auto pt-2.5 border-t border-outline/75 font-label text-[11px] font-semibold text-accent">
                        {member.extraRole}
                      </p>
                    )}

                    <div
                      className={`${member.extraRole ? '' : 'mt-auto '}pt-2 flex items-center justify-between text-[11px] font-label font-semibold text-[#1D4ED8] opacity-85 group-hover:opacity-100`}
                    >
                      <span>Click to view full details</span>
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Source & Photo Transparency Note */}
        <div className="bg-surface-container border border-outline rounded-[22px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="font-body text-xs sm:text-sm text-on-surface-variant leading-relaxed">
            Each faculty card features campus photography matched to their department at{' '}
            <strong className="text-on-surface">PSM Mirpurkhas</strong>. To schedule a meeting or
            inquire about any of the 120+ faculty members, please contact the Principal&apos;s
            Office directly.
          </p>
          <a
            href="tel:+923332684955"
            className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-xs uppercase tracking-[0.8px] font-semibold hover:bg-[#163B6B] transition-colors"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>+92 333 2684955</span>
          </a>
        </div>
      </div>

      {/* Animated Faculty Profile Modal (Portaled to document.body so it always centers in viewport) */}
      {selectedMember &&
        createPortal(
          (() => {
            const subjectInfo = getSubjectDetails(selectedMember);
            const roleLevel = getRoleLevelLabel(selectedMember);
            const wingLabel = getWingLabel(selectedMember);
            const phone = extractPhone(selectedMember.extraRole);
            const canBrowse = filtered.length > 1 && selectedIndex !== -1;

            return (
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="faculty-modal-title"
                className={`${
                  closingModal ? 'adm-overlay-close' : 'adm-overlay-open'
                } fixed inset-0 z-[70] bg-[#091A32]/65 backdrop-blur-[5px] flex items-center justify-center p-3 sm:p-5`}
                onClick={(e) => {
                  if (e.target === e.currentTarget) closeModalSmooth();
                }}
              >
                <article
                  key={`${selectedMember.name}-${selectedMember.departmentSlug}`}
                  className={`${
                    closingModal ? 'adm-card-close' : 'adm-card-open'
                  } relative w-full max-w-[620px] max-h-[92vh] overflow-y-auto rounded-[28px] bg-surface-container border border-outline shadow-[0_34px_86px_rgba(9,26,50,0.48)]`}
                >
                  {/* Animated Shimmer Top Accent Bar */}
                  <div className="adm-bar-shimmer h-2 w-full" aria-hidden="true" />

                  {/* Campus Photo Header Banner */}
                  <div className="relative h-44 sm:h-48 w-full bg-primary overflow-hidden shrink-0">
                    <ResilientImage
                      src={getBannerForDept(selectedMember.departmentSlug)}
                      alt={selectedMember.department}
                      className="w-full h-full object-cover scale-[1.03] transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#091A32]/95 via-[#091A32]/45 to-[#091A32]/15" />

                    {/* Top Left Crest + School Label */}
                    <div className="absolute left-4 top-4 flex items-center gap-2.5 bg-[#091A32]/60 backdrop-blur-sm border border-white/15 rounded-full pl-1.5 pr-3.5 py-1">
                      <div className="w-7 h-7 rounded-full bg-white p-0.5 overflow-hidden shrink-0">
                        <ResilientImage
                          src={PSM_IMAGES.logo}
                          alt="PSM Crest"
                          className="w-full h-full object-contain rounded-full"
                        />
                      </div>
                      <span className="font-label text-[10px] uppercase tracking-[0.9px] text-white/95 font-semibold">
                        PSM Faculty Profile
                      </span>
                    </div>

                    {/* Top Right Controls: Prev / Next / Close */}
                    <div className="absolute top-4 right-4 flex items-center gap-1.5">
                      {canBrowse && (
                        <>
                          <button
                            type="button"
                            onClick={goPrevMember}
                            aria-label="Previous faculty member"
                            className="w-9 h-9 rounded-full bg-[#091A32]/70 hover:bg-[#091A32] border border-white/20 text-white flex items-center justify-center cursor-pointer transition-all hover:scale-105"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={goNextMember}
                            aria-label="Next faculty member"
                            className="w-9 h-9 rounded-full bg-[#091A32]/70 hover:bg-[#091A32] border border-white/20 text-white flex items-center justify-center cursor-pointer transition-all hover:scale-105"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={closeModalSmooth}
                        aria-label="Close profile"
                        className="w-9 h-9 rounded-full bg-[#091A32]/75 hover:bg-white hover:text-primary border border-white/25 text-white flex items-center justify-center cursor-pointer transition-all duration-250 hover:rotate-90"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Bottom Banner Department & Counter */}
                    <div className="absolute left-5 right-5 bottom-3.5 flex items-center justify-between gap-2 pl-[96px]">
                      <span className="font-label text-[10.5px] uppercase tracking-[1px] text-emerald-300 font-bold truncate">
                        {selectedMember.department}
                      </span>
                      {canBrowse && (
                        <span className="font-label text-[10px] text-white/80 font-semibold tabular-nums shrink-0">
                          {selectedIndex + 1} / {filtered.length}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="px-5 sm:px-7 pb-6 pt-0 flex flex-col gap-4">
                    {/* Overlapping Avatar & Role Badges */}
                    <div className="-mt-12 flex items-end justify-between gap-3">
                      <div className="relative w-[88px] h-[88px] flex items-center justify-center shrink-0">
                        <div
                          className="psm-faculty-ring absolute inset-0 rounded-full p-[3px] bg-[conic-gradient(from_0deg,#0F294A,#0E7C47,#1D4ED8,#0F294A)] shadow-lg"
                          aria-hidden="true"
                        />
                        <div
                          className={`relative z-10 w-[78px] h-[78px] rounded-full border-4 border-surface-container text-white font-display text-2xl font-black flex items-center justify-center shadow-inner ${
                            selectedMember.isHod
                              ? 'bg-gradient-to-br from-primary via-[#163B6B] to-accent'
                              : selectedMember.category === 'specialist'
                                ? 'bg-gradient-to-br from-[#1D4ED8] to-primary'
                                : 'bg-gradient-to-br from-accent to-[#095933]'
                          }`}
                        >
                          {getInitials(selectedMember.name)}
                        </div>
                      </div>

                      <div className="mb-1.5 flex flex-wrap justify-end gap-1.5">
                        {selectedMember.isHod && (
                          <span className="psm-award-float inline-flex items-center gap-1 px-3 py-1 rounded-full bg-accent text-white font-label text-[10px] uppercase tracking-[0.8px] font-bold shadow-sm">
                            <Award className="w-3.5 h-3.5" />
                            <span>HOD / Head</span>
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/[0.08] border border-primary/15 text-primary font-label text-[10px] uppercase tracking-[0.7px] font-bold">
                          <GraduationCap className="w-3.5 h-3.5" />
                          <span>{roleLevel}</span>
                        </span>
                      </div>
                    </div>

                    {/* Name & Official Designation */}
                    <div className="adm-stagger-1">
                      <h2
                        id="faculty-modal-title"
                        className="font-display text-2xl sm:text-[28px] font-black uppercase text-on-surface leading-[1.08] tracking-[-0.4px]"
                      >
                        {selectedMember.name}
                      </h2>
                      <p className="font-body text-sm sm:text-[15px] font-medium text-on-surface-variant mt-1">
                        {selectedMember.designation}
                      </p>
                    </div>

                    {/* Easy-to-Scan Summary Tiles */}
                    <div className="adm-stagger-2 grid grid-cols-3 gap-2.5">
                      <div className="rounded-2xl bg-surface border border-outline/90 px-3 py-2.5 flex flex-col gap-0.5">
                        <span className="font-label text-[9.5px] uppercase tracking-[0.8px] text-on-surface-variant font-semibold inline-flex items-center gap-1">
                          <BookOpen className="w-3 h-3 text-accent shrink-0" />
                          <span>Subject</span>
                        </span>
                        <span className="font-label text-xs font-bold text-primary leading-tight line-clamp-2">
                          {selectedMember.department}
                        </span>
                      </div>

                      <div className="rounded-2xl bg-surface border border-outline/90 px-3 py-2.5 flex flex-col gap-0.5">
                        <span className="font-label text-[9.5px] uppercase tracking-[0.8px] text-on-surface-variant font-semibold inline-flex items-center gap-1">
                          <Layers className="w-3 h-3 text-[#1D4ED8] shrink-0" />
                          <span>Wing</span>
                        </span>
                        <span className="font-label text-xs font-bold text-primary leading-tight">
                          {wingLabel}
                        </span>
                      </div>

                      <div className="rounded-2xl bg-surface border border-outline/90 px-3 py-2.5 flex flex-col gap-0.5">
                        <span className="font-label text-[9.5px] uppercase tracking-[0.8px] text-on-surface-variant font-semibold inline-flex items-center gap-1">
                          <Award className="w-3 h-3 text-primary shrink-0" />
                          <span>Role</span>
                        </span>
                        <span className="font-label text-xs font-bold text-primary leading-tight">
                          {selectedMember.isHod
                            ? 'Dept. Head'
                            : selectedMember.category === 'primary'
                              ? 'PST / EST'
                              : 'Specialist'}
                        </span>
                      </div>
                    </div>

                    {/* Highlighted Subject & Teaching Focus Card */}
                    <div className="adm-stagger-3 psm-cta-shine relative overflow-hidden rounded-[22px] bg-gradient-to-br from-primary via-[#163B6B] to-accent p-5 text-white shadow-[0_16px_38px_-14px_rgba(15,41,74,0.45)]">
                      <div
                        className="pointer-events-none absolute -top-12 -right-10 w-32 h-32 rounded-full bg-white/15 blur-2xl"
                        aria-hidden="true"
                      />
                      <div
                        className="pointer-events-none absolute -bottom-12 -left-8 w-28 h-28 rounded-full bg-emerald-300/20 blur-2xl"
                        aria-hidden="true"
                      />
                      <div className="relative z-10 flex flex-col gap-2">
                        <span className="inline-flex items-center gap-1.5 font-label text-[10.5px] uppercase tracking-[1px] text-emerald-200 font-bold">
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>What They Teach &amp; Lead</span>
                        </span>
                        <h3 className="font-display text-xl sm:text-[22px] font-black tracking-tight leading-snug">
                          {subjectInfo.label}
                        </h3>
                        <p className="font-body text-xs sm:text-sm text-white/90 leading-relaxed">
                          {subjectInfo.desc}
                        </p>
                        <div className="pt-2.5 mt-0.5 border-t border-white/20 flex items-start gap-2">
                          <GraduationCap className="w-4 h-4 text-emerald-200 shrink-0 mt-0.5" />
                          <p className="font-label text-[11.5px] text-emerald-50/95 leading-relaxed">
                            {subjectInfo.scope}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Key Role & Additional Responsibilities */}
                    {selectedMember.extraRole && (
                      <div className="adm-stagger-4 bg-accent/[0.08] border border-accent/30 rounded-2xl p-4 flex items-center justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <span className="w-9 h-9 rounded-xl bg-accent/15 text-accent flex items-center justify-center shrink-0">
                            <Sparkles className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <span className="font-label text-[10px] uppercase tracking-[0.9px] text-accent font-bold block mb-0.5">
                              Additional Responsibility &amp; Contact
                            </span>
                            <p className="font-body text-sm font-semibold text-primary break-words">
                              {selectedMember.extraRole}
                            </p>
                          </div>
                        </div>
                        {phone && (
                          <a
                            href={`tel:${phone.replace(/[^\d+]/g, '')}`}
                            className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-accent text-white font-label text-[11px] uppercase tracking-[0.7px] font-bold hover:opacity-95 transition-transform hover:scale-105"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Call</span>
                          </a>
                        )}
                      </div>
                    )}

                    {/* Colleagues in the Same Subject / Department */}
                    {selectedColleagues.length > 0 && (
                      <div className="adm-stagger-5 flex flex-col gap-2.5 pt-1">
                        <span className="inline-flex items-center gap-1.5 font-label text-[10.5px] uppercase tracking-[0.9px] text-on-surface-variant font-bold">
                          <Users className="w-3.5 h-3.5 text-primary" />
                          <span>Other Teachers in {selectedMember.department}</span>
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {selectedColleagues.map((colleague) => (
                            <button
                              key={colleague.name}
                              type="button"
                              onClick={() => setSelectedMember(colleague)}
                              className="group flex items-center gap-2.5 px-3 py-2 rounded-2xl bg-surface border border-outline hover:border-[#1D4ED8]/60 hover:bg-primary/[0.03] transition-all text-left cursor-pointer"
                            >
                              <span className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                                {getInitials(colleague.name)}
                              </span>
                              <div className="min-w-0 flex-1">
                                <span className="block font-label text-xs font-bold text-on-surface group-hover:text-primary truncate">
                                  {colleague.name}
                                </span>
                                <span className="block font-label text-[10px] text-on-surface-variant truncate">
                                  {getShortColleagueBadge(colleague)}
                                </span>
                              </div>
                              <ArrowUpRight className="w-3.5 h-3.5 text-on-surface-variant group-hover:text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action Bar */}
                    <div className="adm-stagger-6 flex flex-wrap items-center gap-2.5 pt-3 border-t border-outline">
                      {phone && (
                        <a
                          href={`tel:${phone.replace(/[^\d+]/g, '')}`}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-accent text-white font-label text-xs uppercase tracking-[0.8px] font-bold hover:opacity-95 transition-transform hover:scale-[1.02]"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>Call Office</span>
                        </a>
                      )}
                      <a
                        href={`${PSM_SCHOOL_INFO.website}faculty`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="psm-cta-shine inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-white font-label text-xs uppercase tracking-[0.8px] font-bold hover:bg-[#163B6B] transition-colors"
                      >
                        <span>Official Faculty Page</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={closeModalSmooth}
                        className="ml-auto px-5 py-2.5 rounded-full border border-outline bg-surface text-on-surface font-label text-xs uppercase tracking-[0.8px] font-bold hover:bg-surface-variant cursor-pointer transition-colors"
                      >
                        Close
                      </button>
                    </div>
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
