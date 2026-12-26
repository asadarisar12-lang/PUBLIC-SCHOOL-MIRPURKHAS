import { useMemo, useState } from 'react';
import {
  Building2,
  ChevronDown,
  ChevronUp,
  HeartHandshake,
  History,
  Landmark,
  MonitorPlay,
  Quote,
  Search,
  Sparkles,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { PSM_CAMPUS_PHOTOS } from '../data/psmData';
import {
  ADMIN_STAFF_GROUPS,
  AGRI_LAND_DONORS,
  AKUEB_ACHIEVERS_2026,
  BISE_ACHIEVERS_ARCHIVE,
  BOARD_POSITION_HOLDERS,
  CASH_DONORS,
  CHAIRMAN_MESSAGE,
  FORMER_PRINCIPALS,
  SCHOOL_LAND_DONORS,
  SCHOOL_MANAGEMENT_TEAM,
  SPECIAL_DONORS,
} from '../data/psmHeritageData';
import { CampusDirectionsCard } from './CampusDirectionsCard';
import { ResilientImage } from './ResilientImage';
import { AnimatedStat, ScrollReveal } from './ScrollReveal';

export type HeritageTabKey =
  | 'leadership'
  | 'achievers'
  | 'donors'
  | 'staff'
  | 'highlights';

import type { SanitizedAchieverInput } from '../utils/adminAuthHelpers';

interface HeritageSectionProps {
  initialTab?: HeritageTabKey;
  onOpenLightbox: (src: string, caption: string) => void;
  customAchievers?: SanitizedAchieverInput[];
}

const HERITAGE_TABS: { key: HeritageTabKey; label: string; icon: typeof History }[] = [
  { key: 'leadership', label: 'Chairman & Principals', icon: History },
  { key: 'achievers', label: 'High Achievers', icon: Trophy },
  { key: 'donors', label: 'Donors & Benefactors', icon: HeartHandshake },
  { key: 'staff', label: 'Management & Staff', icon: Users },
  { key: 'highlights', label: 'Smart Campus & Carnival', icon: MonitorPlay },
];

type DonorSubTab = 'school-land' | 'agri-land' | 'cash' | 'special';
type AchieverBoardTab = 'akueb' | 'bise';

export function HeritageSection({
  initialTab = 'leadership',
  onOpenLightbox,
  customAchievers = [],
}: HeritageSectionProps) {
  const [activeTab, setActiveTab] = useState<HeritageTabKey>(initialTab);
  const [chairmanExpanded, setChairmanExpanded] = useState(false);
  const [achieverBoard, setAchieverBoard] = useState<AchieverBoardTab>('akueb');
  const [achieverQuery, setAchieverQuery] = useState('');
  const [donorTab, setDonorTab] = useState<DonorSubTab>('school-land');

  const filteredAchievers = useMemo(() => {
    const baseSource = achieverBoard === 'akueb' ? AKUEB_ACHIEVERS_2026 : BISE_ACHIEVERS_ARCHIVE;
    const customForBoard = customAchievers.filter((c) =>
      achieverBoard === 'akueb' ? c.board === 'AKU-EB' : c.board === 'BISE'
    );
    const source = [...customForBoard, ...baseSource];
    const q = achieverQuery.trim().toLowerCase();
    if (!q) return source;
    return source.filter((item) =>
      `${item.name} ${item.fatherName} ${item.year} ${item.grade} ${item.level} ${item.position ?? ''}`
        .toLowerCase()
        .includes(q)
    );
  }, [achieverBoard, achieverQuery, customAchievers]);

  const executiveTeam = SCHOOL_MANAGEMENT_TEAM.filter((m) => m.tier === 'executive');
  const hodTeam = SCHOOL_MANAGEMENT_TEAM.filter((m) => m.tier === 'hod');
  const sectionTeam = SCHOOL_MANAGEMENT_TEAM.filter((m) => m.tier === 'section');

  return (
    <div id="heritage-section" className="w-full bg-surface">
      {/* Editorial Hero Header */}
      <section className="relative overflow-hidden bg-surface-container border-b border-outline">
        <div
          className="psm-glow-primary pointer-events-none absolute -top-24 -left-16 w-80 h-80 rounded-full bg-primary/[0.07] blur-3xl"
          aria-hidden="true"
        />
        <div
          className="psm-glow-secondary pointer-events-none absolute -bottom-24 right-0 w-96 h-96 rounded-full bg-[#0E7C47]/[0.07] blur-3xl"
          aria-hidden="true"
        />
        <div className="relative max-w-[1260px] mx-auto px-4 md:px-8 py-10 lg:py-14 flex flex-col gap-6">
          <div className="flex flex-col gap-2 max-w-3xl">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-[2px] bg-[#0E7C47]" aria-hidden="true" />
              <span className="font-label text-label-sm uppercase tracking-widest text-accent font-semibold">
                Official Archives · Est. 1980
              </span>
            </div>
            <h1 className="font-display text-[34px] sm:text-[46px] font-black leading-[0.98] tracking-[-1px] uppercase text-on-surface text-balance">
              Heritage, Honors &amp; Records
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant max-w-2xl leading-relaxed">
              Verified records from Public School Mirpurkhas — Chairman&apos;s Message, former
              principals, board position holders, donors, management team, administrative staff,
              and campus milestones.
            </p>
          </div>

          {/* Primary Tab Switcher */}
          <div
            role="tablist"
            aria-label="Heritage and Records sections"
            className="flex flex-nowrap sm:flex-wrap overflow-x-auto items-center gap-1.5 p-1.5 bg-surface border border-outline rounded-2xl w-full sm:w-fit max-w-full"
          >
            {HERITAGE_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.key)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl font-label text-xs font-semibold cursor-pointer transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-on-surface-variant hover:text-primary hover:bg-surface-container'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <section className="max-w-[1260px] mx-auto px-4 md:px-8 py-10 lg:py-14 flex flex-col gap-12">
        {/* TAB 1: CHAIRMAN'S MESSAGE & FORMER PRINCIPALS */}
        {activeTab === 'leadership' && (
          <div className="xcub-spotlight-in flex flex-col gap-10">
            {/* Chairman's Message */}
            <div className="bg-primary text-white rounded-[28px] p-6 sm:p-10 relative overflow-hidden shadow-[0_24px_56px_-22px_rgba(15,41,74,0.4)]">
              <div
                className="psm-glow-primary pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-accent/25 blur-3xl"
                aria-hidden="true"
              />
              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-4 flex flex-col gap-3">
                  <div className="inline-flex items-center gap-2 text-[#86EFAC]">
                    <Landmark className="w-4 h-4" />
                    <span className="font-label text-[10.5px] uppercase tracking-[1px] font-bold">
                      Message from the Chairman
                    </span>
                  </div>
                  <h2 className="font-display text-2xl sm:text-[32px] font-black uppercase leading-tight">
                    {CHAIRMAN_MESSAGE.name}
                  </h2>
                  <p className="font-body text-sm text-white/80">
                    {CHAIRMAN_MESSAGE.role}
                    <br />
                    {CHAIRMAN_MESSAGE.office}
                  </p>
                </div>

                <div className="lg:col-span-8 bg-white/10 border border-white/15 rounded-[20px] p-5 sm:p-6 flex flex-col gap-3">
                  <Quote className="w-5 h-5 text-[#86EFAC]" aria-hidden="true" />
                  {!chairmanExpanded ? (
                    <p className="font-body text-[15px] text-white/95 leading-relaxed">
                      &ldquo;{CHAIRMAN_MESSAGE.excerpt}&rdquo;
                    </p>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {CHAIRMAN_MESSAGE.paragraphs.map((p, idx) => (
                        <p key={idx} className="font-body text-sm text-white/90 leading-relaxed">
                          {p}
                        </p>
                      ))}
                    </div>
                  )}
                  <button
                    type="button"
                    aria-expanded={chairmanExpanded}
                    onClick={() => setChairmanExpanded((v) => !v)}
                    className="self-start mt-1 inline-flex items-center gap-1.5 font-label text-xs font-semibold text-[#86EFAC] hover:text-white cursor-pointer"
                  >
                    <span>{chairmanExpanded ? 'Show Less' : 'Read Full Message'}</span>
                    {chairmanExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Former & Current Principals Archive */}
            <div className="flex flex-col gap-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <span className="font-label text-label-sm uppercase tracking-widest text-accent font-semibold">
                    1980 – Present
                  </span>
                  <h2 className="font-display text-2xl sm:text-[34px] font-black uppercase text-on-surface leading-tight mt-0.5">
                    Former &amp; Current Principals
                  </h2>
                </div>
                <span className="font-body text-xs text-on-surface-variant tabular-nums">
                  {FORMER_PRINCIPALS.length} recorded tenures
                </span>
              </div>

              <div className="overflow-x-auto bg-surface-container border border-outline rounded-[22px]">
                <table className="w-full min-w-[640px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline bg-surface text-[11px] font-label uppercase tracking-wider text-on-surface-variant">
                      <th className="py-3.5 px-4 font-bold">#</th>
                      <th className="py-3.5 px-4 font-bold">Principal Name</th>
                      <th className="py-3.5 px-4 font-bold">From</th>
                      <th className="py-3.5 px-4 font-bold">To</th>
                      <th className="py-3.5 px-4 font-bold">Time in Office</th>
                    </tr>
                  </thead>
                  <tbody>
                    {FORMER_PRINCIPALS.map((entry) => (
                      <tr
                        key={`${entry.sr}-${entry.from}`}
                        className={`border-b border-outline/60 last:border-b-0 transition-colors ${
                          entry.current
                            ? 'bg-accent/[0.08] font-medium'
                            : 'hover:bg-surface/80'
                        }`}
                      >
                        <td className="py-3 px-4 font-label text-xs text-on-surface-variant tabular-nums">
                          {entry.sr}
                        </td>
                        <td className="py-3 px-4 font-display text-sm font-bold text-on-surface">
                          {entry.name}
                          {entry.current && (
                            <span className="ml-2 inline-block px-2 py-0.5 rounded-full bg-accent text-white font-label text-[10px] uppercase tracking-wide">
                              Current
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 font-body text-xs text-on-surface-variant tabular-nums">
                          {entry.from}
                        </td>
                        <td className="py-3 px-4 font-body text-xs text-on-surface-variant tabular-nums">
                          {entry.to}
                        </td>
                        <td className="py-3 px-4 font-body text-xs text-primary font-medium">
                          {entry.duration}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: HIGH ACHIEVERS & BOARD POSITION HOLDERS */}
        {activeTab === 'achievers' && (
          <div className="xcub-spotlight-in flex flex-col gap-9">
            {/* Top BISE Position Holders Highlight */}
            <div className="flex flex-col gap-4">
              <div>
                <span className="font-label text-label-sm uppercase tracking-widest text-accent font-semibold">
                  Top Board Distinctions
                </span>
                <h2 className="font-display text-2xl sm:text-[34px] font-black uppercase text-on-surface leading-tight mt-0.5">
                  BISE Mirpurkhas Position Holders
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {BOARD_POSITION_HOLDERS.map((holder, idx) => (
                  <ScrollReveal key={holder.name} delayMs={idx * 70} variant="up">
                    <article
                      className={`h-full rounded-[22px] p-6 border flex flex-col gap-2.5 ${
                        idx === 0
                          ? 'bg-primary text-white border-primary shadow-[0_18px_40px_-18px_rgba(15,41,74,0.45)]'
                          : 'bg-surface-container border-outline'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`font-label text-[10.5px] uppercase tracking-wider font-bold ${
                            idx === 0 ? 'text-[#86EFAC]' : 'text-accent'
                          }`}
                        >
                          {holder.position}
                        </span>
                        <Trophy
                          className={`w-4 h-4 ${idx === 0 ? 'text-[#86EFAC]' : 'text-primary/60'}`}
                        />
                      </div>
                      <h3
                        className={`font-display text-2xl font-black uppercase ${
                          idx === 0 ? 'text-white' : 'text-on-surface'
                        }`}
                      >
                        {holder.name}
                      </h3>
                      <p
                        className={`font-body text-xs ${
                          idx === 0 ? 'text-white/80' : 'text-on-surface-variant'
                        }`}
                      >
                        S/O {holder.fatherName} · {holder.year} · Grade {holder.grade}
                      </p>
                    </article>
                  </ScrollReveal>
                ))}
              </div>
            </div>

            {/* Filterable Board Results Archive */}
            <div className="flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="inline-flex items-center gap-1 p-1 bg-surface-container border border-outline rounded-xl w-fit">
                  <button
                    type="button"
                    onClick={() => setAchieverBoard('akueb')}
                    className={`px-3.5 py-1.5 rounded-lg font-label text-xs font-semibold cursor-pointer transition-colors ${
                      achieverBoard === 'akueb'
                        ? 'bg-primary text-white'
                        : 'text-on-surface-variant hover:text-primary'
                    }`}
                  >
                    AKU-EB 2026
                  </button>
                  <button
                    type="button"
                    onClick={() => setAchieverBoard('bise')}
                    className={`px-3.5 py-1.5 rounded-lg font-label text-xs font-semibold cursor-pointer transition-colors ${
                      achieverBoard === 'bise'
                        ? 'bg-primary text-white'
                        : 'text-on-surface-variant hover:text-primary'
                    }`}
                  >
                    BISE (1984–2026)
                  </button>
                </div>

                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={achieverQuery}
                    onChange={(e) => setAchieverQuery(e.target.value)}
                    placeholder="Search student, year, or grade..."
                    aria-label="Search high achievers"
                    className="w-full pl-9 pr-8 py-2 rounded-xl border border-outline bg-surface-container text-xs font-body text-on-surface focus:outline-none focus:border-primary"
                  />
                  {achieverQuery && (
                    <button
                      type="button"
                      onClick={() => setAchieverQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto bg-surface-container border border-outline rounded-[22px]">
                <table className="w-full min-w-[600px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline bg-surface text-[11px] font-label uppercase tracking-wider text-on-surface-variant">
                      <th className="py-3 px-4 font-bold">Year</th>
                      <th className="py-3 px-4 font-bold">Student Name</th>
                      <th className="py-3 px-4 font-bold">Father&apos;s Name</th>
                      <th className="py-3 px-4 font-bold">Level</th>
                      <th className="py-3 px-4 font-bold">Grade / Distinction</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAchievers.map((r, idx) => (
                      <tr
                        key={`${r.board}-${r.year}-${r.name}-${idx}`}
                        className="border-b border-outline/60 last:border-b-0 hover:bg-surface/80"
                      >
                        <td className="py-2.5 px-4 font-label text-xs text-primary font-semibold tabular-nums">
                          {r.year}
                        </td>
                        <td className="py-2.5 px-4 font-display text-sm font-bold text-on-surface">
                          {r.name}
                        </td>
                        <td className="py-2.5 px-4 font-body text-xs text-on-surface-variant">
                          {r.fatherName}
                        </td>
                        <td className="py-2.5 px-4 font-label text-xs text-on-surface-variant">
                          {r.level}
                        </td>
                        <td className="py-2.5 px-4 font-label text-xs font-bold text-accent">
                          {r.position ? `${r.grade} · ${r.position}` : r.grade}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: DONORS & BENEFACTORS */}
        {activeTab === 'donors' && (
          <div className="xcub-spotlight-in flex flex-col gap-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-surface-container border border-outline rounded-[20px] p-5">
                <span className="font-display text-2xl sm:text-3xl font-black text-primary block tabular-nums">
                  41-32
                </span>
                <span className="font-body text-xs text-on-surface-variant mt-1 block">
                  Campus Land Acres
                </span>
              </div>
              <div className="bg-surface-container border border-outline rounded-[20px] p-5">
                <span className="font-display text-2xl sm:text-3xl font-black text-primary block tabular-nums">
                  297-06
                </span>
                <span className="font-body text-xs text-on-surface-variant mt-1 block">
                  Agricultural Land Acres
                </span>
              </div>
              <div className="bg-surface-container border border-outline rounded-[20px] p-5">
                <span className="font-display text-2xl sm:text-3xl font-black text-[#0E7C47] block tabular-nums">
                  Rs. <AnimatedStat target={10} durationMs={900} />M
                </span>
                <span className="font-body text-xs text-on-surface-variant mt-1 block">
                  SEF &amp; STEAM Grants (2024)
                </span>
              </div>
              <div className="bg-surface-container border border-outline rounded-[20px] p-5">
                <span className="font-display text-2xl sm:text-3xl font-black text-[#0E7C47] block tabular-nums">
                  Rs. 4.8M
                </span>
                <span className="font-body text-xs text-on-surface-variant mt-1 block">
                  Merit-Grant Scholarship
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-surface-container border border-outline rounded-xl w-fit">
              {[
                { key: 'school-land' as DonorSubTab, label: 'School Land' },
                { key: 'agri-land' as DonorSubTab, label: 'Agricultural Land' },
                { key: 'cash' as DonorSubTab, label: 'Cash Donors' },
                { key: 'special' as DonorSubTab, label: 'Special & Carnival Grants' },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setDonorTab(t.key)}
                  className={`px-3.5 py-1.5 rounded-lg font-label text-xs font-semibold cursor-pointer transition-colors ${
                    donorTab === t.key
                      ? 'bg-primary text-white'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto bg-surface-container border border-outline rounded-[22px]">
              {(donorTab === 'school-land' || donorTab === 'agri-land') && (
                <table className="w-full min-w-[540px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline bg-surface text-[11px] font-label uppercase tracking-wider text-on-surface-variant">
                      <th className="py-3 px-4 font-bold">Donor Name</th>
                      <th className="py-3 px-4 font-bold">Land Area</th>
                      <th className="py-3 px-4 font-bold">Location</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(donorTab === 'school-land' ? SCHOOL_LAND_DONORS : AGRI_LAND_DONORS).map(
                      (d) => (
                        <tr key={d.name} className="border-b border-outline/60 last:border-b-0">
                          <td className="py-3 px-4 font-display text-sm font-bold text-on-surface">
                            {d.name}
                          </td>
                          <td className="py-3 px-4 font-label text-xs font-bold text-accent tabular-nums">
                            {d.area}
                          </td>
                          <td className="py-3 px-4 font-body text-xs text-on-surface-variant">
                            {d.location}
                          </td>
                        </tr>
                      )
                    )}
                    <tr className="bg-primary text-white font-bold">
                      <td className="py-3 px-4 font-label text-xs uppercase tracking-wider">
                        Total Land
                      </td>
                      <td className="py-3 px-4 font-display text-sm tabular-nums">
                        {donorTab === 'school-land' ? '41-32 Acres' : '297-06 Acres'}
                      </td>
                      <td className="py-3 px-4 text-xs text-white/75">
                        {donorTab === 'school-land' ? 'Mirpurkhas' : 'Sindh Endowment'}
                      </td>
                    </tr>
                  </tbody>
                </table>
              )}

              {(donorTab === 'cash' || donorTab === 'special') && (
                <table className="w-full min-w-[540px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline bg-surface text-[11px] font-label uppercase tracking-wider text-on-surface-variant">
                      <th className="py-3 px-4 font-bold">Donor / Organization</th>
                      <th className="py-3 px-4 font-bold">Contribution</th>
                      <th className="py-3 px-4 font-bold">Note / Event</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(donorTab === 'cash' ? CASH_DONORS : SPECIAL_DONORS).map((d, idx) => (
                      <tr
                        key={`${d.name}-${idx}`}
                        className="border-b border-outline/60 last:border-b-0"
                      >
                        <td className="py-2.5 px-4 font-display text-sm font-bold text-on-surface">
                          {d.name}
                        </td>
                        <td className="py-2.5 px-4 font-label text-xs font-bold text-accent tabular-nums">
                          {d.amount}
                        </td>
                        <td className="py-2.5 px-4 font-body text-xs text-on-surface-variant">
                          {d.note || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: SCHOOL MANAGEMENT TEAM & ADMINISTRATIVE STAFF */}
        {activeTab === 'staff' && (
          <div className="xcub-spotlight-in flex flex-col gap-10">
            {/* SMT Hierarchy */}
            <div className="flex flex-col gap-5">
              <div>
                <span className="font-label text-label-sm uppercase tracking-widest text-accent font-semibold">
                  Institutional Structure
                </span>
                <h2 className="font-display text-2xl sm:text-[34px] font-black uppercase text-on-surface leading-tight mt-0.5">
                  School Management Team (SMT)
                </h2>
              </div>

              {/* Tier 1: Executive Head */}
              <div className="grid grid-cols-1 max-w-xl">
                {executiveTeam.map((m) => (
                  <div
                    key={m.name}
                    className="bg-primary text-white rounded-[22px] p-5 sm:p-6 flex items-center gap-4 shadow-[0_16px_38px_-16px_rgba(15,41,74,0.42)]"
                  >
                    <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#86EFAC]/70 shrink-0">
                      <ResilientImage
                        src={PSM_CAMPUS_PHOTOS.principal}
                        alt={m.name}
                        className="w-full h-full object-cover object-[center_18%]"
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="font-label text-[10.5px] uppercase tracking-wider text-[#86EFAC] font-bold">
                        {m.unit}
                      </span>
                      <h3 className="font-display text-xl font-black uppercase leading-snug">
                        {m.name}
                      </h3>
                      <p className="font-body text-xs text-white/80 mt-0.5">{m.responsibility}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Tier 2: HODs & In-Charges */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {hodTeam.map((m) => (
                  <article
                    key={m.name}
                    className="bg-surface-container border border-outline rounded-[18px] p-4 flex flex-col gap-1.5"
                  >
                    <span className="font-label text-[10px] uppercase tracking-wider text-[#1D4ED8] font-bold">
                      {m.unit}
                    </span>
                    <h3 className="font-display text-[15px] font-extrabold text-on-surface leading-snug">
                      {m.name}
                    </h3>
                    <p className="font-body text-xs text-on-surface-variant leading-relaxed">
                      {m.responsibility}
                    </p>
                  </article>
                ))}
              </div>

              {/* Tier 3: Administration & Junior Campus */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {sectionTeam.map((m) => (
                  <article
                    key={m.name}
                    className="bg-surface border border-outline rounded-[18px] p-4 flex flex-col gap-1.5"
                  >
                    <span className="font-label text-[10px] uppercase tracking-wider text-accent font-bold">
                      {m.designation} · {m.unit}
                    </span>
                    <h3 className="font-display text-[15px] font-extrabold text-on-surface leading-snug">
                      {m.name}
                    </h3>
                    <p className="font-body text-xs text-on-surface-variant leading-relaxed">
                      {m.responsibility}
                    </p>
                  </article>
                ))}
              </div>
            </div>

            {/* Non-Teaching & Administrative Staff Directory */}
            <div className="flex flex-col gap-5">
              <div>
                <span className="font-label text-label-sm uppercase tracking-widest text-accent font-semibold">
                  Campus Operations
                </span>
                <h2 className="font-display text-2xl sm:text-[32px] font-black uppercase text-on-surface leading-tight mt-0.5">
                  Administrative &amp; Support Staff
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {ADMIN_STAFF_GROUPS.map((grp, idx) => {
                  const isWideFooter = idx === ADMIN_STAFF_GROUPS.length - 1 && ADMIN_STAFF_GROUPS.length % 3 === 1;
                  return (
                    <div
                      key={grp.group}
                      className={`bg-surface-container border border-outline rounded-[20px] p-5 flex flex-col gap-3 ${
                        isWideFooter ? 'md:col-span-2 lg:col-span-3' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between border-b border-outline/80 pb-2.5">
                        <h3 className="font-display text-base font-extrabold uppercase text-primary">
                          {grp.group}
                        </h3>
                        <Building2 className="w-4 h-4 text-accent shrink-0" />
                      </div>
                      <ul
                        className={
                          isWideFooter
                            ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-2'
                            : 'flex flex-col gap-2'
                        }
                      >
                        {grp.members.map((person) => (
                          <li
                            key={`${grp.group}-${person.name}`}
                            className="flex items-baseline justify-between gap-2 text-xs font-body"
                          >
                            <span className="font-semibold text-on-surface">{person.name}</span>
                            <span className="text-on-surface-variant text-right shrink-0">
                              {person.role}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: SMART CLASSROOMS & PARKARIAN CARNIVAL */}
        {activeTab === 'highlights' && (
          <div className="xcub-spotlight-in grid grid-cols-1 lg:grid-cols-2 gap-6">
            <article className="bg-surface-container border border-outline rounded-[24px] overflow-hidden flex flex-col">
              <button
                type="button"
                onClick={() =>
                  onOpenLightbox(
                    PSM_CAMPUS_PHOTOS.roboticsLab,
                    'PSM Smart Classrooms & Digital Learning Environment'
                  )
                }
                className="psm-img-zoom h-60 w-full overflow-hidden bg-surface-variant cursor-zoom-in block"
              >
                <ResilientImage
                  src={PSM_CAMPUS_PHOTOS.roboticsLab}
                  alt="PSM Smart Classrooms and Digital Labs"
                  className="w-full h-full object-cover"
                />
              </button>
              <div className="p-6 flex flex-col gap-3 flex-1">
                <span className="inline-flex items-center gap-1.5 font-label text-[10.5px] uppercase tracking-widest text-[#1D4ED8] font-bold">
                  <MonitorPlay className="w-3.5 h-3.5" />
                  <span>Digital Transformation</span>
                </span>
                <h2 className="font-display text-2xl font-black uppercase text-on-surface">
                  Smart Classrooms
                </h2>
                <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                  Modernized classrooms across PSM incorporate LCD projectors, digital concept
                  visualization, internet-enabled learning resources, and interactive teaching aids
                  aligned with both BISE Mirpurkhas and AKU-EB standards.
                </p>
                <div className="mt-auto pt-3 border-t border-outline/80 grid grid-cols-2 gap-3 text-xs font-body">
                  <div>
                    <span className="font-semibold text-primary block">Multimedia Visuals</span>
                    <span className="text-on-surface-variant">LCD &amp; smart science demos</span>
                  </div>
                  <div>
                    <span className="font-semibold text-primary block">Blended Learning</span>
                    <span className="text-on-surface-variant">Labs, ICT &amp; Xcubator prep</span>
                  </div>
                </div>
              </div>
            </article>

            <article className="bg-surface-container border border-outline rounded-[24px] overflow-hidden flex flex-col">
              <button
                type="button"
                onClick={() =>
                  onOpenLightbox(
                    PSM_CAMPUS_PHOTOS.annualEvents,
                    'Parkarian Carnival & STREAM Exhibition Showcase'
                  )
                }
                className="psm-img-zoom h-60 w-full overflow-hidden bg-surface-variant cursor-zoom-in block"
              >
                <ResilientImage
                  src={PSM_CAMPUS_PHOTOS.annualEvents}
                  alt="Parkarian Carnival & Annual Exhibitions"
                  className="w-full h-full object-cover object-[center_35%]"
                />
              </button>
              <div className="p-6 flex flex-col gap-3 flex-1">
                <span className="inline-flex items-center gap-1.5 font-label text-[10.5px] uppercase tracking-widest text-accent font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Alumni &amp; Student Festival</span>
                </span>
                <h2 className="font-display text-2xl font-black uppercase text-on-surface">
                  Parkarian Carnival
                </h2>
                <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                  Celebrated through the 1st Parkarians Carnival (2023) and 2nd Parkarians Carnival
                  (2024), this flagship campus gathering brings together students, alumni batches,
                  families, and regional leaders to fund computing labs, scholarships, and student
                  initiatives.
                </p>
                <div className="mt-auto pt-3 border-t border-outline/80 grid grid-cols-2 gap-3 text-xs font-body">
                  <div>
                    <span className="font-semibold text-primary block">2023 &amp; 2024 Editions</span>
                    <span className="text-on-surface-variant">Alumni &amp; family showcase</span>
                  </div>
                  <div>
                    <span className="font-semibold text-primary block">Direct Impact</span>
                    <span className="text-on-surface-variant">8 MUET PCs &amp; cash grants</span>
                  </div>
                </div>
              </div>
            </article>
          </div>
        )}

        {/* Always-Visible Campus Location & Directions */}
        <CampusDirectionsCard />
      </section>
    </div>
  );
}
