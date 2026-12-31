import { CSSProperties, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  Code2,
  Cpu,
  Lightbulb,
} from 'lucide-react';
import { PSM_CAMPUS_PHOTOS, PSM_IMAGES } from '../data/psmData';
import { ResilientImage } from './ResilientImage';
import { AnimatedStat, ScrollReveal } from './ScrollReveal';

interface XcubatorSectionProps {
  onOpenLightbox: (src: string, caption: string) => void;
}

type FocusTrackKey = 'robotics' | 'coding' | 'ai' | 'innovation';

interface FocusArea {
  key: FocusTrackKey;
  num: string;
  icon: typeof Cpu;
  title: string;
  desc: string;
  highlights: string[];
  outcome: string;
  accentGradient: string;
  iconBgClass: string;
  activeBorderClass: string;
}

const FOCUS_AREAS: FocusArea[] = [
  {
    key: 'robotics',
    num: '01',
    icon: Cpu,
    title: 'Robotics & Engineering',
    desc: 'Building and exploring practical technology.',
    highlights: ['Microcontrollers & sensors', '3D prototyping', 'Solar & automation kits'],
    outcome: 'Students assemble and test real hardware prototypes for campus exhibitions.',
    accentGradient: 'linear-gradient(90deg, #0F294A 0%, #1D4ED8 100%)',
    iconBgClass: 'bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white',
    activeBorderClass: 'border-primary/60',
  },
  {
    key: 'coding',
    num: '02',
    icon: Code2,
    title: 'Coding & Software',
    desc: 'Learning programming and developing digital projects.',
    highlights: ['Web apps & logic', 'Problem solving', 'ICT competition prep'],
    outcome: 'Learners turn ideas into working websites, tools, and coding entries.',
    accentGradient: 'linear-gradient(90deg, #0E7C47 0%, #0F766E 100%)',
    iconBgClass: 'bg-[#0E7C47]/10 text-[#0E7C47] group-hover:bg-[#0E7C47] group-hover:text-white',
    activeBorderClass: 'border-[#0E7C47]/60',
  },
  {
    key: 'ai',
    num: '03',
    icon: BrainCircuit,
    title: 'Artificial Intelligence',
    desc: 'Exploring AI concepts and responsible applications.',
    highlights: ['Foundations & data', 'Guided AI tools', 'Ethics & digital safety'],
    outcome: 'Hands-on exposure to modern AI literacy and responsible classroom use.',
    accentGradient: 'linear-gradient(90deg, #1D4ED8 0%, #0F294A 100%)',
    iconBgClass: 'bg-[#1D4ED8]/10 text-[#1D4ED8] group-hover:bg-[#1D4ED8] group-hover:text-white',
    activeBorderClass: 'border-[#1D4ED8]/60',
  },
  {
    key: 'innovation',
    num: '04',
    icon: Lightbulb,
    title: 'Innovation & Startups',
    desc: 'Developing ideas into useful solutions.',
    highlights: ['Design thinking', 'Team pitching', 'Exhibition showcases'],
    outcome: 'Mentored teams refine real-world concepts and present at STREAM events.',
    accentGradient: 'linear-gradient(90deg, #0E7C47 0%, #0F294A 100%)',
    iconBgClass: 'bg-[#0E7C47]/10 text-[#0E7C47] group-hover:bg-primary group-hover:text-white',
    activeBorderClass: 'border-[#0E7C47]/60',
  },
];

const PROCESS_STEPS = [
  { num: '01', title: 'DISCOVER', desc: 'Observe real challenges and explore how technology works.' },
  { num: '02', title: 'IDEATE', desc: 'Brainstorm practical concepts and sketch clear solutions.' },
  { num: '03', title: 'CREATE', desc: 'Build working prototypes using code, hardware, and tools.' },
  { num: '04', title: 'TEST', desc: 'Refine performance, reliability, and usability through feedback.' },
  { num: '05', title: 'PRESENT', desc: 'Demonstrate projects at exhibitions and school showcases.' },
];

