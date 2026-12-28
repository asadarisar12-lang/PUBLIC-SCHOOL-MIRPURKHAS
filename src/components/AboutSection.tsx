import { useState, FormEvent } from 'react';
import { ArrowRight, ArrowUpRight, Crosshair, Eye, X } from 'lucide-react';
import {
  AboutConfig,
  CORE_VALUES,
  DEFAULT_ABOUT_CONFIG,
  MILESTONES,
  Milestone,
  loadFromStorage,
  saveToStorage,
} from '../data/psmData';
import type { AboutSectionOverride } from '../utils/adminAuthHelpers';
import { ResilientImage } from './ResilientImage';
import { ScrollReveal } from './ScrollReveal';

interface AboutSectionProps {
  onOpenLightbox: (src: string, caption: string) => void;
  liveAbout?: AboutSectionOverride | null;
}

const ABOUT_STORAGE_KEY = 'psm_about_config';

export function AboutSection({ onOpenLightbox, liveAbout }: AboutSectionProps) {
  const [config, setConfig] = useState<AboutConfig>(() =>
    loadFromStorage(ABOUT_STORAGE_KEY, DEFAULT_ABOUT_CONFIG)
  );
  const effectiveConfig: AboutConfig = liveAbout
    ? {
        kicker: liveAbout.kicker?.trim() || DEFAULT_ABOUT_CONFIG.kicker,
        estBadge: liveAbout.estBadge?.trim() || DEFAULT_ABOUT_CONFIG.estBadge,
        headline: liveAbout.headline?.trim() || DEFAULT_ABOUT_CONFIG.headline,
        description: liveAbout.description?.trim() || DEFAULT_ABOUT_CONFIG.description,
        vision: liveAbout.vision?.trim() || DEFAULT_ABOUT_CONFIG.vision,
        mission: liveAbout.mission?.trim() || DEFAULT_ABOUT_CONFIG.mission,
        photoMain: liveAbout.photoMain?.trim() || DEFAULT_ABOUT_CONFIG.photoMain,
        photoSub1: liveAbout.photoSub1?.trim() || DEFAULT_ABOUT_CONFIG.photoSub1,
        photoSub2: liveAbout.photoSub2?.trim() || DEFAULT_ABOUT_CONFIG.photoSub2,
      }
    : config;
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [draft, setDraft] = useState<AboutConfig>(config);

  const openAdmin = () => {
    setDraft(config);
    setAdminOpen(true);
  };

  const handleSaveAdmin = (e: FormEvent) => {
    e.preventDefault();
    const cleaned: AboutConfig = {
      kicker: draft.kicker.trim() || DEFAULT_ABOUT_CONFIG.kicker,
      estBadge: draft.estBadge.trim() || DEFAULT_ABOUT_CONFIG.estBadge,
      headline: draft.headline.trim() || DEFAULT_ABOUT_CONFIG.headline,
      description: draft.description.trim() || DEFAULT_ABOUT_CONFIG.description,
      vision: draft.vision.trim() || DEFAULT_ABOUT_CONFIG.vision,
      mission: draft.mission.trim() || DEFAULT_ABOUT_CONFIG.mission,
      photoMain: draft.photoMain.trim() || DEFAULT_ABOUT_CONFIG.photoMain,
      photoSub1: draft.photoSub1.trim() || DEFAULT_ABOUT_CONFIG.photoSub1,
      photoSub2: draft.photoSub2.trim() || DEFAULT_ABOUT_CONFIG.photoSub2,
    };
    setConfig(cleaned);
    saveToStorage(ABOUT_STORAGE_KEY, cleaned);
    setAdminOpen(false);
  };

  const handleReset = () => {
    setConfig(DEFAULT_ABOUT_CONFIG);
    setDraft(DEFAULT_ABOUT_CONFIG);
    saveToStorage(ABOUT_STORAGE_KEY, DEFAULT_ABOUT_CONFIG);
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="about-psm-section" aria-label="About PSM" className="w-full bg-surface">
      {/* 1. About Hero Area */}
      <div className="max-w-[1260px] mx-auto px-4 md:px-8 pt-10 pb-12 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Side */}
          <div className="lg:col-span-5 flex flex-col items-start gap-6">
            <div className="about-reveal-1 flex items-center gap-2">
              <span className="w-8 h-[2px] bg-[#1D4ED8]" aria-hidden="true" />
              <span className="font-label text-label-sm uppercase tracking-widest text-primary font-semibold">
                {effectiveConfig.kicker}
              </span>
            </div>

            <h2 className="about-reveal-2 font-display text-display-xl-mobile md:text-[42px] xl:text-[52px] font-black leading-[0.98] tracking-[-1.2px] uppercase text-on-surface text-balance">
              {effectiveConfig.headline}
            </h2>

            <p className="about-reveal-3 font-body text-body-lg text-on-surface-variant max-w-prose leading-relaxed text-pretty">
              {effectiveConfig.description}
            </p>

            <div className="about-reveal-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto pt-1">
              <button
                type="button"
                onClick={() => scrollTo('about-timeline')}
                className="group inline-flex items-center justify-center sm:justify-start gap-2 bg-primary text-on-primary rounded-full pl-6 pr-2 py-2 font-label text-label-lg transition-all duration-300 hover:bg-[#163B6B] hover:shadow-[0_12px_28px_rgba(15,41,74,0.2)] cursor-pointer whitespace-nowrap"
              >
                <span>Discover Our History</span>
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#1D4ED8] text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="w-4 h-4" strokeWidth={2.2} />
                </span>
              </button>

              <button
                type="button"
                onClick={() => scrollTo('about-vision-mission')}
                className="group inline-flex items-center justify-center sm:justify-start gap-2 bg-surface-container text-on-surface border border-outline rounded-full pl-6 pr-2 py-2 font-label text-label-lg transition-all duration-300 hover:border-primary hover:bg-surface-variant/60 cursor-pointer whitespace-nowrap"
              >
                <span>Explore Our Vision</span>
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary text-on-primary transition-transform duration-300 group-hover:translate-x-0.5">
                  <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
                </span>
              </button>
            </div>
          </div>

          {/* Right Side: Overlapping Campus Photography */}
          <div className="lg:col-span-7 relative">
            <div className="relative pb-10 sm:pb-14 lg:pb-16 sm:pl-6 lg:pl-10">
              <div className="absolute top-4 right-4 sm:right-6 z-30 bg-primary text-white px-4 py-1.5 rounded-full shadow-[0_12px_28px_rgba(15,41,74,0.28)] border border-white/15">
                <span className="font-label text-label-sm uppercase tracking-widest font-semibold">
                  {effectiveConfig.estBadge}
                </span>
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenLightbox(
                    effectiveConfig.photoMain,
                    'PSM Main Entrance — Mir Sher Muhammad Khan Talpur Public School, Mirpurkhas'
                  )
                }
                className="photo-stagger-main group relative block w-full h-[320px] sm:h-[440px] lg:h-[500px] rounded-[22px] overflow-hidden bg-surface-variant shadow-[0_24px_56px_rgba(15,41,74,0.14)] border border-outline text-left cursor-zoom-in"
                aria-label="Enlarge PSM Main Entrance photograph"
              >
                <ResilientImage
                  src={effectiveConfig.photoMain}
                  alt="PSM Main Entrance — Mir Sher Muhammad Khan Talpur Public School, Mirpurkhas"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <span className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-primary/55 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </button>

              <button
                type="button"
                onClick={() =>
                  onOpenLightbox(
                    effectiveConfig.photoSub1,
                    'PSM Classroom & STEAM Incubation Activities'
                  )
                }
                className="photo-stagger-sub1 group hidden sm:block absolute left-0 bottom-0 z-20 w-[44%] max-w-[280px] h-[170px] lg:h-[196px] rounded-[22px] overflow-hidden bg-surface-container p-1.5 shadow-[0_20px_48px_rgba(13,13,13,0.18)] border border-outline text-left cursor-zoom-in"
                aria-label="Enlarge PSM Classroom Activities photograph"
              >
                <div className="w-full h-full rounded-[16px] overflow-hidden">
                  <ResilientImage
                    src={effectiveConfig.photoSub1}
                    alt="PSM Classroom & STEAM Incubation Activities"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  onOpenLightbox(
                    effectiveConfig.photoSub2,
                    'PSM Student Activities & Huawei ICT Competition'
                  )
                }
                className="photo-stagger-sub2 group hidden sm:block absolute right-6 lg:right-10 -bottom-2 z-20 w-[38%] max-w-[240px] h-[148px] lg:h-[172px] rounded-[22px] overflow-hidden bg-surface-container p-1.5 shadow-[0_20px_48px_rgba(13,13,13,0.18)] border border-outline text-left cursor-zoom-in"
                aria-label="Enlarge PSM Student Activities photograph"
              >
                <div className="w-full h-full rounded-[16px] overflow-hidden">
                  <ResilientImage
                    src={effectiveConfig.photoSub2}
                    alt="PSM Student Activities & Huawei ICT Competition"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
              </button>

              {/* Mobile secondary photos */}
              <div className="grid grid-cols-2 gap-2 mt-2 sm:hidden">
                <button
                  type="button"
                  onClick={() =>
                    onOpenLightbox(
                      effectiveConfig.photoSub1,
                      'PSM Classroom & STEAM Incubation Activities'
                    )
                  }
                  className="h-32 rounded-[16px] overflow-hidden bg-surface-container border border-outline shadow-sm"
                >
                  <ResilientImage src={effectiveConfig.photoSub1} alt="PSM Classroom Activities" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onOpenLightbox(
                      effectiveConfig.photoSub2,
                      'PSM Student Activities & Huawei ICT Competition'
                    )
                  }
                  className="h-32 rounded-[16px] overflow-hidden bg-surface-container border border-outline shadow-sm"
                >
                  <ResilientImage src={effectiveConfig.photoSub2} alt="PSM Student Activities" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Historical Journey Timeline */}
      <div id="about-timeline" className="bg-surface-container border-y border-outline">
        <div className="max-w-[1260px] mx-auto px-4 md:px-8 py-10 lg:py-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
                HISTORICAL JOURNEY
              </span>
              <h2 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface">
                FOUR DECADES OF MILESTONES
              </h2>
            </div>
            <p className="font-body text-body-md text-on-surface-variant max-w-sm">
              Select any milestone to explore the institutional history of PSM Mirpurkhas.
            </p>
          </div>

          <div className="relative">
            <div
              className="hidden md:block absolute top-[22px] left-0 right-0 h-[2px] bg-[#1D4ED8]/25"
              aria-hidden="true"
            />
            <div
              className="md:hidden absolute top-2 bottom-2 left-[11px] w-[2px] bg-[#1D4ED8]/25"
              aria-hidden="true"
            />

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 md:gap-8">
              {MILESTONES.map((ms) => (
                <button
                  key={ms.year}
                  type="button"
                  onClick={() => setSelectedMilestone(ms)}
                  className="milestone-btn group relative pl-9 md:pl-0 md:pt-12 text-left flex flex-col gap-2 transition-transform duration-300 hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md p-2 -m-2 cursor-pointer"
                >
                  <span
                    className="absolute left-[4px] md:left-2 top-3 md:top-[15px] w-4 h-4 rounded-full bg-surface-container border-[3px] border-[#1D4ED8] group-hover:scale-125 group-hover:bg-[#1D4ED8] transition-all duration-300"
                    aria-hidden="true"
                  />
                  <span className="font-display text-[36px] lg:text-[44px] font-black leading-none text-primary tabular-nums">
                    {ms.year}
                  </span>
                  <span className="font-display text-title-md uppercase text-on-surface group-hover:text-[#1D4ED8] transition-colors">
                    {ms.title}
                  </span>
                  <span className="font-body text-body-md text-on-surface-variant">
                    {ms.summary}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Vision & Mission */}
      <div id="about-vision-mission" className="max-w-[1260px] mx-auto px-4 md:px-8 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          <ScrollReveal variant="left" delayMs={40}>
            <article className="group relative h-full overflow-hidden bg-surface-container border border-outline hover:border-[#1D4ED8]/50 rounded-[24px] p-6 sm:p-10 shadow-[0_14px_40px_rgba(15,41,74,0.06)] hover:shadow-[0_24px_56px_-18px_rgba(29,78,216,0.2)] hover:-translate-y-1.5 transition-all duration-500 flex flex-col justify-between gap-6">
              <div
                className="psm-glow-secondary pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full bg-[#1D4ED8]/10 blur-3xl"
                aria-hidden="true"
              />
              <div className="relative z-10 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
                    01 • DIRECTION
                  </span>
                  <span className="psm-soft-float inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#1D4ED8]/10 text-[#1D4ED8] group-hover:bg-[#1D4ED8] group-hover:text-white group-hover:rotate-6 transition-all duration-300 shadow-sm">
                    <Eye className="w-5 h-5" strokeWidth={2} />
                  </span>
                </div>
                <h2 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface group-hover:text-primary transition-colors">
                  OUR VISION
                </h2>
                <p className="font-body text-body-lg text-on-surface-variant leading-relaxed text-pretty">
                  {effectiveConfig.vision}
                </p>
              </div>
              <div
                className="relative z-10 h-1.5 w-16 group-hover:w-36 bg-gradient-to-r from-[#1D4ED8] to-accent rounded-full transition-all duration-500"
                aria-hidden="true"
              />
            </article>
          </ScrollReveal>

          <ScrollReveal variant="right" delayMs={150}>
            <article className="group relative h-full overflow-hidden bg-primary text-white rounded-[24px] p-6 sm:p-10 shadow-[0_18px_48px_rgba(15,41,74,0.2)] hover:shadow-[0_28px_64px_-16px_rgba(15,41,74,0.42)] hover:-translate-y-1.5 transition-all duration-500 flex flex-col justify-between gap-6">
              <div
                className="psm-glow-primary pointer-events-none absolute -bottom-20 -right-16 w-64 h-64 rounded-full bg-accent/30 blur-3xl"
                aria-hidden="true"
              />
              <div className="relative z-10 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm uppercase tracking-widest text-emerald-300 font-semibold">
                    02 • PURPOSE
                  </span>
                  <span className="psm-award-float inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-white/10 text-emerald-300 border border-white/15 group-hover:bg-accent group-hover:text-white group-hover:border-accent transition-all duration-300">
                    <Crosshair className="w-5 h-5" strokeWidth={2} />
                  </span>
                </div>
                <h2 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-white">
                  OUR MISSION
                </h2>
                <p className="font-body text-body-lg text-white/85 leading-relaxed text-pretty">
                  {effectiveConfig.mission}
                </p>
              </div>
              <div
                className="relative z-10 h-1.5 w-16 group-hover:w-36 bg-gradient-to-r from-emerald-400 to-[#388BFD] rounded-full transition-all duration-500"
                aria-hidden="true"
              />
            </article>
          </ScrollReveal>
        </div>
      </div>

      {/* 4. Core Values: S.E.R.V.I.C.E. */}
      <div id="about-core-values" className="bg-surface-container border-t border-outline">
        <div className="max-w-[1260px] mx-auto px-4 md:px-8 py-10 lg:py-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
                CORE VALUES • S.E.R.V.I.C.E.
              </span>
              <h2 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface">
                THE VALUES THAT DEFINE US
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
            {CORE_VALUES.map((val, idx) => (
              <div
                key={`${val.letter}-${idx}`}
                className={`group bg-surface border border-outline rounded-[22px] p-4 flex flex-col gap-2 hover:border-[#1D4ED8] hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(15,41,74,0.08)] transition-all duration-300 ${
                  idx === CORE_VALUES.length - 1 ? 'col-span-2 sm:col-span-1' : ''
                }`}
              >
                <span className="font-display text-[42px] font-black leading-none text-primary group-hover:text-[#1D4ED8] transition-colors">
                  {val.letter}
                </span>
                <span className="font-display text-[14px] font-extrabold uppercase text-on-surface leading-snug">
                  {val.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Historical Milestone Detail Modal */}
      {selectedMilestone && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="history-modal-title"
          className="fixed inset-0 z-50 bg-primary/50 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedMilestone(null);
          }}
        >
          <div className="w-full max-w-xl bg-surface-container border border-outline rounded-[22px] shadow-[0_24px_60px_rgba(13,13,13,0.28)] p-6 sm:p-8 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4 border-b border-outline pb-3">
              <div>
                <span className="font-label text-label-sm uppercase text-[#1D4ED8] font-semibold tabular-nums">
                  {selectedMilestone.year}
                </span>
                <h3
                  id="history-modal-title"
                  className="font-display text-headline-lg-mobile uppercase text-on-surface mt-1"
                >
                  {selectedMilestone.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close history detail"
                onClick={() => setSelectedMilestone(null)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-outline bg-surface text-on-surface hover:bg-surface-variant transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
              {selectedMilestone.detail}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline pt-3">
              <span className="font-label text-xs uppercase tracking-[0.8px] text-accent font-semibold">
                PSM Historical Archive • Est. 1980
              </span>
              <button
                type="button"
                onClick={() => setSelectedMilestone(null)}
                className="px-6 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-[#163B6B] transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin About Editor Modal */}
      {adminOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="about-admin-title"
          className="fixed inset-0 z-50 bg-primary/50 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAdminOpen(false);
          }}
        >
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-surface-container border border-outline rounded-[22px] shadow-[0_24px_60px_rgba(13,13,13,0.28)] p-6 sm:p-8 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4 border-b border-outline pb-3">
              <div>
                <span className="font-label text-label-sm uppercase text-[#1D4ED8] font-semibold">
                  PSM ADMINISTRATION
                </span>
                <h3
                  id="about-admin-title"
                  className="font-display text-headline-lg-mobile uppercase text-on-surface mt-1"
                >
                  Edit About PSM Content
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close editor"
                onClick={() => setAdminOpen(false)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-outline bg-surface text-on-surface hover:bg-surface-variant transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAdmin} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant">
                    Kicker Label
                  </span>
                  <input
                    type="text"
                    required
                    value={draft.kicker}
                    onChange={(e) => setDraft({ ...draft, kicker: e.target.value })}
                    className="px-3 py-2 rounded-[10px] border border-outline bg-surface text-body-md text-on-surface focus:outline-none focus:border-primary"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant">
                    Floating Badge
                  </span>
                  <input
                    type="text"
                    required
                    value={draft.estBadge}
                    onChange={(e) => setDraft({ ...draft, estBadge: e.target.value })}
                    className="px-3 py-2 rounded-[10px] border border-outline bg-surface text-body-md text-on-surface focus:outline-none focus:border-primary"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Main Headline
                </span>
                <input
                  type="text"
                  required
                  value={draft.headline}
                  onChange={(e) => setDraft({ ...draft, headline: e.target.value })}
                  className="px-3 py-2 rounded-[10px] border border-outline bg-surface text-body-md text-on-surface focus:outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Hero Description
                </span>
                <input
                  type="text"
                  required
                  value={draft.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  className="px-3 py-2 rounded-[10px] border border-outline bg-surface text-body-md text-on-surface focus:outline-none focus:border-primary"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant">
                    Our Vision
                  </span>
                  <textarea
                    rows={3}
                    required
                    value={draft.vision}
                    onChange={(e) => setDraft({ ...draft, vision: e.target.value })}
                    className="px-3 py-2 rounded-[10px] border border-outline bg-surface text-body-md text-on-surface focus:outline-none focus:border-primary"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant">
                    Our Mission
                  </span>
                  <textarea
                    rows={3}
                    required
                    value={draft.mission}
                    onChange={(e) => setDraft({ ...draft, mission: e.target.value })}
                    className="px-3 py-2 rounded-[10px] border border-outline bg-surface text-body-md text-on-surface focus:outline-none focus:border-primary"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant">
                    Main Photo URL
                  </span>
                  <input
                    type="text"
                    required
                    value={draft.photoMain}
                    onChange={(e) => setDraft({ ...draft, photoMain: e.target.value })}
                    className="px-3 py-2 rounded-[10px] border border-outline bg-surface text-body-md text-on-surface focus:outline-none focus:border-primary"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant">
                    Classroom Photo URL
                  </span>
                  <input
                    type="text"
                    required
                    value={draft.photoSub1}
                    onChange={(e) => setDraft({ ...draft, photoSub1: e.target.value })}
                    className="px-3 py-2 rounded-[10px] border border-outline bg-surface text-body-md text-on-surface focus:outline-none focus:border-primary"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant">
                    Activity Photo URL
                  </span>
                  <input
                    type="text"
                    required
                    value={draft.photoSub2}
                    onChange={(e) => setDraft({ ...draft, photoSub2: e.target.value })}
                    className="px-3 py-2 rounded-[10px] border border-outline bg-surface text-body-md text-on-surface focus:outline-none focus:border-primary"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline pt-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-1.5 rounded-full border border-outline bg-surface text-on-surface font-label text-label-sm uppercase hover:bg-surface-variant transition-colors cursor-pointer"
                >
                  Reset Defaults
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAdminOpen(false)}
                    className="px-4 py-1.5 rounded-full border border-outline bg-surface text-on-surface font-label text-label-lg hover:bg-surface-variant transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-[#163B6B] transition-colors cursor-pointer"
                  >
                    Save &amp; Apply
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
