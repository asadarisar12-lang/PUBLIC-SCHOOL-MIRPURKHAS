import { useState } from 'react';
import {
  ArrowUpRight,
  Award,
  BookOpen,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  Mail,
  Phone,
  Quote,
} from 'lucide-react';
import { PSM_PRINCIPAL_PROFILE } from '../data/psmData';
import type { SiteControlsConfig } from '../utils/adminAuthHelpers';
import { ResilientImage } from './ResilientImage';
import { ScrollReveal } from './ScrollReveal';

interface HomePrincipalSectionProps {
  onOpenLightbox: (src: string, caption: string) => void;
  onOpenAbout: () => void;
  siteControls?: SiteControlsConfig | null;
}

const PRINCIPAL_HIGHLIGHTS = [
  {
    icon: GraduationCap,
    label: 'Qualifications',
    value: PSM_PRINCIPAL_PROFILE.qualifications,
  },
  {
    icon: Award,
    label: 'Leadership',
    value: PSM_PRINCIPAL_PROFILE.previousRole,
  },
  {
    icon: BookOpen,
    label: 'Academic Focus',
    value: PSM_PRINCIPAL_PROFILE.academicFocus,
  },
];

export function HomePrincipalSection({
  onOpenLightbox,
  onOpenAbout,
  siteControls,
}: HomePrincipalSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const activeQuote = siteControls?.principalQuote?.trim() || PSM_PRINCIPAL_PROFILE.quote;
  const activePhone = siteControls?.principalPhone?.trim() || PSM_PRINCIPAL_PROFILE.phone;
  const activeEmail = siteControls?.principalEmail?.trim() || PSM_PRINCIPAL_PROFILE.email;

  return (
    <section
      id="home-principal-section"
      aria-label="Principal Profile and Message"
      className="relative overflow-hidden bg-surface-container border-y border-outline px-4 md:px-8 py-12 sm:py-16"
    >
      {/* Subtle Ambient Decorative Glows */}
      <div
        className="psm-glow-primary pointer-events-none absolute -top-24 -left-16 w-72 h-72 rounded-full bg-primary/[0.06] blur-3xl"
        aria-hidden="true"
      />
      <div
        className="psm-glow-secondary pointer-events-none absolute -bottom-24 -right-12 w-80 h-80 rounded-full bg-[#0E7C47]/[0.07] blur-3xl"
        aria-hidden="true"
      />

      <div className="relative max-w-[1260px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Real Principal Portrait with Subtle Framing & Lift */}
          <ScrollReveal variant="left" className="lg:col-span-5">
            <div className="relative mx-auto max-w-[440px] lg:max-w-none">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2.5 sm:-inset-3 rounded-[30px] border border-primary/15 bg-gradient-to-br from-primary/[0.05] via-transparent to-[#0E7C47]/[0.08]"
              />
              <figure className="relative">
                <button
                  type="button"
                  onClick={() =>
                    onOpenLightbox(
                      PSM_PRINCIPAL_PROFILE.photo,
                      `${PSM_PRINCIPAL_PROFILE.name} — ${PSM_PRINCIPAL_PROFILE.role}, PSM Mirpurkhas`
                    )
                  }
                  className="psm-img-zoom group relative block w-full aspect-[4/3] rounded-[24px] overflow-hidden bg-surface-variant border border-outline shadow-[0_22px_50px_-18px_rgba(15,41,74,0.24)] cursor-zoom-in"
                >
                  <ResilientImage
                    src={PSM_PRINCIPAL_PROFILE.photo}
                    alt={`${PSM_PRINCIPAL_PROFILE.name}, Principal of Mir Sher Muhammad Khan Talpur Public School`}
                    className="w-full h-full object-cover object-[center_18%]"
                  />
                </button>
                <figcaption className="mt-3 px-1 flex items-center justify-between gap-2 text-xs font-body text-on-surface-variant">
                  <span className="font-semibold text-primary">
                    {PSM_PRINCIPAL_PROFILE.name}
                  </span>
                  <span className="text-on-surface-variant/80">
                    Principal&apos;s Office · PSM
                  </span>
                </figcaption>
              </figure>
            </div>
          </ScrollReveal>

          {/* Right: Structured Principal Details & Expandable Official Message */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            <ScrollReveal variant="right" className="flex flex-col gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-[2px] bg-[#0E7C47]" aria-hidden="true" />
                <span className="font-label text-label-sm uppercase tracking-widest text-accent font-semibold">
                  Office of the Principal
                </span>
              </div>

              <h2 className="font-display text-[30px] sm:text-[38px] xl:text-[42px] font-black leading-[1.03] tracking-[-0.7px] uppercase text-on-surface text-balance">
                {PSM_PRINCIPAL_PROFILE.name}
              </h2>

              <p className="font-label text-xs sm:text-[13px] font-medium text-primary/85">
                {PSM_PRINCIPAL_PROFILE.role} · {PSM_PRINCIPAL_PROFILE.institution}
              </p>
            </ScrollReveal>

            {/* Clean Editorial Quote / Expandable Message */}
            <ScrollReveal variant="up" delayMs={70}>
              <div className="relative bg-surface border border-outline border-l-4 border-l-[#0E7C47] rounded-[18px] p-5 sm:p-6 shadow-[0_12px_30px_-20px_rgba(15,41,74,0.16)]">
                <Quote
                  className="w-5 h-5 text-[#0E7C47]/65 mb-2"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                {!expanded ? (
                  <p className="font-body text-[14.5px] sm:text-[15.5px] text-on-surface leading-relaxed">
                    &ldquo;{activeQuote}&rdquo;
                  </p>
                ) : (
                  <div className="xcub-spotlight-in flex flex-col gap-3">
                    {PSM_PRINCIPAL_PROFILE.fullMessage.map((para, idx) => (
                      <p
                        key={idx}
                        className="font-body text-[14px] text-on-surface-variant leading-relaxed"
                      >
                        {para}
                      </p>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setExpanded((prev) => !prev)}
                  className="mt-3.5 inline-flex items-center gap-1.5 font-label text-xs font-semibold text-primary hover:text-accent transition-colors cursor-pointer"
                >
                  <span>{expanded ? 'Show Less' : 'Read Full Message'}</span>
                  {expanded ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </ScrollReveal>

            {/* 3 Scannable Unboxed Key Facts */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
              {PRINCIPAL_HIGHLIGHTS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <ScrollReveal
                    key={item.label}
                    variant="up"
                    delayMs={110 + idx * 70}
                    className="h-full"
                  >
                    <div className="group h-full bg-surface border border-outline hover:border-primary/40 rounded-[16px] p-4 flex flex-col gap-1.5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_26px_-18px_rgba(15,41,74,0.2)]">
                      <div className="flex items-center gap-2 text-primary">
                        <Icon
                          className="w-4 h-4 text-[#0E7C47] shrink-0 transition-transform duration-300 group-hover:scale-110"
                          strokeWidth={2}
                        />
                        <span className="font-label text-[10.5px] uppercase tracking-[0.8px] font-bold">
                          {item.label}
                        </span>
                      </div>
                      <p className="font-body text-xs text-on-surface-variant leading-relaxed">
                        {item.value}
                      </p>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>

            {/* Clean Contact & Navigation Row */}
            <ScrollReveal
              variant="up"
              delayMs={240}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <button
                type="button"
                onClick={onOpenAbout}
                className="psm-cta-shine group inline-flex items-center gap-2.5 bg-primary text-on-primary rounded-full pl-5 pr-2 py-2 font-label text-xs font-semibold hover:bg-[#163B6B] transition-all duration-200 cursor-pointer whitespace-nowrap"
              >
                <span>About &amp; Governance</span>
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#0E7C47] text-white transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2.2} />
                </span>
              </button>

              <a
                href={`tel:${activePhone.replace(/[^\d+]/g, '')}`}
                className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-primary hover:text-accent transition-colors tabular-nums"
              >
                <Phone className="w-3.5 h-3.5 text-[#0E7C47]" />
                <span>{activePhone}</span>
              </a>

              <a
                href={`mailto:${activeEmail}`}
                className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-on-surface-variant hover:text-primary transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-primary/70" />
                <span>{activeEmail}</span>
              </a>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
