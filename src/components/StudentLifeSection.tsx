import { FormEvent, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Images,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  DEFAULT_SL_CMS,
  PSM_IMAGES,
  SL_CATEGORIES,
  SL_CMS_MODULE_LABELS,
  SL_GALLERY_ITEMS,
  SlCmsData,
  SlCmsModuleKey,
  SlCmsRecord,
  loadFromStorage,
  saveToStorage,
} from '../data/psmData';
import { ResilientImage } from './ResilientImage';
import { AnimatedStat, ScrollReveal } from './ScrollReveal';
import {
  EVENT_CATEGORY_FILTERS,
  EventCategoryFilter,
  PILLAR_GROUP_TABS,
  PillarGroup,
  countPillarsByGroup,
  filterPillars,
  formatEventDate,
  getMonthEventSummary,
  getPillarLabel,
  matchesEventCategory,
  parseIsoDate,
  sortEventsChronologically,
} from '../utils/studentLifeHelpers';

interface StudentLifeSectionProps {
  onOpenGalleryLightbox: (items: { src: string; caption: string }[], index: number) => void;
  liveEvents?: SlCmsRecord[] | null;
}

const SL_STORAGE_KEY = 'psm_student_life_cms_v2';

const EXTRA_TABS = [
  { id: 'events-calendar', title: 'Events Calendar' },
  { id: 'media-gallery', title: 'Media Gallery' },
];

const GALLERY_FILTERS = [
  'All',
  'Sports',
  'School Events',
  'Educational Activities',
  'Competitions',
  'Student Projects',
  'Hostel Life',
  'Educational Tours',
  'Cultural Activities',
];

const SPORT_FILTERS = ['All', 'Team Sports', 'Racket & Indoor', 'Track & Mind'];

const PILLAR_HEIGHT_MAP: Record<string, string> = {
  'sports-athletics': 'h-60 sm:h-72',
  'clubs-societies': 'h-60 sm:h-72',
  'student-council': 'h-56 sm:h-64',
  'hostel-life': 'h-56 sm:h-64',
  'library-reading': 'h-56 sm:h-64',
  'educational-tours': 'h-52 sm:h-60',
  'competitions-olympiads': 'h-52 sm:h-60',
  'events-celebrations': 'h-52 sm:h-60',
  'health-wellbeing': 'h-52 sm:h-60',
  'school-houses': 'h-56 sm:h-68',
};

const PILLAR_POSITION_MAP: Record<string, string> = {
  'sports-athletics': 'object-[center_22%]',
  'clubs-societies': 'object-[center_35%]',
  'student-council': 'object-[center_30%]',
  'hostel-life': 'object-[center_22%]',
  'library-reading': 'object-[center_28%]',
  'educational-tours': 'object-[center_28%]',
  'competitions-olympiads': 'object-[center_30%]',
  'events-celebrations': 'object-[center_22%]',
  'health-wellbeing': 'object-[center_38%]',
  'school-houses': 'object-[center_18%]',
};

