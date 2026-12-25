import { FormEvent, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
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

interface StudentLifeSectionProps {
  onOpenGalleryLightbox: (items: { src: string; caption: string }[], index: number) => void;
}

const SL_STORAGE_KEY = 'psm_student_life_cms_v1';

const EXTRA_TABS = [
  { id: 'events-calendar', title: 'Events Calendar' },
  { id: 'achievement-wall', title: 'Achievement Wall' },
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

export function StudentLifeSection({ onOpenGalleryLightbox }: StudentLifeSectionProps) {
  const [cms, setCms] = useState<SlCmsData>(() =>
    loadFromStorage(SL_STORAGE_KEY, DEFAULT_SL_CMS)
  );
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [sportFilter, setSportFilter] = useState('All');
  const [galleryFilter, setGalleryFilter] = useState('All');
  const [calMonth, setCalMonth] = useState(() => new Date(2026, 2, 1));

  // Admin modal state
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminModule, setAdminModule] = useState<SlCmsModuleKey>('sports');
  const [recIndex, setRecIndex] = useState(-1);
  const [recTitle, setRecTitle] = useState('');
  const [recMeta, setRecMeta] = useState('');
  const [recDesc, setRecDesc] = useState('');
  const [recDate, setRecDate] = useState('');
  const [recPublished, setRecPublished] = useState(true);

  const openDetail = (modId: string) => {
    setActiveModule(modId);
    document.getElementById('student-life-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openAdmin = (modKey: SlCmsModuleKey = 'sports') => {
    setAdminModule(modKey);
    clearAdminForm();
    setAdminOpen(true);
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

  const emptyNotice = (_label: string, _modKey: SlCmsModuleKey) => null;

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
                SPORTS &amp; ATHLETICS
              </span>
              <h3 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface">
                ATHLETIC PROGRAMS &amp; TEAMS
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {SPORT_FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setSportFilter(f)}
                  className={`px-3.5 py-1.5 rounded-full font-label text-[11px] uppercase cursor-pointer transition-colors ${
                    sportFilter === f
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container border border-outline text-on-surface hover:border-primary'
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
                className="bg-surface-container border border-outline rounded-[22px] p-5 flex flex-col justify-between gap-3"
              >
                <div>
                  <span className="font-label text-[10px] uppercase tracking-widest text-[#1D4ED8] font-semibold">
                    {s.meta || 'Sport'}
                  </span>
                  <h4 className="font-display text-[20px] font-extrabold uppercase text-on-surface mt-1">
                    {s.title}
                  </h4>
                  <p className="font-body text-body-md text-on-surface-variant mt-1">{s.desc}</p>
                </div>
                <div className="border-t border-outline pt-3 text-[12px] text-on-surface-variant flex items-center justify-between">
                  <span>Team Roster &amp; Fixtures: Admin-managed</span>
                  <span className="font-label uppercase text-primary font-semibold">
                    {s.date || 'Active'}
                  </span>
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
              PROPOSED &amp; ADMIN-VERIFIED CLUBS
            </span>
            <h3 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface">
              DISCOVER YOUR INTERESTS.
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {clubs.map((c, idx) => (
              <div
                key={`${c.title}-${idx}`}
                className="bg-surface-container border border-outline rounded-[22px] p-5 flex flex-col gap-2"
              >
                <span className="font-label text-[10px] uppercase tracking-widest text-[#1D4ED8] font-semibold">
                  {c.meta || 'Club'}
                </span>
                <h4 className="font-display text-[20px] font-extrabold uppercase text-on-surface">
                  {c.title}
                </h4>
                <p className="font-body text-body-md text-on-surface-variant">{c.desc}</p>
                <p className="font-body text-[12px] text-on-surface-variant pt-2 border-t border-outline mt-auto">
                  Faculty Coordinator &amp; Student Representatives: Published upon administration
                  approval.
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
              STUDENT LEADERSHIP
            </span>
            <h3 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface">
              STUDENT COUNCIL
            </h3>
            <p className="font-body text-body-md text-on-surface-variant mt-1 max-w-2xl">
              Structured around Head Boy, Head Girl, Student Representatives, and Class
              Representatives guiding student initiatives and campus discipline.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {['Head Boy', 'Head Girl', 'Student Representatives', 'Class Representatives'].map(
              (role) => (
                <div
                  key={role}
                  className="bg-surface-container border border-outline rounded-[18px] p-4"
                >
                  <span className="font-label text-[10px] uppercase text-[#1D4ED8] font-semibold">
                    Council Role
                  </span>
                  <h4 className="font-display text-[17px] font-extrabold uppercase text-on-surface mt-1">
                    {role}
                  </h4>
                </div>
              )
            )}
          </div>
          {council.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {council.map((m, idx) => (
                <div
                  key={`${m.title}-${idx}`}
                  className="bg-surface-container border border-outline rounded-[22px] p-5"
                >
                  <span className="font-label text-[11px] uppercase text-[#1D4ED8] font-semibold">
                    {m.meta}
                  </span>
                  <h4 className="font-display text-[20px] font-extrabold uppercase text-on-surface mt-1">
                    {m.title}
                  </h4>
                  <p className="font-body text-body-md text-on-surface-variant mt-1">{m.desc}</p>
                </div>
              ))}
            </div>
          ) : (
            emptyNotice('Awaiting Official Student Council Session Profiles', 'council')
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
              RESIDENTIAL CAMPUS
            </span>
            <h3 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface">
              A HOME AWAY FROM HOME.
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {hostels.map((h, idx) => (
              <div
                key={`${h.title}-${idx}`}
                className="bg-surface-container border border-outline rounded-[22px] p-5 flex flex-col gap-2"
              >
                <span className="font-label text-[10px] uppercase tracking-widest text-[#1D4ED8] font-semibold">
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
            <div className="bg-primary text-white rounded-[22px] p-5">
              <h4 className="font-display text-[17px] font-extrabold uppercase">
                Residential Facilities
              </h4>
              <p className="font-body text-[13px] text-white/80 mt-1">
                Supervised study routines, residential wardens, and structured daily schedules.
              </p>
            </div>
            <div className="bg-primary text-white rounded-[22px] p-5">
              <h4 className="font-display text-[17px] font-extrabold uppercase">
                Mess &amp; Dining
              </h4>
              <p className="font-body text-[13px] text-white/80 mt-1">
                Scheduled hostel dining services supporting student nutrition and campus life.
              </p>
            </div>
            <div className="bg-primary text-white rounded-[22px] p-5">
              <h4 className="font-display text-[17px] font-extrabold uppercase">
                CCTV Monitoring
              </h4>
              <p className="font-body text-[13px] text-white/80 mt-1">
                Campus residential zones are monitored for student safety and institutional
                oversight.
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
              ACADEMIC READING SPACE
            </span>
            <h3 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface">
              LIBRARY &amp; READING
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="flex flex-col gap-3">
              {lib.map((l, idx) => (
                <div
                  key={`${l.title}-${idx}`}
                  className="bg-surface-container border border-outline rounded-[22px] p-5"
                >
                  <h4 className="font-display text-[20px] font-extrabold uppercase text-on-surface">
                    {l.title}
                  </h4>
                  <p className="font-body text-body-md text-on-surface-variant mt-1">{l.desc}</p>
                </div>
              ))}
              <div className="bg-surface-container border border-outline rounded-[22px] p-5">
                <h4 className="font-display text-[16px] font-extrabold uppercase text-on-surface">
                  Reading Environment &amp; Collections
                </h4>
                <p className="font-body text-body-md text-on-surface-variant mt-1">
                  Verified catalog counts and new book announcements are published by PSM
                  Administration.
                </p>
              </div>
            </div>
            <div className="h-64 rounded-[22px] overflow-hidden border border-outline">
              <ResilientImage
                src={PSM_IMAGES.incubation}
                alt="PSM Reading & Study Environment"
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
              CHRONOLOGICAL ARCHIVE
            </span>
            <h3 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface">
              EDUCATIONAL TOURS
            </h3>
          </div>
          {tours.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {tours.map((t, idx) => (
                <div
                  key={`${t.title}-${idx}`}
                  className="bg-surface-container border border-outline rounded-[22px] p-5"
                >
                  <span className="font-label text-[11px] uppercase text-[#1D4ED8] font-semibold tabular-nums">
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
            emptyNotice('No Upcoming or Archived Tours Published Yet', 'tours')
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
              CATSO • ICC • SCIENCE • MATH • ICT
            </span>
            <h3 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface">
              COMPETITIONS &amp; OLYMPIADS
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {comps.map((c, idx) => (
              <div
                key={`${c.title}-${idx}`}
                className="bg-surface-container border border-outline rounded-[22px] p-5 flex flex-col justify-between gap-3"
              >
                <div>
                  <span className="font-label text-[10px] uppercase text-[#1D4ED8] font-semibold">
                    {c.meta}
                  </span>
                  <h4 className="font-display text-[19px] font-extrabold uppercase text-on-surface mt-1">
                    {c.title}
                  </h4>
                  <p className="font-body text-body-md text-on-surface-variant mt-1">{c.desc}</p>
                </div>
                <span className="font-label text-[11px] uppercase text-primary font-semibold">
                  {c.date || 'Verified'}
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (activeModule === 'events-celebrations' || activeModule === 'events-calendar') {
      const events = (cms.events || []).filter((e) => e.status === 'published');
      const year = calMonth.getFullYear();
      const month = calMonth.getMonth();
      const monthName = calMonth.toLocaleString('en-US', { month: 'long', year: 'numeric' });
      const firstDay = new Date(year, month, 1).getDay();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const cells: (number | null)[] = [
        ...Array.from({ length: firstDay }, () => null),
        ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
      ];

      return (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
                SCHOOL CALENDAR &amp; CELEBRATIONS
              </span>
              <h3 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface">
                EVENTS &amp; CALENDAR
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCalMonth(new Date(year, month - 1, 1))}
                className="px-3 py-1.5 rounded-full border border-outline bg-surface-container font-label text-[11px] uppercase cursor-pointer hover:border-primary"
              >
                ← Prev
              </button>
              <span className="font-display text-[15px] font-extrabold uppercase px-2 tabular-nums">
                {monthName}
              </span>
              <button
                type="button"
                onClick={() => setCalMonth(new Date(year, month + 1, 1))}
                className="px-3 py-1.5 rounded-full border border-outline bg-surface-container font-label text-[11px] uppercase cursor-pointer hover:border-primary"
              >
                Next →
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-surface-container border border-outline rounded-[22px] p-4">
              <div className="grid grid-cols-7 gap-1 text-center font-label text-[10px] uppercase text-on-surface-variant pb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((w) => (
                  <span key={w}>{w}</span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {cells.map((day, idx) => {
                  if (!day) return <div key={`empty-${idx}`} className="h-9" />;
                  const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const hasEvent = events.some((ev) => ev.date === iso);
                  return (
                    <div
                      key={iso}
                      className={`h-9 rounded-[8px] flex flex-col items-center justify-center text-[12px] tabular-nums ${
                        hasEvent
                          ? 'bg-primary text-white font-semibold'
                          : 'bg-surface text-on-surface'
                      }`}
                    >
                      {day}
                      {hasEvent && <span className="w-1 h-1 rounded-full bg-white mt-0.5" />}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {events.map((ev, idx) => (
                <div
                  key={`${ev.title}-${idx}`}
                  className="bg-surface-container border border-outline rounded-[22px] p-4 flex flex-col justify-between gap-2"
                >
                  <div>
                    <span className="font-label text-[10px] uppercase text-[#1D4ED8] font-semibold tabular-nums">
                      {ev.meta} · {ev.date}
                    </span>
                    <h4 className="font-display text-[17px] font-extrabold uppercase text-on-surface mt-1">
                      {ev.title}
                    </h4>
                    <p className="font-body text-[12.5px] text-on-surface-variant mt-1">
                      {ev.desc}
                    </p>
                  </div>
                </div>
              ))}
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
              STUDENT CARE
            </span>
            <h3 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface">
              HEALTH &amp; WELLBEING
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {health.map((h, idx) => (
              <div
                key={`${h.title}-${idx}`}
                className="bg-surface-container border border-outline rounded-[22px] p-5"
              >
                <span className="font-label text-[10px] uppercase text-[#1D4ED8] font-semibold">
                  {h.meta}
                </span>
                <h4 className="font-display text-[20px] font-extrabold uppercase text-on-surface mt-1">
                  {h.title}
                </h4>
                <p className="font-body text-body-md text-on-surface-variant mt-1">{h.desc}</p>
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
              INTER-HOUSE SYSTEM
            </span>
            <h3 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface">
              SCHOOL HOUSES &amp; LEADERBOARD
            </h3>
          </div>
          {houses.length > 0 ? (
            <div className="flex flex-col gap-3">
              {houses.map((h, i) => (
                <div
                  key={`${h.title}-${i}`}
                  className="bg-surface-container border border-outline rounded-[22px] p-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-display text-[14px] tabular-nums">
                      #{i + 1}
                    </span>
                    <div>
                      <h4 className="font-display text-[18px] font-extrabold uppercase text-on-surface">
                        {h.title}
                      </h4>
                      <p className="font-body text-[12px] text-on-surface-variant">{h.desc}</p>
                    </div>
                  </div>
                  <span className="font-display text-[20px] font-extrabold text-[#1D4ED8] tabular-nums">
                    {h.meta || '0 pts'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            emptyNotice('Awaiting Official School House Names & Verified Points', 'houses')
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
              VERIFIED HONORS
            </span>
            <h3 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface">
              STUDENT ACHIEVEMENT WALL
            </h3>
          </div>
          {achs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {achs.map((a, idx) => (
                <div
                  key={`${a.title}-${idx}`}
                  className="bg-surface-container border border-outline rounded-[22px] p-5"
                >
                  <span className="font-label text-[10px] uppercase text-[#1D4ED8] font-semibold">
                    {a.meta} · {a.date}
                  </span>
                  <h4 className="font-display text-[19px] font-extrabold uppercase text-on-surface mt-1">
                    {a.title}
                  </h4>
                  <p className="font-body text-body-md text-on-surface-variant mt-1">{a.desc}</p>
                </div>
              ))}
            </div>
          ) : (
            emptyNotice('Awaiting Authorized Student Achievement Publications', 'achievements')
          )}
        </div>
      );
    }

    // Media Gallery
    const filtered = SL_GALLERY_ITEMS.filter(
      (g) => galleryFilter === 'All' || g.cat === galleryFilter
    );
    return (
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
            AUTHENTIC PSM PHOTOGRAPHY
          </span>
          <h3 className="font-display text-headline-lg-mobile sm:text-headline-lg uppercase text-on-surface">
            STUDENT LIFE GALLERY
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {GALLERY_FILTERS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setGalleryFilter(cat)}
                className={`px-3 py-1 rounded-full font-label text-[11px] uppercase cursor-pointer transition-colors ${
                  galleryFilter === cat
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container border border-outline text-on-surface hover:border-primary'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {filtered.map((g, idx) => (
            <button
              key={`${g.caption}-${idx}`}
              type="button"
              onClick={() =>
                onOpenGalleryLightbox(
                  SL_GALLERY_ITEMS,
                  SL_GALLERY_ITEMS.indexOf(g)
                )
              }
              className="group relative h-44 sm:h-52 rounded-[22px] overflow-hidden border border-outline bg-surface-variant text-left cursor-zoom-in"
            >
              <ResilientImage
                src={g.src}
                alt={g.caption}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary/90 to-transparent p-3">
                <span className="font-label text-[10px] uppercase text-white/80 block">{g.cat}</span>
                <p className="font-body text-[12px] text-white line-clamp-1">{g.caption}</p>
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

  return (
    <div id="student-life-section" className="w-full bg-surface">
      {activeModule ? (
        <section aria-label="Student Life Module Details" className="w-full bg-surface min-h-[80vh]">
          <div className="bg-surface-container border-b border-outline">
            <div className="max-w-[1260px] mx-auto px-4 md:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveModule(null)}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-outline bg-surface font-label text-label-sm uppercase text-on-surface hover:border-primary transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Student Life</span>
                </button>
                <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold hidden sm:inline">
                  {activeModule.replace(/-/g, ' ')}
                </span>
              </div>
            </div>
            <div className="max-w-[1260px] mx-auto px-4 md:px-8 pb-3 flex overflow-x-auto gap-2 no-scrollbar">
              {allTabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveModule(t.id)}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full font-label text-[11px] uppercase transition-colors cursor-pointer whitespace-nowrap ${
                    t.id === activeModule
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface border border-outline text-on-surface hover:border-primary'
                  }`}
                >
                  {t.title}
                </button>
              ))}
            </div>
          </div>
          <div className="max-w-[1260px] mx-auto px-4 md:px-8 py-8 lg:py-10">
            {renderDetailContent()}
          </div>
        </section>
      ) : (
        <section id="sl-main-view" aria-label="PSM Student Life" className="w-full bg-surface">
          {/* 1. Student Life Hero */}
          <div className="max-w-[1260px] mx-auto px-4 md:px-8 pt-6 pb-10 lg:py-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
              <div className="lg:col-span-5 flex flex-col items-start gap-4">
                <div className="sl-reveal-1 flex items-center gap-2">
                  <span className="w-8 h-[2px] bg-[#1D4ED8]" aria-hidden="true" />
                  <span className="font-label text-label-sm uppercase tracking-widest text-primary font-semibold">
                    LIFE AT PSM
                  </span>
                </div>

                <h2 className="sl-reveal-2 font-display text-display-xl-mobile md:text-[42px] xl:text-[52px] font-black leading-[0.98] tracking-[-1.2px] uppercase text-on-surface text-balance">
                  LIFE BEYOND CLASSROOMS.
                </h2>

                <p className="sl-reveal-3 font-body text-body-lg text-on-surface-variant max-w-prose leading-relaxed text-pretty">
                  Discover a vibrant student environment where learning, sports, leadership,
                  creativity and unforgettable experiences come together.
                </p>

                <div className="sl-reveal-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      document
                        .getElementById('sl-categories')
                        ?.scrollIntoView({ behavior: 'smooth' })
                    }
                    className="group inline-flex items-center justify-center sm:justify-start gap-2 bg-primary text-on-primary rounded-full pl-6 pr-2 py-2 font-label text-label-lg transition-all duration-300 hover:bg-[#163B6B] hover:shadow-[0_12px_28px_rgba(15,41,74,0.2)] cursor-pointer whitespace-nowrap"
                  >
                    <span>Explore Activities</span>
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#1D4ED8] text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRight className="w-4 h-4" strokeWidth={2.2} />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openDetail('events-celebrations')}
                    className="group inline-flex items-center justify-center sm:justify-start gap-2 bg-surface-container text-on-surface border border-outline rounded-full pl-6 pr-2 py-2 font-label text-label-lg transition-all duration-300 hover:border-primary hover:bg-surface-variant/60 cursor-pointer whitespace-nowrap"
                  >
                    <span>View Events</span>
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary text-on-primary transition-transform duration-300 group-hover:translate-x-0.5">
                      <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
                    </span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7 relative">
                <div className="relative pb-8 sm:pb-10 lg:pb-12 sm:pl-6 lg:pl-8">
                  <div className="absolute top-3 right-3 sm:right-5 z-30 bg-primary text-white px-4 py-1.5 rounded-full shadow-[0_12px_28px_rgba(15,41,74,0.28)] border border-white/15">
                    <span className="font-label text-label-sm uppercase tracking-widest font-semibold">
                      SPORTS • CLUBS • EVENTS
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenGalleryLightbox(SL_GALLERY_ITEMS, 0)}
                    className="group relative block w-full h-[260px] sm:h-[340px] lg:h-[380px] rounded-[22px] overflow-hidden bg-surface-variant shadow-[0_24px_56px_rgba(15,41,74,0.14)] border border-outline cursor-zoom-in"
                  >
                    <ResilientImage
                      src={PSM_IMAGES.schoolActivity}
                      alt="PSM Student Activities — Mirpurkhas"
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenGalleryLightbox(SL_GALLERY_ITEMS, 1)}
                    className="group hidden sm:block absolute left-0 bottom-0 z-20 w-[40%] max-w-[240px] h-[136px] lg:h-[156px] rounded-[22px] overflow-hidden bg-surface-container p-1.5 shadow-[0_20px_48px_rgba(13,13,13,0.18)] border border-outline cursor-zoom-in"
                  >
                    <div className="w-full h-full rounded-[16px] overflow-hidden">
                      <ResilientImage
                        src={PSM_IMAGES.studentsCampus}
                        alt="PSM Students & Athletics"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenGalleryLightbox(SL_GALLERY_ITEMS, 2)}
                    className="group hidden sm:block absolute right-6 lg:right-8 -bottom-2 z-20 w-[35%] max-w-[210px] h-[120px] lg:h-[138px] rounded-[22px] overflow-hidden bg-surface-container p-1.5 shadow-[0_20px_48px_rgba(13,13,13,0.18)] border border-outline cursor-zoom-in"
                  >
                    <div className="w-full h-full rounded-[16px] overflow-hidden">
                      <ResilientImage
                        src={PSM_IMAGES.visit}
                        alt="PSM STREAM & School Events"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    </div>
                  </button>

                  <div className="grid grid-cols-2 gap-2 mt-2 sm:hidden">
                    <button
                      type="button"
                      onClick={() => onOpenGalleryLightbox(SL_GALLERY_ITEMS, 1)}
                      className="h-24 rounded-[16px] overflow-hidden bg-surface-container border border-outline"
                    >
                      <ResilientImage src={PSM_IMAGES.studentsCampus} alt="PSM Students & Sports" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenGalleryLightbox(SL_GALLERY_ITEMS, 2)}
                      className="h-24 rounded-[16px] overflow-hidden bg-surface-container border border-outline"
                    >
                      <ResilientImage src={PSM_IMAGES.visit} alt="PSM School Events" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 2. 10 Alternating Editorial Cards */}
          <div id="sl-categories" className="bg-surface-container border-y border-outline">
            <div className="max-w-[1260px] mx-auto px-4 md:px-8 py-9 lg:py-11">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-sm uppercase tracking-widest text-[#1D4ED8] font-semibold">
                    10 PILLARS OF STUDENT LIFE
                  </span>
                  <h2 className="font-display text-headline-lg-mobile sm:text-[32px] font-extrabold uppercase text-on-surface">
                    EXPLORE STUDENT LIFE
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5">
                {SL_CATEGORIES.map((cat, idx) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => openDetail(cat.id)}
                    className={`${cat.span} group relative text-left bg-surface border border-outline rounded-[22px] overflow-hidden shadow-sm hover:border-[#1D4ED8] hover:-translate-y-0.5 hover:shadow-[0_16px_36px_rgba(15,41,74,0.1)] transition-all duration-300 flex flex-col justify-end ${cat.h} cursor-pointer`}
                  >
                    <ResilientImage
                      src={cat.img}
                      alt={cat.title}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-primary/95 via-primary/55 to-primary/10" />
                    <div className="relative z-10 p-4 flex items-end justify-between gap-3 w-full">
                      <div className="min-w-0">
                        <span className="font-label text-[10px] uppercase tracking-widest text-white/75 font-semibold block tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <h3 className="font-display text-[17px] sm:text-[19px] font-extrabold uppercase text-white leading-tight">
                          {cat.title}
                        </h3>
                        <p className="font-body text-[12px] text-white/80 line-clamp-1 mt-0.5">
                          {cat.desc}
                        </p>
                      </div>
                      <span
                        className="inline-flex items-center justify-center w-8 h-8 shrink-0 rounded-full bg-[#1D4ED8] text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 3. Interactive Hubs Banner */}
          <div className="bg-primary text-white">
            <div className="max-w-[1260px] mx-auto px-4 md:px-8 py-9 lg:py-11">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-6 flex flex-col items-start gap-3">
                  <span className="font-label text-label-sm uppercase tracking-widest text-white/75 font-semibold">
                    CAMPUS HUBS &amp; ARCHIVES
                  </span>
                  <h2 className="font-display text-headline-lg-mobile sm:text-[34px] font-extrabold leading-tight uppercase text-white">
                    CHALLENGE YOUR POTENTIAL.
                  </h2>
                  <p className="font-body text-body-md text-white/85 text-pretty">
                    Explore upcoming school events on the interactive calendar, follow verified
                    House standings, browse competition archives, and view authentic PSM student
                    life photography.
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full pt-1">
                    <button
                      type="button"
                      onClick={() => openDetail('events-calendar')}
                      className="text-left p-3 rounded-[16px] bg-white/10 border border-white/15 hover:bg-white/20 transition-colors cursor-pointer"
                    >
                      <span className="font-label text-[10px] uppercase tracking-widest text-white/70 block">
                        Interactive
                      </span>
                      <span className="font-display text-[14px] font-extrabold uppercase text-white">
                        Events Calendar
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openDetail('school-houses')}
                      className="text-left p-3 rounded-[16px] bg-white/10 border border-white/15 hover:bg-white/20 transition-colors cursor-pointer"
                    >
                      <span className="font-label text-[10px] uppercase tracking-widest text-white/70 block">
                        Verified
                      </span>
                      <span className="font-display text-[14px] font-extrabold uppercase text-white">
                        House Leaderboard
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openDetail('achievement-wall')}
                      className="text-left p-3 rounded-[16px] bg-white/10 border border-white/15 hover:bg-white/20 transition-colors cursor-pointer"
                    >
                      <span className="font-label text-[10px] uppercase tracking-widest text-white/70 block">
                        Honors
                      </span>
                      <span className="font-display text-[14px] font-extrabold uppercase text-white">
                        Achievement Wall
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openDetail('media-gallery')}
                      className="text-left p-3 rounded-[16px] bg-[#1D4ED8] border border-white/20 hover:bg-[#2563EB] transition-colors cursor-pointer"
                    >
                      <span className="font-label text-[10px] uppercase tracking-widest text-white/80 block">
                        Photos &amp; Video
                      </span>
                      <span className="font-display text-[14px] font-extrabold uppercase text-white">
                        Media Gallery
                      </span>
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-6 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenGalleryLightbox(SL_GALLERY_ITEMS, 3)}
                    className="group h-40 sm:h-48 rounded-[22px] overflow-hidden border border-white/15 cursor-zoom-in"
                  >
                    <ResilientImage
                      src={PSM_IMAGES.incubation}
                      alt="PSM Collaborative Student Projects"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenGalleryLightbox(SL_GALLERY_ITEMS, 4)}
                    className="group h-40 sm:h-48 rounded-[22px] overflow-hidden border border-white/15 cursor-zoom-in"
                  >
                    <ResilientImage
                      src={PSM_IMAGES.huawei}
                      alt="PSM ICT & Olympiad Cohort"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </button>
                </div>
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
                  PSM ADMINISTRATION • BACKEND CMS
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
              <label className="font-label text-label-sm uppercase text-on-surface-variant" htmlFor="sl-admin-module">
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
