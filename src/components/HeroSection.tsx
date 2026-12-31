import { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { DEFAULT_HERO_SECTION } from '../data/psmSectionDefaults';
import type { HeroSectionOverride } from '../utils/adminAuthHelpers';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onExplorePsm: () => void;
  onOpenAdmissions: () => void;
  onOpenLightbox: (src: string, caption: string) => void;
  liveHero?: HeroSectionOverride | null;
}

export function HeroSection({
  onExplorePsm,
  onOpenAdmissions,
  onOpenLightbox,
  liveHero,
}: HeroSectionProps) {
  const mosaicRef = useRef<HTMLDivElement>(null);

  const kicker = liveHero?.kicker?.trim() || DEFAULT_HERO_SECTION.kicker;
  const headline = liveHero?.headline?.trim() || DEFAULT_HERO_SECTION.headline;
  const subtitle = liveHero?.subtitle?.trim() || DEFAULT_HERO_SECTION.subtitle;
  const primaryCta = liveHero?.primaryCta?.trim() || DEFAULT_HERO_SECTION.primaryCta;
  const secondaryCta = liveHero?.secondaryCta?.trim() || DEFAULT_HERO_SECTION.secondaryCta;
  const col1 =
    liveHero?.col1Photos && liveHero.col1Photos.length > 0
      ? liveHero.col1Photos
      : DEFAULT_HERO_SECTION.col1Photos;
  const col2 =
    liveHero?.col2Photos && liveHero.col2Photos.length > 0
      ? liveHero.col2Photos
      : DEFAULT_HERO_SECTION.col2Photos;
  const col3 =
    liveHero?.col3Photos && liveHero.col3Photos.length > 0
      ? liveHero.col3Photos
      : DEFAULT_HERO_SECTION.col3Photos;

  useEffect(() => {
    const container = mosaicRef.current;
    if (!container) return;

    const downTracks = Array.from(container.querySelectorAll<HTMLElement>('.mosaic-track-down'));
    const upTracks = Array.from(container.querySelectorAll<HTMLElement>('.mosaic-track-up'));
    const allTracks = [...downTracks, ...upTracks];
    if (!allTracks.length) return;

    allTracks.forEach((t) => {
      t.style.animation = 'none';
    });

    const DURATION = 14600;
    let startTime: number | null = null;
    let rafId = 0;

    const step = (ts: number) => {
      if (startTime === null) startTime = ts;
      const progress = ((ts - startTime) % DURATION) / DURATION;

      downTracks.forEach((t) => {
        const half = t.scrollHeight / 2;
        if (half > 0) {
          const y = -half + progress * half;
          t.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
        }
      });

      upTracks.forEach((t) => {
        const half = t.scrollHeight / 2;
        if (half > 0) {
          const y = -progress * half;
          t.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
        }
      });

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [col1.length, col2.length, col3.length]);

  return (
    <main id="view-home" className="flex-1 flex items-center px-4 md:px-8 py-6 lg:py-8">
      <div className="w-full max-w-[1260px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left-Hand Column: Main PSM Homepage Hero */}
        <section aria-label="Main PSM Homepage Hero" className="lg:col-span-6 flex flex-col items-start gap-6 hero-entrance">
          <div className="flex flex-col items-start gap-2.5">
            <p className="psm-school-title font-display text-[20px] sm:text-[23px] md:text-[26px] xl:text-[28px] font-black uppercase leading-[1.14] tracking-[-0.4px] text-balance">
              Mir Sher Muhammad Khan Talpur Public School, Mirpurkhas
            </p>
            <div
              aria-hidden="true"
              className="psm-school-accent h-[3.5px] w-32 rounded-full"
            />
            <span className="font-label text-label-sm uppercase text-on-surface-variant pt-0.5">
              {kicker}
            </span>
          </div>

          <h1 className="font-display text-display-xl-mobile md:text-[42px] xl:text-[52px] font-black leading-[1.02] tracking-[-1.2px] uppercase text-on-surface text-balance">
            {headline}
          </h1>

          <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
            {subtitle}
          </p>

          {/* Hero CTA Actions */}
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={onExplorePsm}
              className="psm-cta-shine inline-flex items-center gap-2 bg-primary text-on-primary rounded-full pl-6 pr-2 py-2 font-label text-label-lg transition-transform duration-200 hover:scale-[1.025] active:scale-[0.98] whitespace-nowrap cursor-pointer shadow-[0_12px_28px_-10px_rgba(15,41,74,0.35)]"
            >
              <span>{primaryCta}</span>
              <span
                className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-accent text-on-accent"
                aria-hidden="true"
              >
                <ArrowUpRight className="w-4 h-4" strokeWidth={2.2} />
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenAdmissions}
              className="psm-cta-shine inline-flex items-center gap-2 bg-accent text-on-accent rounded-full pl-6 pr-2 py-2 font-label text-label-lg transition-transform duration-200 hover:scale-[1.025] active:scale-[0.98] whitespace-nowrap cursor-pointer shadow-[0_12px_28px_-10px_rgba(14,124,71,0.38)]"
            >
              <span>{secondaryCta}</span>
              <span
                className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary text-on-primary"
                aria-hidden="true"
              >
                <ArrowUpRight className="w-4 h-4" strokeWidth={2.2} />
              </span>
            </button>
          </div>
        </section>

        {/* Right-Hand 3-Column Animated Mosaic (14.6s Linear Infinite) */}
        <section aria-label="PSM Campus Photography Mosaic" className="lg:col-span-6 w-full">
          <div
            ref={mosaicRef}
            className="mosaic-mask relative h-[280px] sm:h-[340px] lg:h-[500px] overflow-hidden grid grid-cols-3 gap-2 md:gap-4"
          >
            {/* Column 1: Scroll Downward */}
            <div className="overflow-hidden h-full">
              <div className="mosaic-track-down flex flex-col gap-2 md:gap-4 pb-2 md:pb-4">
                {[...col1, ...col1].map((photo, idx) => (
                  <button
                    key={`c1-${idx}`}
                    type="button"
                    onClick={() => onOpenLightbox(photo.src, photo.alt)}
                    className="h-36 sm:h-44 lg:h-52 rounded-[22px] overflow-hidden bg-surface-variant shrink-0 cursor-zoom-in block w-full"
                    aria-label={`Enlarge ${photo.alt}`}
                  >
                    <ResilientImage src={photo.src} alt={photo.alt} className="w-full h-full object-cover object-[center_28%]" />
                  </button>
                ))}
              </div>
            </div>

            {/* Column 2: Scroll Upward (Staggered) */}
            <div className="overflow-hidden h-full pt-6">
              <div className="mosaic-track-up flex flex-col gap-2 md:gap-4 pb-2 md:pb-4">
                {[...col2, ...col2].map((photo, idx) => (
                  <button
                    key={`c2-${idx}`}
                    type="button"
                    onClick={() => onOpenLightbox(photo.src, photo.alt)}
                    className="h-36 sm:h-44 lg:h-52 rounded-[22px] overflow-hidden bg-surface-variant shrink-0 cursor-zoom-in block w-full"
                    aria-label={`Enlarge ${photo.alt}`}
                  >
                    <ResilientImage src={photo.src} alt={photo.alt} className="w-full h-full object-cover object-[center_28%]" />
                  </button>
                ))}
              </div>
            </div>

            {/* Column 3: Scroll Downward */}
            <div className="overflow-hidden h-full">
              <div className="mosaic-track-down flex flex-col gap-2 md:gap-4 pb-2 md:pb-4">
                {[...col3, ...col3].map((photo, idx) => (
                  <button
                    key={`c3-${idx}`}
                    type="button"
                    onClick={() => onOpenLightbox(photo.src, photo.alt)}
                    className="h-36 sm:h-44 lg:h-52 rounded-[22px] overflow-hidden bg-surface-variant shrink-0 cursor-zoom-in block w-full"
                    aria-label={`Enlarge ${photo.alt}`}
                  >
                    <ResilientImage src={photo.src} alt={photo.alt} className="w-full h-full object-cover object-[center_28%]" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