const ENVIRONMENT_TILES = [
  {
    src: PSM_CAMPUS_PHOTOS.roboticsLab,
    caption: 'AI, Coding & Xcubator Innovation Lab',
    label: 'Innovation Lab',
    pos: 'object-[center_35%]',
  },
  {
    src: PSM_CAMPUS_PHOTOS.olympiad,
    caption: 'Huawei ICT Competition 2025–2026 Pakistan Cohort',
    label: 'Coding & ICT',
    pos: 'object-[center_30%]',
  },
  {
    src: PSM_CAMPUS_PHOTOS.annualEvents,
    caption: 'STEAM Exhibition & Leadership Showcase',
    label: 'STEAM Showcase',
    pos: 'object-[center_22%]',
  },
  {
    src: PSM_CAMPUS_PHOTOS.studentCouncil,
    caption: 'Team Collaboration & Student Leadership',
    label: 'Team Collaboration',
    pos: 'object-[center_30%]',
  },
  {
    src: PSM_CAMPUS_PHOTOS.library,
    caption: 'Research, Seminar & Concept Planning',
    label: 'Research & Seminar',
    pos: 'object-[center_28%]',
  },
  {
    src: PSM_IMAGES.maingate,
    caption: 'Mir Sher Muhammad Khan Talpur Public School Main Gate',
    label: 'PSM Campus',
    pos: 'object-[center_40%]',
  },
];

