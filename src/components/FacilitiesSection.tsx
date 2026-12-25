import { ArrowUpRight, Award, Building2, CheckCircle2, HeartPulse, Smartphone } from 'lucide-react';
import { PSM_FACILITIES, PSM_HOSTELS, PSM_PARENT_APP_URL } from '../data/psmData';
import { CampusGuidelinesSection } from './CampusGuidelinesSection';
import { ResilientImage } from './ResilientImage';
import { ScrollReveal } from './ScrollReveal';

interface FacilitiesSectionProps {
  onOpenLightbox: (src: string, caption: string) => void;
  onOpenAdmissions: () => void;
}

export function FacilitiesSection({ onOpenLightbox, onOpenAdmissions }: FacilitiesSectionProps) {
  return (
    <section
      id="campus-facilities-section"
      aria-label="Campus Facilities and Residential Life"
      className="px-4 md:px-8 py-14 sm:py-20 bg-surface border-t border-outline/70"
    >
      <div className="max-w-[1260px] mx-auto flex flex-col gap-10">
        {/* Section Heading */}
        <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="font-label text-label-sm uppercase text-accent font-semibold">
              CAMPUS INFRASTRUCTURE • JHULURI ROAD, MIRPURKHAS
            </span>
            <h2 className="font-display text-headline-lg-mobile sm:text-[42px] font-black leading-[1.04] tracking-[-0.8px] uppercase text-on-surface text-balance">
              Residential Life &amp; Facilities
            </h2>
          </div>
          <p className="font-body text-body-lg text-on-surface-variant max-w-md text-pretty">
            Built as one of Sindh&apos;s premier residential institutions — combining academic labs,
            safe boarding hostels, libraries, medical care, and championship sports grounds.
          </p>
        </ScrollReveal>

        {/* 4 Illustrated Campus Facility Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PSM_FACILITIES.map((facility, idx) => (
            <ScrollReveal key={facility.id} delayMs={idx * 80} variant="up">
              <article className="psm-card-lift h-full bg-surface-container border border-outline rounded-[24px] overflow-hidden flex flex-col">
                <button
                  type="button"
                  onClick={() => onOpenLightbox(facility.img, `${facility.title} — PSM Mirpurkhas`)}
                  className="psm-img-zoom relative w-full h-56 sm:h-64 overflow-hidden bg-surface-variant cursor-zoom-in block text-left"
                  aria-label={`Enlarge ${facility.title}`}
                >
                  <ResilientImage
                    src={facility.img}
                    alt={`${facility.title} — Mir Sher Muhammad Khan Talpur Public School`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#091A32]/65 via-transparent to-transparent pointer-events-none" />
                  <span className="absolute left-4 bottom-4 inline-flex items-center px-3 py-1 rounded-full bg-[#091A32]/80 backdrop-blur-sm border border-white/20 font-label text-[11px] uppercase tracking-[0.9px] text-white font-semibold">
                    {facility.kicker}
                  </span>
                </button>

                <div className="p-6 flex flex-col gap-3 flex-1">
                  <h3 className="font-display text-2xl font-extrabold uppercase text-on-surface leading-tight">
                    {facility.title}
                  </h3>
                  <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                    {facility.desc}
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 mt-auto">
                    {facility.points.map((point) => (
                      <li
                        key={point}
                        className="inline-flex items-center gap-2 font-body text-xs sm:text-[13px] font-medium text-on-surface"
                      >
                        <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>

        {/* Residential Hostels Row */}
        <ScrollReveal delayMs={60}>
          <div className="bg-surface-container border border-outline rounded-[24px] p-6 sm:p-8 flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-primary/10 text-primary">
                  <Building2 className="w-4 h-4" />
                </span>
                <div>
                  <span className="font-label text-[11px] uppercase tracking-[0.9px] text-accent font-semibold block">
                    BOARDING DIRECTORY
                  </span>
                  <h3 className="font-display text-xl font-extrabold uppercase text-on-surface">
                    Official Hostels &amp; Houses
                  </h3>
                </div>
              </div>
              <span className="font-label text-[11px] uppercase tracking-[0.8px] text-on-surface-variant font-semibold">
                SEPARATE BOYS &amp; GIRLS ACCOMMODATION
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {PSM_HOSTELS.map((hostel) => (
                <div
                  key={hostel.name}
                  className="psm-card-lift bg-surface border border-outline rounded-2xl p-4 flex flex-col gap-1.5"
                >
                  <span className="font-label text-[10px] uppercase tracking-[0.9px] text-accent font-semibold">
                    {hostel.type}
                  </span>
                  <h4 className="font-display text-base font-extrabold uppercase text-primary leading-snug">
                    {hostel.name}
                  </h4>
                  <p className="font-body text-xs text-on-surface-variant leading-relaxed">
                    {hostel.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* 3 Institutional Support Cards: Dispensary, Scholarships, Parent Portal */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Student Welfare — 24-Hour Medical Dispensary */}
          <ScrollReveal delayMs={40} variant="up">
            <article className="group relative h-full overflow-hidden bg-surface-container border border-outline hover:border-accent/60 rounded-[24px] p-6 sm:p-7 flex flex-col gap-3 shadow-[0_10px_30px_-18px_rgba(15,41,74,0.12)] hover:shadow-[0_22px_48px_-16px_rgba(14,124,71,0.22)] hover:-translate-y-1.5 transition-all duration-500">
              <div
                className="pointer-events-none absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-accent via-emerald-400 to-accent scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500"
                aria-hidden="true"
              />
              <div className="flex items-center justify-between">
                <span className="w-12 h-12 rounded-2xl bg-accent/10 text-accent group-hover:bg-accent group-hover:text-white inline-flex items-center justify-center transition-colors duration-300 shadow-sm">
                  <HeartPulse className="psm-heartbeat w-5 h-5" />
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent/10 text-accent font-label text-[10px] uppercase tracking-[0.8px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent animate-ping" aria-hidden="true" />
                  <span>24/7 Care</span>
                </span>
              </div>
              <span className="font-label text-[11px] uppercase tracking-[0.9px] text-accent font-semibold pt-1">
                STUDENT WELFARE
              </span>
              <h3 className="font-display text-xl font-extrabold uppercase text-on-surface leading-snug">
                24-Hour Medical Dispensary
              </h3>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                Round-the-clock on-campus dispensary supporting resident boarders, day scholars, and
                staff with timely first aid and emergency care.
              </p>
              <div
                className="mt-auto pt-2 h-1 w-12 group-hover:w-24 bg-accent rounded-full transition-all duration-500"
                aria-hidden="true"
              />
            </article>
          </ScrollReveal>

          {/* Merit Scholarships — SEF & SSESP Programs */}
          <ScrollReveal delayMs={150} variant="scale">
            <article className="psm-cta-shine group relative h-full overflow-hidden bg-primary text-on-primary rounded-[24px] p-6 sm:p-7 flex flex-col gap-3 shadow-[0_18px_46px_-18px_rgba(15,41,74,0.45)] hover:shadow-[0_28px_60px_-14px_rgba(15,41,74,0.55)] hover:-translate-y-1.5 transition-all duration-500">
              <div
                className="psm-glow-primary pointer-events-none absolute -top-12 -right-12 w-44 h-44 rounded-full bg-accent/35 blur-2xl"
                aria-hidden="true"
              />
              <div
                className="psm-glow-secondary pointer-events-none absolute -bottom-14 -left-10 w-40 h-40 rounded-full bg-[#1D4ED8]/35 blur-2xl"
                aria-hidden="true"
              />
              <div className="relative z-10 flex items-center justify-between">
                <span className="psm-award-float w-12 h-12 rounded-2xl bg-white/10 border border-white/20 text-emerald-300 group-hover:bg-accent group-hover:text-white inline-flex items-center justify-center transition-colors duration-300">
                  <Award className="w-5 h-5" />
                </span>
                <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-white/10 border border-white/15 font-label text-[10px] uppercase tracking-[0.8px] text-emerald-300 font-semibold">
                  Sindh-Wide
                </span>
              </div>
              <span className="relative z-10 font-label text-[11px] uppercase tracking-[0.9px] text-emerald-300 font-semibold pt-1">
                MERIT SCHOLARSHIPS
              </span>
              <h3 className="relative z-10 font-display text-xl font-extrabold uppercase leading-snug">
                SEF &amp; SSESP Programs
              </h3>
              <p className="relative z-10 font-body text-sm text-white/85 leading-relaxed">
                Partnerships with Sindh Education Foundation (SEF) and SSESP welcome meritorious
                scholars from districts across Sindh. Focal Person:{' '}
                <strong className="text-white">Prof. Engr. Jugal Kumar</strong>{' '}
                <a
                  href="tel:+923360130072"
                  className="underline underline-offset-2 text-emerald-300 hover:text-white transition-colors"
                >
                  (+92 336 0130072)
                </a>
                .
              </p>
              <button
                type="button"
                onClick={onOpenAdmissions}
                className="relative z-10 mt-auto pt-3 inline-flex items-center gap-1.5 font-label text-xs uppercase tracking-[0.9px] font-semibold text-emerald-300 hover:text-white transition-colors cursor-pointer w-fit"
              >
                <span>View Admissions Details</span>
                <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </article>
          </ScrollReveal>

          {/* Digital Campus — Parent Tracking Portal */}
          <ScrollReveal delayMs={260} variant="up">
            <article className="group relative h-full overflow-hidden bg-surface-container border border-outline hover:border-[#1D4ED8]/60 rounded-[24px] p-6 sm:p-7 flex flex-col gap-3 shadow-[0_10px_30px_-18px_rgba(15,41,74,0.12)] hover:shadow-[0_22px_48px_-16px_rgba(29,78,216,0.2)] hover:-translate-y-1.5 transition-all duration-500">
              <div
                className="pointer-events-none absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-[#1D4ED8] to-accent scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500"
                aria-hidden="true"
              />
              <div className="flex items-center justify-between">
                <span className="psm-soft-float w-12 h-12 rounded-2xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white inline-flex items-center justify-center transition-colors duration-300 shadow-sm">
                  <Smartphone className="w-5 h-5" />
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 text-primary font-label text-[10px] uppercase tracking-[0.8px] font-semibold">
                  Mobile App
                </span>
              </div>
              <span className="font-label text-[11px] uppercase tracking-[0.9px] text-[#1D4ED8] font-semibold pt-1">
                DIGITAL CAMPUS
              </span>
              <h3 className="font-display text-xl font-extrabold uppercase text-on-surface leading-snug">
                Parent Tracking Portal
              </h3>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                Dedicated mobile portal enabling parents to stay connected with daily attendance,
                homework updates, class timetables, fee vouchers, and academic reports.
              </p>
              <a
                href={PSM_PARENT_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto pt-3 inline-flex items-center gap-1.5 font-label text-xs uppercase tracking-[0.9px] font-semibold text-[#1D4ED8] hover:text-accent transition-colors w-fit"
              >
                <span>Open on Google Play</span>
                <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </article>
          </ScrollReveal>
        </div>

        {/* Parent Mobile App Spotlight + Hostel Rules, Uniform & Code of Conduct */}
        <CampusGuidelinesSection />
      </div>
    </section>
  );
}
