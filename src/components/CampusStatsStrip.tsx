import { DEFAULT_STATS_SECTION } from '../data/psmSectionDefaults';
import type { StatsSectionOverride } from '../utils/adminAuthHelpers';
import { AnimatedStat, ScrollReveal } from './ScrollReveal';

interface CampusStatsStripProps {
  liveStats?: StatsSectionOverride | null;
}

export function CampusStatsStrip({ liveStats }: CampusStatsStripProps = {}) {
  const kicker = liveStats?.kicker?.trim() || DEFAULT_STATS_SECTION.kicker;
  const heading = liveStats?.heading?.trim() || DEFAULT_STATS_SECTION.heading;
  const description = liveStats?.description?.trim() || DEFAULT_STATS_SECTION.description;
  const items =
    liveStats?.items && liveStats.items.length > 0 ? liveStats.items : DEFAULT_STATS_SECTION.items;

  return (
    <section
      aria-label="PSM Institutional Snapshot"
      className="relative px-4 md:px-8 py-4 sm:py-6"
    >
      <div className="max-w-[1260px] mx-auto">
        <ScrollReveal variant="scale">
          <div className="relative overflow-hidden rounded-[26px] bg-primary text-on-primary border border-white/10 shadow-[0_24px_60px_-24px_rgba(15,41,74,0.45)]">
            {/* Subtle ambient glows matching footer */}
            <div
              className="psm-glow-primary pointer-events-none absolute -top-24 -left-16 w-72 h-72 rounded-full bg-accent/25 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="psm-glow-secondary pointer-events-none absolute -bottom-24 -right-12 w-80 h-80 rounded-full bg-[#1D4ED8]/25 blur-3xl"
              aria-hidden="true"
            />

            <div className="relative z-10 px-6 py-8 sm:px-10 sm:py-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-6 border-b border-white/15">
                <div>
                  <span className="font-label text-[11px] uppercase tracking-[1.2px] text-white/70 font-semibold block">
                    {kicker}
                  </span>
                  <h2 className="font-display text-2xl sm:text-[28px] font-extrabold uppercase tracking-[-0.4px] mt-1">
                    {heading}
                  </h2>
                </div>
                <p className="font-body text-xs sm:text-sm text-white/75 max-w-md sm:text-right">
                  {description}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-4 gap-y-6 pt-7">
                {items.map((stat, idx) => (
                  <ScrollReveal
                    key={`${stat.label}-${idx}`}
                    delayMs={idx * 70}
                    className="flex flex-col items-start lg:items-center lg:text-center gap-1"
                  >
                    <span className="font-display text-3xl sm:text-[34px] font-black leading-none tracking-[-0.8px] text-white tabular-nums">
                      <AnimatedStat
                        target={stat.value}
                        suffix={stat.suffix}
                        durationMs={1250 + idx * 90}
                      />
                    </span>
                    <span className="font-label text-xs uppercase tracking-[0.8px] text-emerald-300 font-semibold pt-1">
                      {stat.label}
                    </span>
                    <span className="font-body text-[11px] text-white/65 leading-snug">
                      {stat.sublabel}
                    </span>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
