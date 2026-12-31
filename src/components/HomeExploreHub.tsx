import { ArrowUpRight } from 'lucide-react';
import { DEFAULT_EXPLORE_SECTION } from '../data/psmSectionDefaults';
import type { ExploreSectionOverride } from '../utils/adminAuthHelpers';
import { NavSectionId } from './Header';
import { ResilientImage } from './ResilientImage';
import { ScrollReveal } from './ScrollReveal';

interface HomeExploreHubProps {
  onNavigateSection: (sectionId: NavSectionId) => void;
  liveExplore?: ExploreSectionOverride | null;
}

export function HomeExploreHub({ onNavigateSection, liveExplore }: HomeExploreHubProps) {
  const kicker = liveExplore?.kicker?.trim() || DEFAULT_EXPLORE_SECTION.kicker;
  const heading = liveExplore?.heading?.trim() || DEFAULT_EXPLORE_SECTION.heading;
  const subtitle = liveExplore?.subtitle?.trim() || DEFAULT_EXPLORE_SECTION.subtitle;
  const cards =
    liveExplore?.cards && liveExplore.cards.length > 0
      ? liveExplore.cards
      : DEFAULT_EXPLORE_SECTION.cards;

  return (
    <section
      aria-label="Explore PSM Pages"
      className="scroll-mt-24 px-4 md:px-8 py-12 sm:py-16"
    >
      <div className="max-w-[1260px] mx-auto flex flex-col gap-8">
        <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm uppercase text-accent font-semibold">
              {kicker}
            </span>
            <h2 className="font-display text-headline-lg-mobile sm:text-[38px] font-black leading-[1.05] tracking-[-0.6px] uppercase text-on-surface">
              {heading}
            </h2>
          </div>
          <p className="font-body text-sm text-on-surface-variant max-w-md sm:text-right">
            {subtitle}
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {cards.map((page, idx) => (
            <ScrollReveal
              key={page.id}
              delayMs={(idx % 4) * 70}
              variant="up"
              className={page.id === 'heritage-section' ? 'sm:col-span-2 lg:col-span-2' : ''}
            >
              <button
                type="button"
                onClick={() => onNavigateSection(page.id as NavSectionId)}
                className="group w-full h-full text-left bg-surface-container border border-outline hover:border-primary/50 rounded-[24px] overflow-hidden shadow-[0_10px_28px_-18px_rgba(15,41,74,0.14)] hover:shadow-[0_22px_48px_-16px_rgba(15,41,74,0.24)] hover:-translate-y-1.5 transition-all duration-400 flex flex-col cursor-pointer"
              >
                <div className="psm-img-zoom relative h-40 w-full overflow-hidden bg-surface-variant">
                  <ResilientImage
                    src={page.img}
                    alt={page.title}
                    className={`w-full h-full object-cover ${
                      page.id === 'heritage-section' || page.id === 'campus-facilities-section' || page.id === 'student-life-section'
                        ? 'object-[center_22%]'
                        : page.id === 'about-psm-section'
                          ? 'object-[center_28%]'
                          : 'object-[center_30%]'
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#091A32]/65 via-[#091A32]/10 to-transparent pointer-events-none" />
                  <span className="absolute left-3 bottom-2.5 inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#091A32]/80 backdrop-blur-sm border border-white/15 font-label text-[9.5px] uppercase tracking-[0.8px] text-white font-semibold">
                    {page.kicker}
                  </span>
                </div>

                <div className="p-4 flex flex-col gap-2 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-base font-extrabold uppercase text-on-surface group-hover:text-primary transition-colors leading-snug">
                      {page.title}
                    </h3>
                    <span className="w-7 h-7 rounded-full bg-surface border border-outline group-hover:bg-accent group-hover:border-accent group-hover:text-white text-primary inline-flex items-center justify-center shrink-0 transition-all duration-300">
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                  <p className="font-body text-xs text-on-surface-variant leading-relaxed">
                    {page.desc}
                  </p>
                </div>
              </button>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
