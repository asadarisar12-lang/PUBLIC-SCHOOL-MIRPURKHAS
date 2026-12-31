import {
  ArrowUpRight,
  Atom,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  Dna,
  Expand,
  FlaskConical,
  HeartPulse,
  Laptop,
  ShieldCheck,
  Smartphone,
  Trophy,
  UserCheck,
  type LucideIcon,
} from 'lucide-react';
import {
  PSM_HOSTELS,
  PSM_LAB_DIRECTORY,
  PSM_PARENT_APP_URL,
} from '../data/psmData';
import { DEFAULT_FACILITIES_SECTION } from '../data/psmSectionDefaults';
import type { FacilitiesSectionOverride } from '../utils/adminAuthHelpers';
import { CampusGuidelinesSection } from './CampusGuidelinesSection';
import { ResilientImage } from './ResilientImage';
import { AnimatedStat, ScrollReveal } from './ScrollReveal';

interface FacilitiesSectionProps {
  onOpenLightbox: (src: string, caption: string) => void;
  onOpenAdmissions: () => void;
  liveFacilities?: FacilitiesSectionOverride | null;
}

const FACILITY_ICONS: Record<string, LucideIcon> = {
  hostels: Building2,
  library: BookOpen,
  labs: FlaskConical,
  sports: Trophy,
};

const LAB_ICONS: Record<string, LucideIcon> = {
  'physics-lab': Atom,
  'chemistry-lab': FlaskConical,
  'biology-lab': Dna,
  'computer-lab': Laptop,
};

const QUICK_JUMPS = [
  { id: 'facilities-grid', label: 'Facilities' },
  { id: 'facilities-hostels', label: 'Hostels' },
  { id: 'facilities-labs', label: 'Labs & Staff' },
  { id: 'facilities-support', label: 'Support' },
  { id: 'facilities-rules', label: 'Rules' },
];