export function StudentLifeSection({
  onOpenGalleryLightbox,
  liveEvents,
}: StudentLifeSectionProps) {
  const [cms, setCms] = useState<SlCmsData>(() =>
    loadFromStorage(SL_STORAGE_KEY, DEFAULT_SL_CMS)
  );
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [pillarFilter, setPillarFilter] = useState<PillarGroup>('all');
  const [sportFilter, setSportFilter] = useState('All');
  const [galleryFilter, setGalleryFilter] = useState('All');
  const [calMonth, setCalMonth] = useState(() => new Date(2026, 2, 1));
  const [eventFilter, setEventFilter] = useState<EventCategoryFilter>('All');
  const [selectedEventDate, setSelectedEventDate] = useState<string | null>(null);

  // Admin modal state
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminModule, setAdminModule] = useState<SlCmsModuleKey>('sports');
  const [recIndex, setRecIndex] = useState(-1);
  const [recTitle, setRecTitle] = useState('');
  const [recMeta, setRecMeta] = useState('');
  const [recDesc, setRecDesc] = useState('');
  const [recDate, setRecDate] = useState('');
  const [recPublished, setRecPublished] = useState(true);

  const pillarCounts = useMemo(() => countPillarsByGroup(SL_CATEGORIES), []);
  const visiblePillars = useMemo(
    () => filterPillars(SL_CATEGORIES, pillarFilter),
    [pillarFilter]
  );

  const openDetail = (modId: string) => {
    setActiveModule(modId);
    document.getElementById('student-life-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const clearAdminForm = () => {
    setRecIndex(-1);
    setRecTitle('');
    setRecMeta('');
    setRecDesc('');
    setRecDate('');
    setRecPublished(true);
  };

  const handleSaveRecord = (e: FormEvent) => {
    e.preventDefault();
    if (!recTitle.trim() || !recDesc.trim()) return;
    const record: SlCmsRecord = {
      title: recTitle.trim(),
      meta: recMeta.trim(),
      desc: recDesc.trim(),
      date: recDate.trim(),
      status: recPublished ? 'published' : 'draft',
    };
    const nextList = [...(cms[adminModule] || [])];
    if (recIndex >= 0 && nextList[recIndex]) {
      nextList[recIndex] = record;
    } else {
      nextList.push(record);
    }
    const nextCms = { ...cms, [adminModule]: nextList };
    setCms(nextCms);
    saveToStorage(SL_STORAGE_KEY, nextCms);
    clearAdminForm();
  };

  const handleToggleStatus = (idx: number) => {
    const nextList = (cms[adminModule] || []).map((rec, i) =>
      i === idx
        ? { ...rec, status: (rec.status === 'published' ? 'draft' : 'published') as 'published' | 'draft' }
        : rec
    );
    const nextCms = { ...cms, [adminModule]: nextList };
    setCms(nextCms);
    saveToStorage(SL_STORAGE_KEY, nextCms);
  };

  const handleDeleteRecord = (idx: number) => {
    const nextList = (cms[adminModule] || []).filter((_, i) => i !== idx);
    const nextCms = { ...cms, [adminModule]: nextList };
    setCms(nextCms);
    saveToStorage(SL_STORAGE_KEY, nextCms);
    if (recIndex === idx) clearAdminForm();
  };

  const handleResetCms = () => {
    setCms(DEFAULT_SL_CMS);
    saveToStorage(SL_STORAGE_KEY, DEFAULT_SL_CMS);
    clearAdminForm();
  };

  const renderDetailContent = () => {
    if (activeModule === 'sports-athletics') {
      const sports = (cms.sports || []).filter(
        (s) => s.status === 'published' && (sportFilter === 'All' || s.meta === sportFilter)
      );
      return (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
                Sports &amp; Athletics
              </span>
              <h3 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface mt-0.5">
                Athletic Programs &amp; Teams
              </h3>
            </div>
            <div className="inline-flex flex-wrap gap-1.5 p-1 bg-surface-container border border-outline rounded-xl">
              {SPORT_FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setSportFilter(f)}
                  className={`px-3.5 py-1.5 rounded-lg font-label text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                    sportFilter === f
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {sports.map((s, idx) => (
              <div
                key={`${s.title}-${idx}`}
                className="sl-detail-card sl-pillar-enter bg-surface-container border border-outline rounded-[20px] p-5 flex flex-col justify-between gap-3"
                style={{ animationDelay: `${Math.min(idx * 40, 280)}ms` }}
              >
                <div>
                  <span className="font-label text-xs text-[#1D4ED8] font-medium">
                    {s.meta || 'Sport'} · {s.date || 'Active'}
                  </span>
                  <h4 className="font-display text-[20px] font-extrabold uppercase text-on-surface mt-1">
                    {s.title}
                  </h4>
                  <p className="font-body text-body-md text-on-surface-variant mt-1.5 leading-relaxed">
                    {s.desc}
                  </p>
                </div>
                <div className="border-t border-outline pt-3 text-xs text-on-surface-variant">
                  Roster &amp; fixtures published by Sports Department
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (activeModule === 'clubs-societies') {
      const clubs = (cms.clubs || []).filter((c) => c.status === 'published');
      return (
        <div className="flex flex-col gap-6">
          <div>
            <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
              Student Societies
            </span>
            <h3 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface mt-0.5">
              Clubs &amp; Societies
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {clubs.map((c, idx) => (
              <div
                key={`${c.title}-${idx}`}
                className="sl-detail-card sl-pillar-enter bg-surface-container border border-outline rounded-[20px] p-5 flex flex-col gap-2"
                style={{ animationDelay: `${Math.min(idx * 45, 280)}ms` }}
              >
                <span className="font-label text-xs text-[#1D4ED8] font-medium">
                  {c.meta || 'Club'}
                </span>
                <h4 className="font-display text-[20px] font-extrabold uppercase text-on-surface">
                  {c.title}
                </h4>
                <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
                  {c.desc}
                </p>
                <p className="font-body text-xs text-on-surface-variant pt-2.5 border-t border-outline mt-auto">
                  Faculty coordinator &amp; student leads announced each session
                </p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (activeModule === 'student-council') {
      const council = (cms.council || []).filter((c) => c.status === 'published');
      return (
        <div className="flex flex-col gap-6">
          <div>
            <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
              Student Leadership
            </span>
            <h3 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface mt-0.5">
              Student Council
            </h3>
            <p className="font-body text-body-md text-on-surface-variant mt-1.5 max-w-2xl">
              Guided by Head Boy, Head Girl, Student Representatives, and Class Representatives
              leading campus discipline and student initiatives.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {['Head Boy', 'Head Girl', 'Student Representatives', 'Class Representatives'].map(
              (role, idx) => (
                <div
                  key={role}
                  className="sl-detail-card sl-pillar-enter bg-surface-container border border-outline rounded-[18px] p-4"
                  style={{ animationDelay: `${idx * 55}ms` }}
                >
                  <span className="font-label text-xs text-[#1D4ED8] font-medium tabular-nums">
                    0{idx + 1} · Council Role
                  </span>
                  <h4 className="font-display text-[17px] font-extrabold uppercase text-on-surface mt-1">
                    {role}
                  </h4>
                </div>
              )
            )}
          </div>
          {council.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {council.map((m, idx) => (
                <div
                  key={`${m.title}-${idx}`}
                  className="sl-detail-card sl-pillar-enter bg-surface-container border border-outline rounded-[20px] p-5"
                  style={{ animationDelay: `${idx * 45}ms` }}
                >
                  <span className="font-label text-xs text-[#1D4ED8] font-medium">
                    {m.meta}
                  </span>
                  <h4 className="font-display text-[20px] font-extrabold uppercase text-on-surface mt-1">
                    {m.title}
                  </h4>
                  <p className="font-body text-body-md text-on-surface-variant mt-1">{m.desc}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (activeModule === 'hostel-life') {
      const hostels = (cms.hostels || []).filter((h) => h.status === 'published');
      return (
        <div className="flex flex-col gap-6">
          <div>
            <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
              Residential Campus
            </span>
            <h3 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface mt-0.5">
              A Home Away From Home
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {hostels.map((h, idx) => (
              <div
                key={`${h.title}-${idx}`}
                className="sl-detail-card sl-pillar-enter bg-surface-container border border-outline rounded-[20px] p-5 flex flex-col gap-2"
                style={{ animationDelay: `${idx * 55}ms` }}
              >
                <span className="font-label text-xs text-[#1D4ED8] font-medium">
                  {h.meta || 'Hostel'}
                </span>
                <h4 className="font-display text-[22px] font-extrabold uppercase text-on-surface">
                  {h.title}
                </h4>
                <p className="font-body text-body-md text-on-surface-variant">{h.desc}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="sl-hub-tile bg-primary text-white rounded-[20px] p-5 border border-white/10">
              <h4 className="font-display text-[17px] font-extrabold uppercase">
                Residential Facilities
              </h4>
              <p className="font-body text-[13px] text-white/85 mt-1.5 leading-relaxed">
                Supervised study routines, residential wardens, and structured daily schedules.
              </p>
            </div>
            <div className="sl-hub-tile bg-primary text-white rounded-[20px] p-5 border border-white/10">
              <h4 className="font-display text-[17px] font-extrabold uppercase">
                Mess &amp; Dining
              </h4>
              <p className="font-body text-[13px] text-white/85 mt-1.5 leading-relaxed">
                Scheduled hostel dining services supporting student nutrition and campus life.
              </p>
            </div>
            <div className="sl-hub-tile bg-primary text-white rounded-[20px] p-5 border border-white/10">
              <h4 className="font-display text-[17px] font-extrabold uppercase">
                CCTV Monitoring
              </h4>
              <p className="font-body text-[13px] text-white/85 mt-1.5 leading-relaxed">
                Campus residential zones are monitored for student safety and oversight.
              </p>
            </div>
          </div>
        </div>
      );
    }

    if (activeModule === 'library-reading') {
      const lib = (cms.library || []).filter((l) => l.status === 'published');
      return (
        <div className="flex flex-col gap-6">
          <div>
            <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
              Academic Reading Space
            </span>
            <h3 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface mt-0.5">
              Library &amp; Reading
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            <div className="flex flex-col gap-3">
              {lib.map((l, idx) => (
                <div
                  key={`${l.title}-${idx}`}
                  className="sl-detail-card sl-pillar-enter bg-surface-container border border-outline rounded-[20px] p-5"
                  style={{ animationDelay: `${idx * 55}ms` }}
                >
                  <h4 className="font-display text-[20px] font-extrabold uppercase text-on-surface">
                    {l.title}
                  </h4>
                  <p className="font-body text-body-md text-on-surface-variant mt-1">{l.desc}</p>
                </div>
              ))}
              <div className="sl-detail-card bg-surface-container border border-outline rounded-[20px] p-5">
                <h4 className="font-display text-[16px] font-extrabold uppercase text-on-surface">
                  Reading Environment &amp; Collections
                </h4>
                <p className="font-body text-body-md text-on-surface-variant mt-1">
                  Updated catalog counts and reading announcements are managed by the Library Head.
                </p>
              </div>
            </div>
            <div className="h-64 md:h-auto min-h-[260px] rounded-[20px] overflow-hidden border border-outline psm-img-zoom">
              <ResilientImage
                src={PSM_IMAGES.incubation}
                alt="PSM Reading and Study Environment"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      );
    }

    if (activeModule === 'educational-tours') {
      const tours = (cms.tours || []).filter((t) => t.status === 'published');
      return (
        <div className="flex flex-col gap-6">
          <div>
            <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
              Chronological Archive
            </span>
            <h3 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface mt-0.5">
              Educational Tours
            </h3>
          </div>
          {tours.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {tours.map((t, idx) => (
                <div
                  key={`${t.title}-${idx}`}
                  className="sl-detail-card sl-pillar-enter bg-surface-container border border-outline rounded-[20px] p-5"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <span className="font-label text-xs text-[#1D4ED8] font-medium tabular-nums">
                    {t.date}
                  </span>
                  <h4 className="font-display text-[20px] font-extrabold uppercase text-on-surface mt-1">
                    {t.title}
                  </h4>
                  <p className="font-body text-body-md text-on-surface-variant mt-1">{t.desc}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-surface-container border border-outline rounded-[20px] p-6 text-center">
              <p className="font-body text-body-md text-on-surface-variant">
                Upcoming educational tour schedules will be announced here by PSM Administration.
              </p>
            </div>
          )}
        </div>
      );
    }

    if (activeModule === 'competitions-olympiads') {
      const comps = (cms.competitions || []).filter((c) => c.status === 'published');
      return (
        <div className="flex flex-col gap-6">
          <div>
            <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
              CATSO · ICC · Science · Math · ICT
            </span>
            <h3 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface mt-0.5">
              Competitions &amp; Olympiads
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {comps.map((c, idx) => (
              <div
                key={`${c.title}-${idx}`}
                className="sl-detail-card sl-pillar-enter bg-surface-container border border-outline rounded-[20px] p-5 flex flex-col justify-between gap-3"
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <div>
                  <span className="font-label text-xs text-[#1D4ED8] font-medium">
                    {c.meta} · {c.date || 'Verified'}
                  </span>
                  <h4 className="font-display text-[19px] font-extrabold uppercase text-on-surface mt-1">
                    {c.title}
                  </h4>
                  <p className="font-body text-body-md text-on-surface-variant mt-1.5 leading-relaxed">
                    {c.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (activeModule === 'events-celebrations' || activeModule === 'events-calendar') {
      const eventSource = liveEvents ?? cms.events ?? [];
      const allEvents = sortEventsChronologically(
        eventSource.filter((e) => e.status === 'published')
      );
      const filteredEvents = allEvents.filter((ev) =>
        matchesEventCategory(ev.meta, eventFilter)
      );
      const year = calMonth.getFullYear();
      const month = calMonth.getMonth();
      const monthName = calMonth.toLocaleString('en-US', { month: 'long', year: 'numeric' });
      const firstDay = new Date(year, month, 1).getDay();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const cells: (number | null)[] = [
        ...Array.from({ length: firstDay }, () => null),
        ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
      ];
      const monthSummaries = getMonthEventSummary(filteredEvents, year);

      const listEvents = selectedEventDate
        ? filteredEvents.filter((ev) => ev.date === selectedEventDate)
        : filteredEvents;

      const selectedFormatted = selectedEventDate ? formatEventDate(selectedEventDate) : null;

      return (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
                School Calendar · 2026
              </span>
              <h3 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface mt-0.5">
                Events &amp; Celebrations
              </h3>
            </div>

            <div
              role="tablist"
              aria-label="Filter school events"
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-surface-container border border-outline rounded-xl self-start lg:self-auto"
            >
              {EVENT_CATEGORY_FILTERS.map((cat) => {
                const active = eventFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setEventFilter(cat);
                      setSelectedEventDate(null);
                    }}
                    className={`px-3 py-1.5 rounded-lg font-label text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'text-on-surface-variant hover:text-on-surface hover:bg-surface'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Calendar Panel */}
            <div className="lg:col-span-5 bg-surface-container border border-outline rounded-[22px] p-5 shadow-[0_8px_24px_-18px_rgba(15,41,74,0.2)] flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() => {
                    setCalMonth(new Date(year, month - 1, 1));
                    setSelectedEventDate(null);
                  }}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-outline bg-surface text-on-surface hover:border-primary hover:bg-surface-variant/60 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-display text-[17px] font-extrabold uppercase text-primary tabular-nums">
                  {monthName}
                </span>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() => {
                    setCalMonth(new Date(year, month + 1, 1));
                    setSelectedEventDate(null);
                  }}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-outline bg-surface text-on-surface hover:border-primary hover:bg-surface-variant/60 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Quick Month Jump Buttons */}
              {monthSummaries.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pb-3 border-b border-outline">
                  <span className="font-label text-[11px] text-on-surface-variant mr-1">
                    Active months:
                  </span>
                  {monthSummaries.map((m) => {
                    const isCurrent = m.month === month;
                    return (
                      <button
                        key={m.month}
                        type="button"
                        onClick={() => {
                          setCalMonth(new Date(year, m.month, 1));
                          setSelectedEventDate(null);
                        }}
                        className={`px-2.5 py-1 rounded-md font-label text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                          isCurrent
                            ? 'bg-[#0E7C47] text-white'
                            : 'bg-surface border border-outline text-on-surface hover:border-primary'
                        }`}
                      >
                        {m.label} · {m.count}
                      </button>
                    );
                  })}
                </div>
              )}

              <div>
                <div className="grid grid-cols-7 gap-1 text-center font-label text-[11px] font-medium text-on-surface-variant pb-2">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((w) => (
                    <span key={w}>{w}</span>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1.5">
                  {cells.map((day, idx) => {
                    if (!day) return <div key={`empty-${idx}`} className="h-10" />;
                    const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    const dayEvents = filteredEvents.filter((ev) => ev.date === iso);
                    const hasEvent = dayEvents.length > 0;
                    const isSelected = selectedEventDate === iso;

                    if (hasEvent) {
                      return (
                        <button
                          key={iso}
                          type="button"
                          aria-label={`${formatEventDate(iso).full}: ${dayEvents.map((e) => e.title).join(', ')}`}
                          onClick={() =>
                            setSelectedEventDate((prev) => (prev === iso ? null : iso))
                          }
                          className={`h-10 rounded-[10px] flex flex-col items-center justify-center text-[13px] font-semibold tabular-nums transition-all duration-200 cursor-pointer ${
                            isSelected
                              ? 'bg-[#0E7C47] text-white ring-2 ring-[#0E7C47]/35 ring-offset-1 scale-105'
                              : 'bg-primary text-white hover:bg-[#163B6B] hover:scale-105'
                          }`}
                        >
                          <span>{day}</span>
                        </button>
                      );
                    }

                    return (
                      <div
                        key={iso}
                        className="h-10 rounded-[10px] flex items-center justify-center text-[12.5px] text-on-surface-variant/80 bg-surface tabular-nums"
                      >
                        {day}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-outline text-xs text-on-surface-variant">
                <span>Tap any highlighted date to filter</span>
                <span className="font-medium text-primary tabular-nums">
                  {filteredEvents.length} {filteredEvents.length === 1 ? 'event' : 'events'}
                </span>
              </div>
            </div>

            {/* Event Schedule List */}
            <div className="lg:col-span-7 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 pb-1">
                <p className="font-label text-xs font-medium text-on-surface-variant">
                  {selectedFormatted
                    ? `Showing events on ${selectedFormatted.full}`
                    : `Showing ${listEvents.length} ${eventFilter === 'All' ? 'scheduled' : eventFilter.toLowerCase()} ${listEvents.length === 1 ? 'event' : 'events'} for ${year}`}
                </p>
                {selectedEventDate && (
                  <button
                    type="button"
                    onClick={() => setSelectedEventDate(null)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Show all dates</span>
                  </button>
                )}
              </div>

              {listEvents.length === 0 ? (
                <div className="bg-surface-container border border-outline rounded-[20px] p-8 text-center flex flex-col items-center gap-3">
                  <CalendarDays className="w-7 h-7 text-on-surface-variant/60" />
                  <p className="font-body text-body-md text-on-surface-variant">
                    No matching events found for this filter.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setEventFilter('All');
                      setSelectedEventDate(null);
                    }}
                    className="px-4 py-1.5 rounded-lg bg-primary text-on-primary font-label text-xs font-medium cursor-pointer hover:bg-[#163B6B] transition-colors"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {listEvents.map((ev, idx) => {
                    const fmt = formatEventDate(ev.date);
                    const isHighlighted = selectedEventDate === ev.date;
                    const isAdmission = ev.meta.toLowerCase().includes('admission');
                    return (
                      <div
                        key={`${ev.title}-${ev.date}-${idx}`}
                        className={`sl-detail-card sl-pillar-enter bg-surface-container border rounded-[20px] p-4 flex items-start gap-4 ${
                          isHighlighted
                            ? 'border-[#0E7C47] shadow-[0_14px_28px_-16px_rgba(14,124,71,0.3)]'
                            : 'border-outline'
                        }`}
                        style={{ animationDelay: `${Math.min(idx * 45, 270)}ms` }}
                      >
                        {/* Crisp Editorial Date Tile */}
                        <div
                          className={`w-16 shrink-0 rounded-[14px] py-2.5 px-2 flex flex-col items-center justify-center text-white ${
                            isAdmission ? 'bg-[#0E7C47]' : 'bg-primary'
                          }`}
                        >
                          <span className="font-label text-[10px] uppercase tracking-wider text-white/80 leading-none">
                            {fmt.monthShort}
                          </span>
                          <span className="font-display text-[22px] font-black leading-tight tabular-nums mt-0.5">
                            {fmt.day}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1 flex flex-col gap-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-label text-xs text-on-surface-variant">
                              {ev.meta} · {fmt.weekday}, {fmt.day} {fmt.monthShort} {fmt.year}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                const dt = parseIsoDate(ev.date);
                                if (dt) {
                                  setCalMonth(new Date(dt.getFullYear(), dt.getMonth(), 1));
                                  setSelectedEventDate(ev.date);
                                }
                              }}
                              className="font-label text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer whitespace-nowrap"
                            >
                              {isHighlighted ? 'Highlighted' : 'View on calendar'}
                            </button>
                          </div>
                          <h4 className="font-display text-[17px] sm:text-[18px] font-extrabold uppercase text-on-surface leading-snug">
                            {ev.title}
                          </h4>
                          <p className="font-body text-[13px] text-on-surface-variant leading-relaxed">
                            {ev.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    if (activeModule === 'health-wellbeing') {
      const health = (cms.health || []).filter((h) => h.status === 'published');
      return (
        <div className="flex flex-col gap-6">
          <div>
            <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
              Student Care
            </span>
            <h3 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface mt-0.5">
              Health &amp; Wellbeing
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {health.map((h, idx) => (
              <div
                key={`${h.title}-${idx}`}
                className="sl-detail-card sl-pillar-enter bg-surface-container border border-outline rounded-[20px] p-5"
                style={{ animationDelay: `${idx * 55}ms` }}
              >
                <span className="font-label text-xs text-[#1D4ED8] font-medium">
                  {h.meta}
                </span>
                <h4 className="font-display text-[20px] font-extrabold uppercase text-on-surface mt-1">
                  {h.title}
                </h4>
                <p className="font-body text-body-md text-on-surface-variant mt-1.5 leading-relaxed">
                  {h.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (activeModule === 'school-houses') {
      const houses = (cms.houses || []).filter((h) => h.status === 'published');
      return (
        <div className="flex flex-col gap-6">
          <div>
            <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
              Inter-House System
            </span>
            <h3 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface mt-0.5">
              School Houses &amp; Leaderboard
            </h3>
          </div>
          {houses.length > 0 ? (
            <div className="flex flex-col gap-3">
              {houses.map((h, i) => (
                <div
                  key={`${h.title}-${i}`}
                  className="sl-detail-card sl-pillar-enter bg-surface-container border border-outline rounded-[20px] p-4 flex items-center justify-between gap-4"
                  style={{ animationDelay: `${i * 55}ms` }}
                >
                  <div className="flex items-center gap-3.5">
                    <span className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center font-display text-[14px] tabular-nums shrink-0">
                      #{i + 1}
                    </span>
                    <div>
                      <h4 className="font-display text-[18px] font-extrabold uppercase text-on-surface">
                        {h.title}
                      </h4>
                      <p className="font-body text-xs text-on-surface-variant">{h.desc}</p>
                    </div>
                  </div>
                  <span className="font-display text-[20px] font-extrabold text-[#1D4ED8] tabular-nums whitespace-nowrap">
                    {h.meta || '0 pts'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-surface-container border border-outline rounded-[20px] p-6 text-center">
              <p className="font-body text-body-md text-on-surface-variant">
                Official house standings will appear here after the next inter-house event.
              </p>
            </div>
          )}
        </div>
      );
    }

    if (activeModule === 'achievement-wall') {
      const achs = (cms.achievements || []).filter((a) => a.status === 'published');
      return (
        <div className="flex flex-col gap-6">
          <div>
            <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
              Verified Honors
            </span>
            <h3 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface mt-0.5">
              Student Achievement Wall
            </h3>
          </div>
          {achs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {achs.map((a, idx) => (
                <div
                  key={`${a.title}-${idx}`}
                  className="sl-detail-card sl-pillar-enter bg-surface-container border border-outline rounded-[20px] p-5"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <span className="font-label text-xs text-[#1D4ED8] font-medium tabular-nums">
                    {a.meta} · {a.date}
                  </span>
                  <h4 className="font-display text-[19px] font-extrabold uppercase text-on-surface mt-1">
                    {a.title}
                  </h4>
                  <p className="font-body text-body-md text-on-surface-variant mt-1.5 leading-relaxed">
                    {a.desc}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-surface-container border border-outline rounded-[20px] p-6 text-center">
              <p className="font-body text-body-md text-on-surface-variant">
                Verified student honors and awards are published here each term.
              </p>
            </div>
          )}
        </div>
      );
    }

    // Media Gallery with bright, low-fade photos
    const filtered = SL_GALLERY_ITEMS.filter(
      (g) => galleryFilter === 'All' || g.cat === galleryFilter
    );
    return (
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
            Authentic Campus Photography
          </span>
          <h3 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface">
            Student Life Gallery
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {GALLERY_FILTERS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setGalleryFilter(cat)}
                className={`px-3.5 py-1.5 rounded-lg font-label text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  galleryFilter === cat
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container border border-outline text-on-surface hover:border-primary'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {filtered.map((g, idx) => (
            <button
              key={`${g.caption}-${idx}`}
              type="button"
              onClick={() =>
                onOpenGalleryLightbox(SL_GALLERY_ITEMS, SL_GALLERY_ITEMS.indexOf(g))
              }
              className="sl-pillar-card sl-pillar-enter group relative h-48 sm:h-56 rounded-[20px] overflow-hidden border border-outline bg-surface-variant text-left cursor-zoom-in"
              style={{ animationDelay: `${Math.min(idx * 40, 280)}ms` }}
            >
              <ResilientImage
                src={g.src}
                alt={g.caption}
                className="w-full h-full object-cover"
              />
              <div className="sl-pillar-scrim absolute inset-0" aria-hidden="true" />
              <div className="absolute inset-x-0 bottom-0 z-10 p-3.5">
                <span className="font-label text-[11px] text-white/85 block">
                  {g.cat}
                </span>
                <p className="font-body text-[12.5px] font-medium text-white line-clamp-1">
                  {g.caption}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  };

  const allTabs = [
    ...SL_CATEGORIES.map((c) => ({ id: c.id, title: c.title })),
    ...EXTRA_TABS,
  ];

  const isFiltered = pillarFilter !== 'all';

  return (
    <div id="student-life-section" className="scroll-mt-24 w-full bg-surface">
      {activeModule ? (
        <section aria-label="Student Life Module Details" className="w-full bg-surface min-h-[80vh]">
          <div className="bg-surface-container border-b border-outline">
            <div className="max-w-[1260px] mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setActiveModule(null)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-outline bg-surface font-label text-xs font-medium text-on-surface hover:border-primary hover:bg-surface-variant/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Student Life</span>
                </button>
                <span className="font-label text-xs text-on-surface-variant truncate hidden sm:inline">
                  / {activeModule.replace(/-/g, ' ')}
                </span>
              </div>
            </div>
            <div className="max-w-[1260px] mx-auto px-4 md:px-8 pb-3 flex overflow-x-auto gap-1.5 no-scrollbar">
              {allTabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveModule(t.id)}
                  className={`shrink-0 px-3.5 py-1.5 rounded-lg font-label text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    t.id === activeModule
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'bg-surface border border-outline text-on-surface-variant hover:text-on-surface hover:border-primary'
                  }`}
                >
                  {t.title}
                </button>
              ))}
            </div>
          </div>
          <div
            key={activeModule}
            className="sl-detail-enter max-w-[1260px] mx-auto px-4 md:px-8 py-8 lg:py-10"
          >
            {renderDetailContent()}
          </div>
        </section>
      ) : (
        <section id="sl-main-view" aria-label="PSM Student Life" className="w-full bg-surface">
          {/* 1. Redesigned Student Life Hero */}
          <div className="relative overflow-hidden border-b border-outline bg-surface-container">
            <div
              className="psm-glow-primary pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-[#1D4ED8]/8 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="psm-glow-secondary pointer-events-none absolute -bottom-24 right-0 w-96 h-96 rounded-full bg-[#0E7C47]/8 blur-3xl"
              aria-hidden="true"
            />

            <div className="relative max-w-[1260px] mx-auto px-4 md:px-8 py-8 lg:py-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                <div className="lg:col-span-5 flex flex-col items-start gap-4">
                  <div className="sl-reveal-1 flex items-center gap-2.5">
                    <span className="w-8 h-[2px] bg-[#0E7C47]" aria-hidden="true" />
                    <span className="font-label text-label-sm uppercase tracking-widest text-primary font-semibold">
                      Life at PSM
                    </span>
                  </div>

                  <h2 className="sl-reveal-2 font-display text-[36px] sm:text-[44px] xl:text-[52px] font-black leading-[0.98] tracking-[-1.2px] uppercase text-on-surface text-balance">
                    Life Beyond Classrooms.
                  </h2>

                  <p className="sl-reveal-3 font-body text-body-lg text-on-surface-variant max-w-prose leading-relaxed text-pretty">
                    Sports, leadership, clubs, residential life, and annual events shaping confident
                    students across campus.
                  </p>

                  <div className="sl-reveal-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        document
                          .getElementById('sl-categories')
                          ?.scrollIntoView({ behavior: 'smooth' })
                      }
                      className="psm-cta-shine group inline-flex items-center justify-center sm:justify-start gap-2.5 bg-primary text-on-primary rounded-full pl-6 pr-2 py-2 font-label text-label-lg transition-all duration-300 hover:bg-[#163B6B] hover:shadow-[0_14px_30px_rgba(15,41,74,0.24)] cursor-pointer whitespace-nowrap"
                    >
                      <span>Explore 10 Pillars</span>
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#0E7C47] text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                        <ArrowUpRight className="w-4 h-4" strokeWidth={2.2} />
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openDetail('events-calendar')}
                      className="group inline-flex items-center justify-center sm:justify-start gap-2.5 bg-surface text-on-surface border border-outline rounded-full pl-6 pr-2 py-2 font-label text-label-lg transition-all duration-300 hover:border-primary hover:bg-surface-variant/60 cursor-pointer whitespace-nowrap"
                    >
                      <span>Events Calendar</span>
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary text-on-primary transition-transform duration-300 group-hover:translate-x-0.5">
                        <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
                      </span>
                    </button>
                  </div>

                  {/* Clean Animated Metrics Strip */}
                  <div className="sl-reveal-3 grid grid-cols-4 gap-3 w-full pt-4 mt-1 border-t border-outline">
                    <div>
                      <span className="font-display text-[22px] sm:text-[26px] font-black text-primary leading-none tabular-nums block">
                        <AnimatedStat target={10} durationMs={900} />
                      </span>
                      <span className="font-body text-[11px] sm:text-xs text-on-surface-variant mt-1 block">
                        Pillars
                      </span>
                    </div>
                    <div>
                      <span className="font-display text-[22px] sm:text-[26px] font-black text-primary leading-none tabular-nums block">
                        <AnimatedStat target={11} durationMs={1000} />
                      </span>
                      <span className="font-body text-[11px] sm:text-xs text-on-surface-variant mt-1 block">
                        Sports
                      </span>
                    </div>
                    <div>
                      <span className="font-display text-[22px] sm:text-[26px] font-black text-primary leading-none tabular-nums block">
                        <AnimatedStat target={4} durationMs={850} />
                      </span>
                      <span className="font-body text-[11px] sm:text-xs text-on-surface-variant mt-1 block">
                        Hostels
                      </span>
                    </div>
                    <div>
                      <span className="font-display text-[22px] sm:text-[26px] font-black text-[#0E7C47] leading-none tabular-nums block">
                        <AnimatedStat target={20} suffix="+" durationMs={1100} />
                      </span>
                      <span className="font-body text-[11px] sm:text-xs text-on-surface-variant mt-1 block">
                        Events
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bright, Unfaded Floating Photo Collage */}
                <div className="lg:col-span-7 relative">
                  <div className="relative pb-6 sm:pb-12 sm:pl-6 lg:pl-8">
                    <button
                      type="button"
                      onClick={() => onOpenGalleryLightbox(SL_GALLERY_ITEMS, 4)}
                      className="sl-hero-float-main psm-img-zoom group relative block w-full h-[260px] sm:h-[350px] lg:h-[400px] rounded-[24px] overflow-hidden bg-surface-variant shadow-[0_24px_56px_rgba(15,41,74,0.16)] border border-outline cursor-zoom-in"
                    >
                      <ResilientImage
                        src={PSM_IMAGES.schoolActivity}
                        alt="PSM Student Activities — Mirpurkhas"
                        className="w-full h-full object-cover"
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenGalleryLightbox(SL_GALLERY_ITEMS, 5)}
                      className="sl-hero-float-a psm-img-zoom group hidden sm:block absolute left-0 bottom-0 z-20 w-[39%] max-w-[238px] h-[142px] lg:h-[160px] rounded-[20px] overflow-hidden bg-surface-container p-1.5 shadow-[0_20px_48px_rgba(13,13,13,0.18)] border border-outline cursor-zoom-in"
                    >
                      <div className="w-full h-full rounded-[14px] overflow-hidden">
                        <ResilientImage
                          src={PSM_IMAGES.studentsCampus}
                          alt="PSM Students and Athletics"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenGalleryLightbox(SL_GALLERY_ITEMS, 6)}
                      className="sl-hero-float-b psm-img-zoom group hidden sm:block absolute right-6 lg:right-8 -bottom-2 z-20 w-[34%] max-w-[210px] h-[126px] lg:h-[144px] rounded-[20px] overflow-hidden bg-surface-container p-1.5 shadow-[0_20px_48px_rgba(13,13,13,0.18)] border border-outline cursor-zoom-in"
                    >
                      <div className="w-full h-full rounded-[14px] overflow-hidden">
                        <ResilientImage
                          src={PSM_IMAGES.visit}
                          alt="PSM STREAM Exhibition and School Events"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </button>

                    <div className="grid grid-cols-2 gap-2.5 mt-2.5 sm:hidden">
                      <button
                        type="button"
                        onClick={() => onOpenGalleryLightbox(SL_GALLERY_ITEMS, 5)}
                        className="h-24 rounded-[16px] overflow-hidden bg-surface-container border border-outline"
                      >
                        <ResilientImage
                          src={PSM_IMAGES.studentsCampus}
                          alt="PSM Students and Sports"
                          className="w-full h-full object-cover"
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenGalleryLightbox(SL_GALLERY_ITEMS, 6)}
                        className="h-24 rounded-[16px] overflow-hidden bg-surface-container border border-outline"
                      >
                        <ResilientImage
                          src={PSM_IMAGES.visit}
                          alt="PSM School Events"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 2. 10 Pillars of Student Life — Bright, Low-Fade Editorial Grid */}
          <div id="sl-categories" className="scroll-mt-24 bg-surface border-b border-outline">
            <div className="max-w-[1260px] mx-auto px-4 md:px-8 py-10 lg:py-14">
              <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
                    10 Pillars of Student Life
                  </span>
                  <h2 className="font-display text-headline-lg-mobile sm:text-[34px] font-extrabold uppercase text-on-surface leading-tight">
                    Explore Student Life
                  </h2>
                </div>

                {/* Interactive Filter Tabs */}
                <div
                  role="tablist"
                  aria-label="Filter student life pillars"
                  className="inline-flex flex-wrap items-center gap-1 p-1 bg-surface-container border border-outline rounded-xl self-start md:self-auto"
                >
                  {PILLAR_GROUP_TABS.map((tab) => {
                    const active = pillarFilter === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setPillarFilter(tab.key)}
                        className={`px-3 py-1.5 rounded-lg font-label text-xs font-medium transition-all duration-200 cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-primary text-on-primary shadow-sm'
                            : 'text-on-surface-variant hover:text-on-surface hover:bg-surface'
                        }`}
                      >
                        {tab.label}{' '}
                        <span className={`tabular-nums ${active ? 'text-white/75' : 'text-on-surface-variant/70'}`}>
                          {pillarCounts[tab.key]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </ScrollReveal>

              <div
                key={pillarFilter}
                className={
                  isFiltered
                    ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'
                    : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4'
                }
              >
                {visiblePillars.map((cat, idx) => {
                  const overallIndex = SL_CATEGORIES.findIndex((item) => item.id === cat.id);
                  const heightClass = isFiltered
                    ? 'h-60 sm:h-64'
                    : PILLAR_HEIGHT_MAP[cat.id] || cat.h;
                  const spanClass = isFiltered ? '' : cat.span;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => openDetail(cat.id)}
                      style={{ animationDelay: `${idx * 45}ms` }}
                      className={`${spanClass} ${heightClass} sl-pillar-card sl-pillar-enter group relative text-left bg-surface-container border border-outline hover:border-[#0E7C47]/60 rounded-[22px] shadow-[0_6px_20px_-14px_rgba(15,41,74,0.2)] flex flex-col justify-end cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2`}
                    >
                      <ResilientImage
                        src={cat.img}
                        alt={cat.title}
                        className={`absolute inset-0 w-full h-full object-cover ${PILLAR_POSITION_MAP[cat.id] || 'object-center'}`}
                      />
                      {/* Low-fade scrim: keeps top 58%+ of the photo crystal clear and vibrant */}
                      <div className="sl-pillar-scrim absolute inset-0" aria-hidden="true" />

                      <div className="relative z-10 p-4 sm:p-5 flex items-end justify-between gap-3 w-full">
                        <div className="min-w-0">
                          <span className="font-label text-[11px] text-white/90 font-medium block tabular-nums drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                            {String(overallIndex + 1).padStart(2, '0')} · {getPillarLabel(cat.id)}
                          </span>
                          <h3 className="font-display text-[18px] sm:text-[20px] font-extrabold uppercase text-white leading-tight drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)] mt-0.5">
                            {cat.title}
                          </h3>
                          <p className="font-body text-[12.5px] text-white/90 line-clamp-1 mt-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                            {cat.desc}
                          </p>
                        </div>
                        <span
                          className="sl-pillar-arrow inline-flex items-center justify-center w-9 h-9 shrink-0 rounded-full bg-white text-primary shadow-md"
                          aria-hidden="true"
                        >
                          <ArrowUpRight className="w-4 h-4" strokeWidth={2.4} />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 3. Interactive Hubs Banner */}
          <div className="relative overflow-hidden bg-primary text-white">
            <div
              className="psm-glow-primary pointer-events-none absolute -top-28 right-0 w-96 h-96 rounded-full bg-[#1D4ED8]/25 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="psm-glow-secondary pointer-events-none absolute -bottom-24 -left-16 w-80 h-80 rounded-full bg-[#0E7C47]/22 blur-3xl"
              aria-hidden="true"
            />

            <div className="relative max-w-[1260px] mx-auto px-4 md:px-8 py-10 lg:py-14">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <ScrollReveal variant="left" className="lg:col-span-6 flex flex-col items-start gap-4">
                  <span className="font-label text-label-sm uppercase tracking-widest text-white/80 font-semibold">
                    Campus Hubs &amp; Archives
                  </span>
                  <h2 className="font-display text-headline-lg-mobile sm:text-[36px] font-extrabold leading-tight uppercase text-white text-balance">
                    Challenge Your Potential.
                  </h2>
                  <p className="font-body text-body-md text-white/85 max-w-xl leading-relaxed">
                    Check upcoming dates on the school calendar and browse real campus photography.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full pt-1">
                    <button
                      type="button"
                      onClick={() => openDetail('events-calendar')}
                      className="sl-hub-tile text-left p-5 rounded-[18px] bg-white/10 border border-white/15 hover:bg-white/16 hover:border-white/30 cursor-pointer flex items-start justify-between gap-3"
                    >
                      <div>
                        <CalendarDays className="sl-hub-icon w-5 h-5 text-[#93C5FD] mb-2.5" />
                        <span className="font-display text-[16px] font-extrabold uppercase text-white block">
                          Events Calendar
                        </span>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-white/70 shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={() => openDetail('media-gallery')}
                      className="sl-hub-tile text-left p-5 rounded-[18px] bg-[#0E7C47] border border-white/20 hover:bg-[#0b683c] cursor-pointer flex items-start justify-between gap-3"
                    >
                      <div>
                        <Images className="sl-hub-icon w-5 h-5 text-white mb-2.5" />
                        <span className="font-label text-[11px] text-white/85 block">
                          Photos
                        </span>
                        <span className="font-display text-[16px] font-extrabold uppercase text-white">
                          Media Gallery
                        </span>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-white shrink-0" />
                    </button>
                  </div>
                </ScrollReveal>

                <ScrollReveal variant="right" delayMs={100} className="lg:col-span-6 grid grid-cols-2 gap-3.5">
                  <button
                    type="button"
                    onClick={() => onOpenGalleryLightbox(SL_GALLERY_ITEMS, 7)}
                    className="sl-pillar-card group relative h-52 sm:h-64 rounded-[22px] overflow-hidden border border-white/20 cursor-zoom-in text-left"
                  >
                    <ResilientImage
                      src={PSM_IMAGES.incubation}
                      alt="PSM Collaborative Student Projects"
                      className="w-full h-full object-cover"
                    />
                    <div className="sl-pillar-scrim absolute inset-0" aria-hidden="true" />
                    <div className="absolute inset-x-0 bottom-0 z-10 p-3.5">
                      <span className="font-body text-[12px] font-medium text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                        Collaborative Workshops
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenGalleryLightbox(SL_GALLERY_ITEMS, 8)}
                    className="sl-pillar-card group relative h-52 sm:h-64 rounded-[22px] overflow-hidden border border-white/20 cursor-zoom-in text-left sm:translate-y-4"
                  >
                    <ResilientImage
                      src={PSM_IMAGES.huawei}
                      alt="PSM ICT and Olympiad Cohort"
                      className="w-full h-full object-cover"
                    />
                    <div className="sl-pillar-scrim absolute inset-0" aria-hidden="true" />
                    <div className="absolute inset-x-0 bottom-0 z-10 p-3.5">
                      <span className="font-body text-[12px] font-medium text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                        ICT &amp; Olympiad Cohort
                      </span>
                    </div>
                  </button>
                </ScrollReveal>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Admin CMS Modal */}
      {adminOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sl-admin-title"
          className="fixed inset-0 z-50 bg-primary/55 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAdminOpen(false);
          }}
        >
          <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-surface-container border border-outline rounded-[22px] shadow-[0_24px_60px_rgba(13,13,13,0.28)] p-6 sm:p-8 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4 border-b border-outline pb-3">
              <div>
                <span className="font-label text-label-sm uppercase text-[#1D4ED8] font-semibold">
                  PSM Administration
                </span>
                <h3
                  id="sl-admin-title"
                  className="font-display text-headline-lg-mobile uppercase text-on-surface mt-1"
                >
                  Manage Student Life
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close admin panel"
                onClick={() => setAdminOpen(false)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-outline bg-surface text-on-surface hover:bg-surface-variant cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label
                className="font-label text-label-sm uppercase text-on-surface-variant"
                htmlFor="sl-admin-module"
              >
                Module:
              </label>
              <select
                id="sl-admin-module"
                value={adminModule}
                onChange={(e) => {
                  setAdminModule(e.target.value as SlCmsModuleKey);
                  clearAdminForm();
                }}
                className="px-3 py-1.5 rounded-[10px] border border-outline bg-surface text-body-md text-on-surface focus:outline-none focus:border-primary"
              >
                {(Object.keys(SL_CMS_MODULE_LABELS) as SlCmsModuleKey[]).map((key) => (
                  <option key={key} value={key}>
                    {SL_CMS_MODULE_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>

            <form
              onSubmit={handleSaveRecord}
              className="bg-surface border border-outline rounded-[16px] p-4 flex flex-col gap-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="font-label text-[11px] uppercase text-on-surface-variant">
                    Title / Name
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="Verified record title or name"
                    value={recTitle}
                    onChange={(e) => setRecTitle(e.target.value)}
                    className="px-3 py-2 rounded-[10px] border border-outline bg-surface-container text-body-md text-on-surface focus:outline-none focus:border-primary"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] uppercase text-on-surface-variant">
                    Category / Meta / Points
                  </span>
                  <input
                    type="text"
                    placeholder="e.g., 2025-26, Sports, 120 pts"
                    value={recMeta}
                    onChange={(e) => setRecMeta(e.target.value)}
                    className="px-3 py-2 rounded-[10px] border border-outline bg-surface-container text-body-md text-on-surface focus:outline-none focus:border-primary"
                  />
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="font-label text-[11px] uppercase text-on-surface-variant">
                    Details / Description
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="Approved description or details"
                    value={recDesc}
                    onChange={(e) => setRecDesc(e.target.value)}
                    className="px-3 py-2 rounded-[10px] border border-outline bg-surface-container text-body-md text-on-surface focus:outline-none focus:border-primary"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] uppercase text-on-surface-variant">
                    Date / Year
                  </span>
                  <input
                    type="text"
                    placeholder="YYYY-MM-DD or Session"
                    value={recDate}
                    onChange={(e) => setRecDate(e.target.value)}
                    className="px-3 py-2 rounded-[10px] border border-outline bg-surface-container text-body-md text-on-surface focus:outline-none focus:border-primary"
                  />
                </label>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={recPublished}
                    onChange={(e) => setRecPublished(e.target.checked)}
                    className="w-4 h-4 accent-[#1D4ED8] rounded"
                  />
                  <span className="font-body text-body-md text-on-surface">
                    Published (visible to visitors)
                  </span>
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={clearAdminForm}
                    className="px-4 py-1.5 rounded-full border border-outline bg-surface-container font-label text-label-sm uppercase cursor-pointer"
                  >
                    New
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm uppercase hover:bg-[#163B6B] cursor-pointer"
                  >
                    Save Record
                  </button>
                </div>
              </div>
            </form>

            <div className="flex flex-col gap-2 max-h-60 overflow-y-auto pr-1">
              {(cms[adminModule] || []).length === 0 ? (
                <p className="font-body text-body-md text-on-surface-variant py-3 text-center">
                  No records in this module yet. Add a verified record above.
                </p>
              ) : (
                (cms[adminModule] || []).map((rec, i) => (
                  <div
                    key={`${rec.title}-${i}`}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-[10px] border border-outline bg-surface"
                  >
                    <div className="min-w-0">
                      <p className="font-display text-[13px] font-extrabold uppercase text-on-surface truncate">
                        {rec.title}
                      </p>
                      <p className="font-body text-[11px] text-on-surface-variant truncate">
                        {rec.status === 'published' ? 'Published' : 'Draft'} · {rec.meta} · {rec.date}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setRecIndex(i);
                          setRecTitle(rec.title);
                          setRecMeta(rec.meta);
                          setRecDesc(rec.desc);
                          setRecDate(rec.date);
                          setRecPublished(rec.status === 'published');
                        }}
                        className="px-2.5 py-1 rounded-full border border-outline bg-surface-container font-label text-[10px] uppercase cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(i)}
                        className="px-2.5 py-1 rounded-full border border-outline bg-surface-container font-label text-[10px] uppercase cursor-pointer"
                      >
                        {rec.status === 'published' ? 'Archive' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteRecord(i)}
                        className="px-2.5 py-1 rounded-full border border-outline bg-surface-container text-[#B3261E] font-label text-[10px] uppercase cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-outline pt-3">
              <button
                type="button"
                onClick={handleResetCms}
                className="px-4 py-1.5 rounded-full border border-outline bg-surface font-label text-label-sm uppercase hover:bg-surface-variant cursor-pointer"
              >
                Reset Defaults
              </button>
              <button
                type="button"
                onClick={() => setAdminOpen(false)}
                className="px-6 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-lg cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