export function XcubatorSection({ onOpenLightbox }: XcubatorSectionProps) {
  const [activeFocusKey, setActiveFocusKey] = useState<FocusTrackKey>('robotics');

  const activeFocus = useMemo(
    () => FOCUS_AREAS.find((f) => f.key === activeFocusKey) ?? FOCUS_AREAS[0],
    [activeFocusKey]
  );

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="w-full bg-surface">
      {/* 1. Hero Section */}
      <section
        id="xcubator-hero"
        className="relative overflow-hidden border-b border-outline bg-surface-container"
      >
        <div
          className="psm-glow-primary pointer-events-none absolute -top-28 -left-20 w-80 h-80 rounded-full bg-[#1D4ED8]/8 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="psm-glow-secondary pointer-events-none absolute -bottom-24 right-0 w-96 h-96 rounded-full bg-[#0E7C47]/8 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative max-w-[1260px] mx-auto px-4 md:px-8 py-8 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-5 flex flex-col items-start gap-4">
              <div className="xcub-reveal-1 flex items-center gap-2.5">
                <span className="w-8 h-[2px] bg-[#0E7C47]" aria-hidden="true" />
                <span className="font-label text-label-sm uppercase tracking-widest text-primary font-semibold">
                  PSM Innovation Center
                </span>
              </div>

              <h2 className="xcub-reveal-2 font-display text-[36px] sm:text-[44px] xl:text-[52px] font-black leading-[0.98] tracking-[-1.2px] uppercase text-on-surface text-balance">
                Ideas Into Innovation.
              </h2>

              <p className="xcub-reveal-3 font-body text-body-lg text-on-surface-variant max-w-prose leading-relaxed text-pretty">
                A dedicated lab where PSM students build with robotics, code, AI, and practical
                design thinking.
              </p>

              <div className="xcub-reveal-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto pt-1">
                <button
                  type="button"
                  onClick={() => scrollTo('what-happens-here')}
                  className="psm-cta-shine group inline-flex items-center justify-center sm:justify-start gap-2.5 bg-primary text-on-primary rounded-full pl-6 pr-2 py-2 font-label text-label-lg transition-all duration-300 hover:bg-[#163B6B] hover:shadow-[0_14px_30px_rgba(15,41,74,0.24)] cursor-pointer whitespace-nowrap"
                >
                  <span>Explore Focus Areas</span>
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#0E7C47] text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight className="w-4 h-4" strokeWidth={2.2} />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => scrollTo('innovation-process')}
                  className="group inline-flex items-center justify-center sm:justify-start gap-2.5 bg-surface text-on-surface border border-outline rounded-full pl-6 pr-2 py-2 font-label text-label-lg transition-all duration-300 hover:border-primary hover:bg-surface-variant/60 cursor-pointer whitespace-nowrap"
                >
                  <span>Innovation Process</span>
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary text-on-primary transition-transform duration-300 group-hover:translate-x-0.5">
                    <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
                  </span>
                </button>
              </div>

              {/* Clean Animated Metrics Strip */}
              <div className="xcub-reveal-3 grid grid-cols-3 gap-4 w-full pt-4 mt-1 border-t border-outline">
                <div>
                  <span className="font-display text-[22px] sm:text-[26px] font-black text-primary leading-none tabular-nums block">
                    <AnimatedStat target={4} durationMs={850} />
                  </span>
                  <span className="font-body text-[11px] sm:text-xs text-on-surface-variant mt-1 block">
                    Tracks
                  </span>
                </div>
                <div>
                  <span className="font-display text-[22px] sm:text-[26px] font-black text-primary leading-none tabular-nums block">
                    <AnimatedStat target={5} durationMs={950} />
                  </span>
                  <span className="font-body text-[11px] sm:text-xs text-on-surface-variant mt-1 block">
                    Phases
                  </span>
                </div>
                <div>
                  <span className="font-display text-[22px] sm:text-[26px] font-black text-[#0E7C47] leading-none tabular-nums block">
                    <AnimatedStat target={2025} formatComma={false} durationMs={1150} />
                  </span>
                  <span className="font-body text-[11px] sm:text-xs text-on-surface-variant mt-1 block">
                    Launched
                  </span>
                </div>
              </div>
            </div>

            {/* Bright Floating Lab Photo Collage */}
            <div className="lg:col-span-7 relative">
              <div className="relative pb-6 sm:pb-12 sm:pl-6 lg:pl-8">
                <button
                  type="button"
                  onClick={() =>
                    onOpenLightbox(
                      PSM_CAMPUS_PHOTOS.roboticsLab,
                      'PSM Xcubator Robotics & 3D Prototyping Lab'
                    )
                  }
                  className="sl-hero-float-main psm-img-zoom group relative block w-full h-[260px] sm:h-[350px] lg:h-[400px] rounded-[24px] overflow-hidden bg-surface-variant shadow-[0_24px_56px_rgba(15,41,74,0.16)] border border-outline cursor-zoom-in"
                >
                  <ResilientImage
                    src={PSM_CAMPUS_PHOTOS.roboticsLab}
                    alt="PSM Robotics and Engineering Innovation Lab"
                    className="w-full h-full object-cover"
                  />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onOpenLightbox(
                      PSM_CAMPUS_PHOTOS.annualEvents,
                      'PSM STREAM & Innovation Project Exhibition'
                    )
                  }
                  className="sl-hero-float-a psm-img-zoom group hidden sm:block absolute left-0 bottom-0 z-20 w-[39%] max-w-[238px] h-[142px] lg:h-[160px] rounded-[20px] overflow-hidden bg-surface-container p-1.5 shadow-[0_20px_48px_rgba(13,13,13,0.18)] border border-outline cursor-zoom-in"
                >
                  <div className="w-full h-full rounded-[14px] overflow-hidden">
                    <ResilientImage
                      src={PSM_CAMPUS_PHOTOS.annualEvents}
                      alt="PSM Student Exhibition Projects"
                      className="w-full h-full object-cover object-[center_35%]"
                    />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onOpenLightbox(
                      PSM_CAMPUS_PHOTOS.olympiad,
                      'PSM ICT & Coding Olympiad Cohort'
                    )
                  }
                  className="sl-hero-float-b psm-img-zoom group hidden sm:block absolute right-6 lg:right-8 -bottom-2 z-20 w-[34%] max-w-[210px] h-[126px] lg:h-[144px] rounded-[20px] overflow-hidden bg-surface-container p-1.5 shadow-[0_20px_48px_rgba(13,13,13,0.18)] border border-outline cursor-zoom-in"
                >
                  <div className="w-full h-full rounded-[14px] overflow-hidden">
                    <ResilientImage
                      src={PSM_CAMPUS_PHOTOS.olympiad}
                      alt="PSM Coding and ICT Students"
                      className="w-full h-full object-cover object-[center_25%]"
                    />
                  </div>
                </button>

                <div className="grid grid-cols-2 gap-2.5 mt-2.5 sm:hidden">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenLightbox(
                        PSM_CAMPUS_PHOTOS.annualEvents,
                        'PSM STREAM Exhibition'
                      )
                    }
                    className="h-24 rounded-[16px] overflow-hidden bg-surface-container border border-outline"
                  >
                    <ResilientImage
                      src={PSM_CAMPUS_PHOTOS.annualEvents}
                      alt="PSM Exhibition"
                      className="w-full h-full object-cover"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenLightbox(
                        PSM_CAMPUS_PHOTOS.olympiad,
                        'PSM ICT & Coding Lab'
                      )
                    }
                    className="h-24 rounded-[16px] overflow-hidden bg-surface-container border border-outline"
                  >
                    <ResilientImage
                      src={PSM_CAMPUS_PHOTOS.olympiad}
                      alt="PSM ICT Lab"
                      className="w-full h-full object-cover"
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. About Xcubator */}
      <section
        id="about-xcubator"
        className="scroll-mt-24 bg-surface border-b border-outline"
      >
        <div className="max-w-[1260px] mx-auto px-4 md:px-8 py-10 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <ScrollReveal variant="left" className="lg:col-span-6 flex flex-col gap-3">
              <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
                About Xcubator
              </span>
              <h2 className="font-display text-headline-lg-mobile sm:text-[34px] font-extrabold leading-tight uppercase text-on-surface text-balance">
                Where Creativity Meets Technology.
              </h2>
              <p className="font-body text-body-lg text-on-surface-variant leading-relaxed text-pretty">
                Launched in 2025 at Mir Sher Muhammad Khan Talpur Public School, XCUBATOR bridges
                classroom theory with hands-on robotics, software development, AI literacy, and
                mentored student problem-solving.
              </p>
            </ScrollReveal>
            <ScrollReveal variant="right" delayMs={80} className="lg:col-span-6">
              <button
                type="button"
                onClick={() =>
                  onOpenLightbox(
                    PSM_CAMPUS_PHOTOS.studentCouncil,
                    'XCUBATOR — Student Innovation & Leadership Collaboration'
                  )
                }
                className="psm-img-zoom group block w-full h-[240px] sm:h-[300px] rounded-[22px] overflow-hidden border border-outline shadow-[0_18px_42px_-16px_rgba(15,41,74,0.18)] cursor-zoom-in"
              >
                <ResilientImage
                  src={PSM_CAMPUS_PHOTOS.studentCouncil}
                  alt="PSM Student Innovators Collaborating"
                  className="w-full h-full object-cover object-[center_28%]"
                />
              </button>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 3. Focus Areas / What Happens Here — Animated Interactive Showcase */}
      <section
        id="what-happens-here"
        className="scroll-mt-24 bg-surface-container border-b border-outline"
      >
        <div className="max-w-[1260px] mx-auto px-4 md:px-8 py-10 lg:py-14">
          <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
                Focus Areas
              </span>
              <h2 className="font-display text-headline-lg-mobile sm:text-[34px] font-extrabold uppercase text-on-surface leading-tight">
                What Happens Here
              </h2>
            </div>
            <p className="font-body text-body-md text-on-surface-variant max-w-xs sm:text-right">
              Select a track below to preview lab activities and hands-on focus.
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FOCUS_AREAS.map((area, idx) => {
              const Icon = area.icon;
              const isActive = activeFocusKey === area.key;
              return (
                <ScrollReveal
                  key={area.key}
                  delayMs={idx * 80}
                  variant="up"
                  className="h-full"
                >
                  <button
                    type="button"
                    data-active={isActive}
                    aria-pressed={isActive}
                    onClick={() => setActiveFocusKey(area.key)}
                    style={{ '--xcub-accent': area.accentGradient } as CSSProperties}
                    className={`xcub-focus-card group w-full h-full text-left border rounded-[22px] p-5 flex flex-col gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 ${
                      isActive
                        ? `${area.activeBorderClass} bg-surface-container`
                        : 'bg-surface border-outline hover:border-primary/40 hover:bg-surface-container'
                    }`}
                  >
                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <span
                        className={`xcub-focus-icon xcub-icon-drift inline-flex items-center justify-center w-11 h-11 rounded-[14px] ${
                          isActive
                            ? 'bg-primary text-white shadow-[0_8px_18px_-8px_rgba(15,41,74,0.45)]'
                            : area.iconBgClass
                        }`}
                        style={{ animationDelay: `${idx * 420}ms` }}
                      >
                        <Icon className="w-5 h-5" strokeWidth={2} />
                      </span>
                      <span className="font-label text-xs text-on-surface-variant/80 font-medium tabular-nums">
                        {area.num} · Track
                      </span>
                    </div>

                    <div className="relative z-10 flex flex-col gap-1.5">
                      <h3 className="font-display text-[18px] font-extrabold uppercase text-on-surface leading-snug group-hover:text-primary transition-colors">
                        {area.title}
                      </h3>
                      <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
                        {area.desc}
                      </p>
                    </div>

                    <div className="relative z-10 mt-auto pt-3 border-t border-outline/80 flex items-center justify-between text-xs font-medium text-primary">
                      <span>{isActive ? 'Selected track' : 'Explore track'}</span>
                      <ArrowRight
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          isActive ? 'translate-x-1 text-[#0E7C47]' : 'group-hover:translate-x-1'
                        }`}
                      />
                    </div>
                  </button>
                </ScrollReveal>
              );
            })}
          </div>

          {/* Animated Track Spotlight Panel */}
          <div
            key={activeFocus.key}
            className="xcub-spotlight-in mt-5 bg-primary text-white rounded-[22px] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-[0_18px_40px_-20px_rgba(15,41,74,0.35)]"
          >
            <div className="flex flex-col gap-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-white/80 font-label">
                <span className="tabular-nums font-semibold text-[#86EFAC]">
                  {activeFocus.num} · {activeFocus.title}
                </span>
                <span aria-hidden="true">/</span>
                <span>{activeFocus.highlights.join(' · ')}</span>
              </div>
              <p className="font-body text-[15px] text-white/95 leading-relaxed max-w-2xl">
                {activeFocus.outcome}
              </p>
            </div>

            <button
              type="button"
              onClick={() => scrollTo('innovation-process')}
              className="psm-cta-shine group self-start md:self-auto shrink-0 inline-flex items-center gap-2 bg-white text-primary rounded-full pl-5 pr-2 py-2 font-label text-xs font-semibold hover:bg-surface-variant transition-all duration-200 cursor-pointer whitespace-nowrap"
            >
              <span>See Innovation Process</span>
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#0E7C47] text-white transition-transform duration-200 group-hover:translate-x-0.5">
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* 4. Innovation Process */}
      <section id="innovation-process" className="scroll-mt-24 max-w-[1260px] mx-auto px-4 md:px-8 py-12 lg:py-16">
        <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-9">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
              How Ideas Grow
            </span>
            <h2 className="font-display text-headline-lg-mobile sm:text-[34px] font-extrabold uppercase text-on-surface">
              Innovation Process
            </h2>
          </div>
          <p className="font-body text-body-md text-on-surface-variant max-w-sm sm:text-right">
            From curiosity to working prototype — five guided phases inside the lab.
          </p>
        </ScrollReveal>

        <div className="relative">
          <div
            className="hidden md:block absolute top-6 left-8 right-8 h-[3px] rounded-full psm-journey-flow xcub-process-line"
            aria-hidden="true"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
            {PROCESS_STEPS.map((step, i) => (
              <ScrollReveal key={step.num} delayMs={i * 95} variant="up" className="relative">
                <article className="group relative h-full bg-surface-container border border-outline hover:border-[#1D4ED8]/60 rounded-[22px] p-5 flex flex-col gap-2.5 shadow-[0_10px_28px_-18px_rgba(15,41,74,0.14)] hover:shadow-[0_22px_48px_-16px_rgba(29,78,216,0.22)] hover:-translate-y-1.5 transition-all duration-300">
                  <div className="flex items-center justify-between">
                    <span
                      className={`psm-node-pulse inline-flex items-center justify-center w-11 h-11 rounded-full text-white font-display text-[14px] font-extrabold tabular-nums transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6 ${
                        i === PROCESS_STEPS.length - 1
                          ? 'bg-accent'
                          : 'bg-primary group-hover:bg-[#1D4ED8]'
                      }`}
                      style={{ animationDelay: `${i * 380}ms` }}
                    >
                      {step.num}
                    </span>
                    <span className="font-label text-[11px] text-on-surface-variant/75 font-medium tabular-nums">
                      Step {i + 1}/5
                    </span>
                  </div>
                  <h3 className="font-display text-[18px] font-extrabold uppercase text-on-surface group-hover:text-primary transition-colors pt-1">
                    {step.title}
                  </h3>
                  <p className="font-body text-[12.5px] text-on-surface-variant leading-relaxed">
                    {step.desc}
                  </p>
                  <div
                    className="mt-auto pt-2 h-1 w-10 group-hover:w-20 bg-gradient-to-r from-[#1D4ED8] to-accent rounded-full transition-all duration-500"
                    aria-hidden="true"
                  />
                </article>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Innovation Environment — Bright Low-Fade Gallery */}
      <section
        id="innovation-environment"
        className="scroll-mt-24 bg-surface-container border-t border-outline"
      >
        <div className="max-w-[1260px] mx-auto px-4 md:px-8 py-10 lg:py-14">
          <ScrollReveal className="flex flex-col gap-1 mb-6">
            <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
              Campus Innovation Spaces
            </span>
            <h2 className="font-display text-headline-lg-mobile sm:text-[32px] font-extrabold uppercase text-on-surface">
              Innovation Environment
            </h2>
          </ScrollReveal>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {ENVIRONMENT_TILES.map((tile, idx) => (
              <ScrollReveal key={tile.label} delayMs={idx * 60} variant="scale">
                <button
                  type="button"
                  onClick={() => onOpenLightbox(tile.src, tile.caption)}
                  className="sl-pillar-card group relative w-full h-44 sm:h-56 rounded-[22px] overflow-hidden border border-outline bg-surface-variant text-left cursor-zoom-in block"
                >
                  <ResilientImage
                    src={tile.src}
                    alt={tile.caption}
                    className={`w-full h-full object-cover ${tile.pos}`}
                  />
                  <div className="sl-pillar-scrim absolute inset-0" aria-hidden="true" />
                  <span className="absolute inset-x-0 bottom-0 z-10 block px-4 py-3 font-label text-xs sm:text-[13px] font-semibold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.55)]">
                    {tile.label}
                  </span>
                </button>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