export function FacilitiesSection({
  onOpenLightbox,
  onOpenAdmissions,
  liveFacilities,
}: FacilitiesSectionProps) {
  const kicker = liveFacilities?.kicker?.trim() || DEFAULT_FACILITIES_SECTION.kicker;
  const heading = liveFacilities?.heading?.trim() || DEFAULT_FACILITIES_SECTION.heading;
  const subtitle = liveFacilities?.subtitle?.trim() || DEFAULT_FACILITIES_SECTION.subtitle;
  const cards =
    liveFacilities?.cards && liveFacilities.cards.length > 0
      ? liveFacilities.cards
      : DEFAULT_FACILITIES_SECTION.cards;

  const scrollToBlock = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="campus-facilities-section"
      aria-label="Campus Facilities and Residential Life"
      className="px-4 md:px-8 py-8 sm:py-12 lg:py-14 bg-surface border-t border-outline/70"
    >
      <div className="max-w-[1220px] mx-auto flex flex-col gap-9 sm:gap-11">
        {/* Compact Navy Hero Banner + Key Animated Stats */}
        <ScrollReveal
          variant="scale"
          className="relative overflow-hidden rounded-[28px] bg-primary text-white p-6 sm:p-9 shadow-[0_24px_56px_-24px_rgba(15,41,74,0.48)]"
        >
          <div
            className="psm-fac-orb pointer-events-none absolute -top-24 -right-16 w-72 h-72 rounded-full bg-accent/35 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="psm-glow-secondary pointer-events-none absolute -bottom-24 left-10 w-64 h-64 rounded-full bg-[#1D4ED8]/30 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-col gap-2 max-w-xl">
              <span className="font-label text-[11px] uppercase tracking-[1.1px] text-emerald-300 font-semibold">
                {kicker}
              </span>
              <h1 className="font-display text-3xl sm:text-[40px] font-black leading-[1.05] tracking-[-0.6px] uppercase">
                {heading}
              </h1>
              <p className="font-body text-sm sm:text-[15px] text-white/80 leading-relaxed">
                {subtitle}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 shrink-0">
              <div className="rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm px-4 py-3 text-center">
                <span className="font-display text-2xl font-black block leading-none tabular-nums">
                  <AnimatedStat target={4} durationMs={800} />
                </span>
                <span className="font-label text-[10.5px] text-emerald-300 font-semibold mt-1 block whitespace-nowrap">
                  Hostels
                </span>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm px-4 py-3 text-center">
                <span className="font-display text-2xl font-black block leading-none tabular-nums">
                  <AnimatedStat target={4} durationMs={950} />
                </span>
                <span className="font-label text-[10.5px] text-emerald-300 font-semibold mt-1 block whitespace-nowrap">
                  Active Labs
                </span>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm px-4 py-3 text-center">
                <span className="font-display text-2xl font-black block leading-none tabular-nums">
                  <AnimatedStat target={24} suffix="/7" durationMs={1050} />
                </span>
                <span className="font-label text-[10.5px] text-emerald-300 font-semibold mt-1 block whitespace-nowrap">
                  Medical
                </span>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm px-4 py-3 text-center">
                <span className="font-display text-2xl font-black block leading-none tabular-nums">
                  <AnimatedStat target={450} suffix="+" durationMs={1200} />
                </span>
                <span className="font-label text-[10.5px] text-emerald-300 font-semibold mt-1 block whitespace-nowrap">
                  SEF Seats
                </span>
              </div>
            </div>
          </div>

          {/* Clean Wrapped Quick-Jump Pills */}
          <div className="relative z-10 mt-6 pt-4 border-t border-white/15 flex flex-wrap items-center gap-2">
            {QUICK_JUMPS.map((jump) => (
              <button
                key={jump.id}
                type="button"
                onClick={() => scrollToBlock(jump.id)}
                className="ios-tap shrink-0 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white hover:text-primary border border-white/20 font-label text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                {jump.label}
              </button>
            ))}
          </div>
        </ScrollReveal>

        {/* 4 Illustrated Campus Facility Cards — Short & Instant to Scan */}
        <div
          id="facilities-grid"
          className="scroll-mt-24 grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6"
        >
          {cards.map((facility, idx) => {
            const Icon = FACILITY_ICONS[facility.id] || Building2;
            return (
              <ScrollReveal key={facility.id} delayMs={idx * 75} variant="up">
                <article className="psm-fac-card h-full bg-surface-container border border-outline hover:border-primary/40 rounded-[24px] overflow-hidden flex flex-col">
                  <button
                    type="button"
                    onClick={() => onOpenLightbox(facility.img, `${facility.title} — PSM Mirpurkhas`)}
                    className="psm-img-zoom group/img relative w-full aspect-[16/10] overflow-hidden bg-surface-variant cursor-zoom-in block text-left"
                    aria-label={`Enlarge ${facility.title}`}
                  >
                    <ResilientImage
                      src={facility.img}
                      alt={`${facility.title} — Mir Sher Muhammad Khan Talpur Public School`}
                      className="w-full h-full object-cover object-[center_24%]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#091A32]/75 via-[#091A32]/10 to-transparent pointer-events-none" />
                    <div className="absolute left-4 right-4 bottom-3.5 flex items-end justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#091A32]/85 backdrop-blur-sm border border-white/20 font-label text-[10.5px] uppercase tracking-[0.8px] text-white font-semibold">
                        <Icon className="w-3.5 h-3.5 text-emerald-300" />
                        <span>{facility.kicker}</span>
                      </span>
                      <span
                        className="w-8 h-8 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 text-white inline-flex items-center justify-center group-hover/img:bg-white group-hover/img:text-primary transition-colors"
                        aria-hidden="true"
                      >
                        <Expand className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </button>

                  <div className="relative z-[2] p-5 sm:p-6 flex flex-col gap-3 flex-1">
                    <div>
                      <h2 className="font-display text-xl sm:text-2xl font-extrabold uppercase text-on-surface leading-tight">
                        {facility.title}
                      </h2>
                      <p className="font-body text-sm text-on-surface-variant mt-1">
                        {facility.desc}
                      </p>
                    </div>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-3 mt-auto border-t border-outline/70">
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
            );
          })}
        </div>

        {/* Official Hostels & Houses — Compact + Real Staff */}
        <ScrollReveal delayMs={50}>
          <div
            id="facilities-hostels"
            className="scroll-mt-24 bg-surface-container border border-outline rounded-[26px] p-5 sm:p-7 flex flex-col gap-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="psm-soft-float inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-primary text-white shadow-sm shrink-0">
                  <Building2 className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="font-display text-xl sm:text-2xl font-extrabold uppercase text-on-surface leading-tight">
                    Hostels &amp; Houses
                  </h2>
                  <p className="font-label text-xs text-on-surface-variant">
                    Warden: Rizwana Rajput · House Keeper: Zulekha
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 w-fit px-3 py-1 rounded-full bg-accent/10 text-accent font-label text-[11px] font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>3 Boys · 1 Girls</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {PSM_HOSTELS.map((hostel, idx) => {
                const isGirls = hostel.name.toLowerCase().includes('girls');
                return (
                  <div
                    key={hostel.name}
                    style={{ animationDelay: `${idx * 55}ms` }}
                    className={`psm-faculty-card-in psm-fac-card rounded-2xl p-4 sm:p-5 flex flex-col gap-1.5 border ${
                      isGirls
                        ? 'bg-accent/[0.06] border-accent/30'
                        : 'bg-surface border-outline'
                    }`}
                  >
                    <span
                      className={`font-label text-[10px] uppercase tracking-[0.9px] font-bold ${
                        isGirls ? 'text-accent' : 'text-primary/75'
                      }`}
                    >
                      {hostel.type}
                    </span>
                    <h3 className="font-display text-base font-extrabold uppercase text-primary leading-snug">
                      {hostel.name}
                    </h3>
                    <p className="font-body text-xs text-on-surface-variant">
                      {hostel.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </ScrollReveal>

        {/* Real Science & Computer Labs + Lab Assistants */}
        <ScrollReveal delayMs={60}>
          <div
            id="facilities-labs"
            className="scroll-mt-24 bg-surface-container border border-outline rounded-[26px] p-5 sm:p-7 flex flex-col gap-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-accent text-white shadow-sm shrink-0">
                  <FlaskConical className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="font-display text-xl sm:text-2xl font-extrabold uppercase text-on-surface leading-tight">
                    Labs &amp; Staff
                  </h2>
                  <p className="font-label text-xs text-on-surface-variant">
                    Verified lab equipment &amp; on-duty assistants
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 w-fit px-3 py-1 rounded-full bg-primary/10 text-primary font-label text-[11px] font-semibold">
                <UserCheck className="w-3.5 h-3.5" />
                <span>4 Dedicated Labs</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {PSM_LAB_DIRECTORY.map((lab, idx) => {
                const Icon = LAB_ICONS[lab.id] || FlaskConical;
                return (
                  <div
                    key={lab.id}
                    style={{ animationDelay: `${idx * 60}ms` }}
                    className="psm-faculty-card-in psm-fac-card group rounded-2xl bg-surface border border-outline p-4 sm:p-5 flex flex-col gap-2.5"
                  >
                    <div className="relative z-[2] flex items-center gap-3">
                      <span className="psm-fac-avatar w-10 h-10 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                        <Icon className="w-5 h-5" />
                      </span>
                      <h3 className="font-display text-base font-extrabold uppercase text-primary leading-tight">
                        {lab.name}
                      </h3>
                    </div>
                    <p className="relative z-[2] font-body text-xs text-on-surface-variant leading-snug">
                      {lab.equipment}
                    </p>
                    <p className="relative z-[2] mt-auto pt-2 border-t border-outline/70 font-label text-[11.5px] font-semibold text-accent truncate">
                      Lab Asst: {lab.assistant}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </ScrollReveal>

        {/* 3 Ultra-Short Support Cards */}
        <div id="facilities-support" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* 24/7 Medical */}
          <ScrollReveal delayMs={40} variant="up">
            <article className="psm-fac-card group h-full bg-surface-container border border-outline hover:border-accent/60 rounded-[24px] p-6 flex flex-col gap-3">
              <div className="relative z-[2] flex items-center justify-between">
                <span className="w-11 h-11 rounded-2xl bg-accent/10 text-accent group-hover:bg-accent group-hover:text-white inline-flex items-center justify-center transition-colors">
                  <HeartPulse className="psm-heartbeat w-5 h-5" />
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent/10 text-accent font-label text-[10px] uppercase tracking-[0.8px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent animate-ping" aria-hidden="true" />
                  <span>24/7</span>
                </span>
              </div>
              <h3 className="relative z-[2] font-display text-xl font-extrabold uppercase text-on-surface leading-snug">
                Medical Dispensary
              </h3>
              <p className="relative z-[2] font-body text-sm text-on-surface-variant">
                First aid &amp; emergency support for boarders, day scholars &amp; staff.
              </p>
            </article>
          </ScrollReveal>

          {/* SEF & SSESP */}
          <ScrollReveal delayMs={120} variant="scale">
            <article className="psm-cta-shine group relative h-full overflow-hidden bg-primary text-on-primary rounded-[24px] p-6 flex flex-col gap-3 shadow-[0_18px_44px_-18px_rgba(15,41,74,0.45)] hover:-translate-y-1 transition-all duration-300">
              <div
                className="psm-fac-orb pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full bg-accent/35 blur-2xl"
                aria-hidden="true"
              />
              <div className="relative z-10 flex items-center justify-between">
                <span className="psm-award-float w-11 h-11 rounded-2xl bg-white/10 border border-white/20 text-emerald-300 inline-flex items-center justify-center">
                  <Award className="w-5 h-5" />
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 font-label text-[10px] uppercase tracking-[0.8px] text-emerald-300 font-semibold">
                  450+ Seats
                </span>
              </div>
              <h3 className="relative z-10 font-display text-xl font-extrabold uppercase leading-snug">
                SEF &amp; SSESP
              </h3>
              <p className="relative z-10 font-body text-sm text-white/85">
                Focal: <strong className="text-white">Prof. Engr. Jugal Kumar</strong>{' '}
                <a
                  href="tel:+923360130072"
                  className="underline underline-offset-2 text-emerald-300 hover:text-white"
                >
                  (+92 336 0130072)
                </a>
              </p>
              <button
                type="button"
                onClick={onOpenAdmissions}
                className="relative z-10 mt-auto pt-1 inline-flex items-center gap-1.5 font-label text-xs uppercase tracking-[0.8px] font-semibold text-emerald-300 hover:text-white transition-colors cursor-pointer w-fit"
              >
                <span>Admissions Info</span>
                <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </article>
          </ScrollReveal>

          {/* Parent Tracking Portal */}
          <ScrollReveal delayMs={200} variant="up">
            <article className="psm-fac-card group h-full bg-surface-container border border-outline hover:border-[#1D4ED8]/60 rounded-[24px] p-6 flex flex-col gap-3">
              <div className="relative z-[2] flex items-center justify-between">
                <span className="psm-soft-float w-11 h-11 rounded-2xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white inline-flex items-center justify-center transition-colors">
                  <Smartphone className="w-5 h-5" />
                </span>
                <span className="px-2.5 py-1 rounded-full bg-primary/10 text-primary font-label text-[10px] uppercase tracking-[0.8px] font-semibold">
                  Mobile
                </span>
              </div>
              <h3 className="relative z-[2] font-display text-xl font-extrabold uppercase text-on-surface leading-snug">
                Parent Portal
              </h3>
              <p className="relative z-[2] font-body text-sm text-on-surface-variant">
                Attendance, diary, timetables &amp; fee vouchers on your phone.
              </p>
              <a
                href={PSM_PARENT_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="relative z-[2] mt-auto pt-1 inline-flex items-center gap-1.5 font-label text-xs uppercase tracking-[0.8px] font-semibold text-[#1D4ED8] hover:text-accent transition-colors w-fit"
              >
                <span>Google Play</span>
                <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </article>
          </ScrollReveal>
        </div>

        {/* Short & Animated Hostel Rules, Uniform & Conduct */}
        <div id="facilities-rules" className="scroll-mt-24">
          <CampusGuidelinesSection />
        </div>
      </div>
    </section>
  );
}
