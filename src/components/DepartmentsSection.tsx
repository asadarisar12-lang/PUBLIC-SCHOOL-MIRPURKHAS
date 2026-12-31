import { useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Search, Users } from 'lucide-react';
import { Department, PSM_FACULTY_DIRECTORY } from '../data/psmData';
import { ResilientImage } from './ResilientImage';
import { ScrollReveal } from './ScrollReveal';

interface DepartmentsSectionProps {
  departments: Department[];
  onOpenLightbox: (src: string, caption: string) => void;
  onOpenFaculty: (departmentSlug?: string) => void;
}

export function DepartmentsSection({
  departments,
  onOpenLightbox,
  onOpenFaculty,
}: DepartmentsSectionProps) {
  const [query, setQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);

  const visibleDepartments = departments.filter((d) => d.published);
  const filtered = visibleDepartments.filter((d) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      d.name.toLowerCase().includes(q) ||
      d.desc.toLowerCase().includes(q) ||
      d.scope.toLowerCase().includes(q)
    );
  });

  if (selectedDept) {
    const deptFaculty = PSM_FACULTY_DIRECTORY.filter(
      (f) => f.departmentSlug === selectedDept.slug
    );
    return (
      <section
        id="departments-section"
        aria-label={`${selectedDept.name} Department Details`}
        className="px-4 md:px-8 py-10 lg:py-14 bg-surface min-h-[75vh]"
      >
        <div className="max-w-[1260px] mx-auto flex flex-col gap-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setSelectedDept(null)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-outline bg-surface-container font-label text-xs uppercase tracking-[0.8px] font-semibold text-on-surface hover:border-primary hover:text-primary transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All {visibleDepartments.length} Departments</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenFaculty(selectedDept.slug)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-on-primary font-label text-xs uppercase tracking-[0.8px] font-semibold hover:bg-[#163B6B] transition-colors cursor-pointer"
            >
              <Users className="w-4 h-4" />
              <span>View Full Faculty Directory</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <button
                type="button"
                onClick={() =>
                  onOpenLightbox(selectedDept.img, `${selectedDept.name} Department — PSM`)
                }
                className="psm-img-zoom w-full h-72 sm:h-80 rounded-[24px] overflow-hidden bg-surface-variant border border-outline shadow-md cursor-zoom-in block"
              >
                <ResilientImage
                  src={selectedDept.img}
                  alt={selectedDept.name}
                  className={`w-full h-full object-cover ${selectedDept.imgPosition || 'object-center'}`}
                />
              </button>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-4">
              <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
                PSM ACADEMIC DEPARTMENT
              </span>
              <h1 className="font-display text-headline-lg-mobile sm:text-[42px] font-black leading-[1.04] uppercase text-on-surface">
                {selectedDept.name}
              </h1>
              <p className="font-body text-body-lg text-on-surface-variant leading-relaxed">
                {selectedDept.desc}
              </p>
              <div className="bg-surface-container border border-outline rounded-[20px] p-5">
                <span className="font-label text-[11px] uppercase tracking-[0.9px] text-accent font-semibold block mb-1">
                  ACADEMIC SCOPE &amp; PATHWAYS
                </span>
                <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                  {selectedDept.scope}
                </p>
              </div>
            </div>
          </div>

          {/* Faculty in this Department */}
          <div className="pt-4 border-t border-outline flex flex-col gap-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <span className="font-label text-[11px] uppercase tracking-[1px] text-accent font-semibold block">
                  DEPARTMENT FACULTY
                </span>
                <h2 className="font-display text-2xl sm:text-[28px] font-extrabold uppercase text-on-surface">
                  Teachers &amp; Subject Specialists
                </h2>
              </div>
              <span className="font-label text-xs uppercase tracking-[0.8px] text-on-surface-variant font-semibold">
                {deptFaculty.length} published {deptFaculty.length === 1 ? 'member' : 'members'}
              </span>
            </div>

            {deptFaculty.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {deptFaculty.map((member, idx) => (
                  <ScrollReveal key={member.name} delayMs={idx * 70} variant="up">
                    <article className="psm-card-lift h-full bg-surface-container border border-outline rounded-[20px] p-5 flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-[10px] uppercase tracking-[0.9px] text-[#1D4ED8] font-semibold">
                          {member.isHod ? 'HEAD OF DEPARTMENT' : 'FACULTY MEMBER'}
                        </span>
                        {member.isHod && (
                          <span className="px-2 py-0.5 rounded-full bg-accent/10 text-accent font-label text-[10px] uppercase font-semibold">
                            HOD
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-lg font-extrabold text-on-surface leading-snug">
                        {member.name}
                      </h3>
                      <p className="font-body text-xs sm:text-[13px] text-on-surface-variant">
                        {member.designation}
                      </p>
                      {member.extraRole && (
                        <p className="mt-auto pt-2 border-t border-outline/70 font-label text-[11px] text-primary font-semibold">
                          {member.extraRole}
                        </p>
                      )}
                    </article>
                  </ScrollReveal>
                ))}
              </div>
            ) : (
              <div className="bg-surface-container border border-outline rounded-[20px] p-6">
                <p className="font-body text-sm text-on-surface-variant">
                  Contact the Administration Office (+92 333 2684955) for departmental teaching
                  schedules and faculty appointments.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="departments-section"
      aria-label="14 Academic Departments"
      className="px-4 md:px-8 py-12 lg:py-16 bg-surface min-h-[75vh]"
    >
      <div className="max-w-[1260px] mx-auto flex flex-col gap-8">
        {/* Header */}
        <ScrollReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="flex flex-col gap-1.5 max-w-2xl">
            <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
              {visibleDepartments.length} ACADEMIC DEPARTMENTS
            </span>
            <h1 className="font-display text-display-xl-mobile sm:text-[46px] font-black leading-[1.02] tracking-[-0.8px] uppercase text-on-surface">
              EXPLORE OUR DEPARTMENTS
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant text-pretty pt-1">
              Dedicated subject departments spanning Sciences, Mathematics, Computing, Languages,
              Humanities, Arts, and Sports from Prep to Class XII.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search departments..."
                className="w-full pl-10 pr-4 py-2.5 rounded-full border border-outline bg-surface-container font-body text-sm text-on-surface focus:outline-none focus:border-primary shadow-sm"
              />
            </div>

            <button
              type="button"
              onClick={() => onOpenFaculty()}
              className="psm-cta-shine inline-flex items-center justify-center gap-2 bg-primary text-on-primary rounded-full pl-5 pr-2 py-2 font-label text-xs sm:text-sm font-semibold hover:scale-[1.02] transition-transform cursor-pointer whitespace-nowrap"
            >
              <span>Faculty Members</span>
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-accent text-on-accent">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </div>
        </ScrollReveal>

        {/* Department Cards Grid */}
        {filtered.length === 0 ? (
          <div className="bg-surface-container border border-outline rounded-[22px] p-10 text-center">
            <p className="font-body text-sm text-on-surface-variant">
              No departments found matching &ldquo;{query}&rdquo;.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((dept, idx) => {
              const hod = PSM_FACULTY_DIRECTORY.find(
                (f) => f.departmentSlug === dept.slug && f.isHod
              );
              const count = PSM_FACULTY_DIRECTORY.filter(
                (f) => f.departmentSlug === dept.slug
              ).length;

              return (
                <ScrollReveal key={dept.slug} delayMs={(idx % 6) * 65} variant="up">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDept(dept);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="group w-full h-full text-left bg-surface-container border border-outline hover:border-[#1D4ED8]/60 rounded-[24px] overflow-hidden shadow-[0_10px_28px_-18px_rgba(15,41,74,0.14)] hover:shadow-[0_22px_48px_-16px_rgba(15,41,74,0.22)] hover:-translate-y-1.5 transition-all duration-400 flex flex-col cursor-pointer"
                  >
                    <div className="psm-img-zoom relative h-44 w-full overflow-hidden bg-surface-variant">
                      <ResilientImage
                        src={dept.img}
                        alt={dept.name}
                        className={`w-full h-full object-cover ${dept.imgPosition || 'object-center'}`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#091A32]/55 via-transparent to-transparent pointer-events-none" />
                      <span className="absolute left-3.5 bottom-3 inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#091A32]/80 backdrop-blur-sm border border-white/15 font-label text-[10px] uppercase tracking-[0.8px] text-white font-semibold tabular-nums">
                        Dept. {String(idx + 1).padStart(2, '0')}
                      </span>
                      {count > 0 && (
                        <span className="absolute right-3.5 bottom-3 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-accent text-white font-label text-[10px] uppercase tracking-[0.7px] font-semibold">
                          <Users className="w-3 h-3" />
                          <span>{count}</span>
                        </span>
                      )}
                    </div>

                    <div className="p-5 flex flex-col gap-2 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="font-display text-lg font-extrabold uppercase text-on-surface group-hover:text-primary transition-colors leading-snug">
                          {dept.name}
                        </h2>
                        <span className="inline-flex items-center justify-center w-7 h-7 shrink-0 rounded-full bg-surface-variant text-primary transition-all duration-300 group-hover:bg-[#1D4ED8] group-hover:text-white group-hover:translate-x-0.5">
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                      <p className="font-body text-xs sm:text-[13px] text-on-surface-variant leading-relaxed line-clamp-2">
                        {dept.desc}
                      </p>
                      {hod && (
                        <div className="mt-auto pt-3 border-t border-outline/75 flex items-center justify-between gap-2">
                          <span className="font-label text-[10px] uppercase tracking-[0.8px] text-accent font-semibold shrink-0">
                            HOD
                          </span>
                          <span className="font-body text-xs font-semibold text-primary truncate">
                            {hod.name}
                          </span>
                        </div>
                      )}
                    </div>
                  </button>
                </ScrollReveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
