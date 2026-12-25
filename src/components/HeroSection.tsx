import { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PSM_IMAGES } from '../data/psmData';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onExplorePsm: () => void;
  onOpenAdmissions: () => void;
  onOpenLightbox: (src: string, caption: string) => void;
}

const COL1_PHOTOS = [
  { src: PSM_IMAGES.maingate, alt: 'Main Gate — Mir Sher Muhammad Khan Talpur Public School Mirpurkhas' },
  { src: PSM_IMAGES.incubation, alt: 'PSM STEAM & Incubation Lab' },
  { src: PSM_IMAGES.academic1, alt: 'Academic Block — PSM Mirpurkhas' },
  { src: PSM_IMAGES.visit, alt: 'STEAM Education Visit — PSM Mirpurkhas' },
  { src: PSM_IMAGES.huawei, alt: 'Huawei ICT Competition — PSM Students' },
];

const COL2_PHOTOS = [
  { src: PSM_IMAGES.huawei, alt: 'PSM Huawei ICT Competition Participants' },
  { src: PSM_IMAGES.academic2, alt: 'Academic Block — PSM Campus' },
  { src: PSM_IMAGES.incubation, alt: 'PSM Incubation Program & STEAM' },
  { src: PSM_IMAGES.admissions, alt: 'PSM Admissions & Campus Life' },
  { src: PSM_IMAGES.maingate, alt: 'PSM Main Entrance' },
];

const COL3_PHOTOS = [
  { src: PSM_IMAGES.huawei, alt: 'PSM Huawei ICT Competition Students' },
  { src: PSM_IMAGES.visit, alt: 'PSM STEAM Exhibition & Leadership Visit' },
  { src: PSM_IMAGES.academic2, alt: 'PSM Academic Block Exterior' },
  { src: PSM_IMAGES.incubation, alt: 'PSM Collaborative Incubation Lab' },
  { src: PSM_IMAGES.maingate, alt: 'Mir Sher Muhammad Khan Talpur Public School Gate' },
];

export function HeroSection({ onExplorePsm, onOpenAdmissions, onOpenLightbox }: HeroSectionProps) {
  const mosaicRef = useRef<HTMLDivElement>(null);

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
  }, []);

  return (
    <main id="view-home" className="flex-1 flex items-center px-4 md:px-8 py-6 lg:py-8">
      <div className="w-full max-w-[1260px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left-Hand Column: Main PSM Homepage Hero */}
        <section aria-label="Main PSM Homepage Hero" className="lg:col-span-6 flex flex-col items-start gap-6 hero-entrance">
          <span className="font-label text-label-sm uppercase text-on-surface-variant">
            AN INSTITUTION OF EXCELLENCE SINCE 1980
          </span>

          <h1 className="font-display text-display-xl-mobile md:text-[42px] xl:text-[52px] font-black leading-[1.02] tracking-[-1.2px] uppercase text-on-surface text-balance">
            BUILDING KNOWLEDGE SHAPING TOMORROW
          </h1>

          <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
            Mir Sher Muhammad Khan Talpur Public School, Mirpurkhas — advancing education, character
            development and innovation for future generations.
          </p>

          {/* Hero CTA Actions */}
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={onExplorePsm}
              className="psm-cta-shine inline-flex items-center gap-2 bg-primary text-on-primary rounded-full pl-6 pr-2 py-2 font-label text-label-lg transition-transform duration-200 hover:scale-[1.025] active:scale-[0.98] whitespace-nowrap cursor-pointer shadow-[0_12px_28px_-10px_rgba(15,41,74,0.35)]"
            >
              <span>Explore PSM</span>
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
              <span>Admissions</span>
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
                {[...COL1_PHOTOS, ...COL1_PHOTOS].map((photo, idx) => (
                  <button
                    key={`c1-${idx}`}
                    type="button"
                    onClick={() => onOpenLightbox(photo.src, photo.alt)}
                    className="h-36 sm:h-44 lg:h-52 rounded-[22px] overflow-hidden bg-surface-variant shrink-0 cursor-zoom-in block w-full"
                    aria-label={`Enlarge ${photo.alt}`}
                  >
                    <ResilientImage src={photo.src} alt={photo.alt} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Column 2: Scroll Upward (Staggered) */}
            <div className="overflow-hidden h-full pt-6">
              <div className="mosaic-track-up flex flex-col gap-2 md:gap-4 pb-2 md:pb-4">
                {[...COL2_PHOTOS, ...COL2_PHOTOS].map((photo, idx) => (
                  <button
                    key={`c2-${idx}`}
                    type="button"
                    onClick={() => onOpenLightbox(photo.src, photo.alt)}
                    className="h-36 sm:h-44 lg:h-52 rounded-[22px] overflow-hidden bg-surface-variant shrink-0 cursor-zoom-in block w-full"
                    aria-label={`Enlarge ${photo.alt}`}
                  >
                    <ResilientImage src={photo.src} alt={photo.alt} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Column 3: Scroll Downward */}
            <div className="overflow-hidden h-full">
              <div className="mosaic-track-down flex flex-col gap-2 md:gap-4 pb-2 md:pb-4">
                {[...COL3_PHOTOS, ...COL3_PHOTOS].map((photo, idx) => (
                  <button
                    key={`c3-${idx}`}
                    type="button"
                    onClick={() => onOpenLightbox(photo.src, photo.alt)}
                    className="h-36 sm:h-44 lg:h-52 rounded-[22px] overflow-hidden bg-surface-variant shrink-0 cursor-zoom-in block w-full"
                    aria-label={`Enlarge ${photo.alt}`}
                  >
                    <ResilientImage src={photo.src} alt={photo.alt} className="w-full h-full object-cover" />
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
