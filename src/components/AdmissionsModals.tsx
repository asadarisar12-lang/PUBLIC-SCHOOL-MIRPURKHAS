import { FormEvent, useCallback, useEffect, useState } from 'react';
import { lockBodyScroll } from '../utils/scrollLock';
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Cpu,
  FileText,
  FlaskConical,
  GraduationCap,
  MapPin,
  MessageSquare,
  Monitor,
  Phone,
  X,
} from 'lucide-react';
import {
  AdmissionsConfig,
  DEFAULT_ADMISSIONS_CONFIG,
  computeScheduleStatus,
  loadFromStorage,
  saveToStorage,
} from '../data/psmData';
import { ResilientImage } from './ResilientImage';

interface AdmissionsModalsProps {
  cardOpen: boolean;
  onCloseCard: () => void;
  onOpenCard: () => void;
  liveConfig?: AdmissionsConfig | null;
}

const ADMISSIONS_STORAGE_KEY = 'psm_admissions_card_config';

function getStreamIcon(stream: string) {
  const lower = stream.toLowerCase();
  if (lower.includes('medical') || lower.includes('bio')) {
    return <FlaskConical className="w-3.5 h-3.5 text-accent shrink-0" />;
  }
  if (lower.includes('engineering')) {
    return <Cpu className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />;
  }
  return <Monitor className="w-3.5 h-3.5 text-primary shrink-0" />;
}

export function AdmissionsModals({
  cardOpen,
  onCloseCard,
  onOpenCard,
  liveConfig,
}: AdmissionsModalsProps) {
  const [storedConfig, setConfig] = useState<AdmissionsConfig>(() =>
    loadFromStorage(ADMISSIONS_STORAGE_KEY, DEFAULT_ADMISSIONS_CONFIG)
  );
  const config = liveConfig ?? storedConfig;
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [closingCard, setClosingCard] = useState(false);
  const [closingDetails, setClosingDetails] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [draft, setDraft] = useState<AdmissionsConfig>(config);
  const [saveNotice, setSaveNotice] = useState('');

  const triggerCloseCard = useCallback(
    (afterClose?: () => void) => {
      if (closingCard) return;
      setClosingCard(true);
      window.setTimeout(() => {
        setClosingCard(false);
        onCloseCard();
        if (afterClose) afterClose();
      }, 220);
    },
    [closingCard, onCloseCard]
  );

  const triggerCloseDetails = useCallback(
    (afterClose?: () => void) => {
      if (closingDetails) return;
      setClosingDetails(true);
      window.setTimeout(() => {
        setClosingDetails(false);
        setDetailsOpen(false);
        if (afterClose) afterClose();
      }, 220);
    },
    [closingDetails]
  );

  useEffect(() => {
    const anyOpen = cardOpen || detailsOpen || adminOpen;
    if (!anyOpen) return;

    const unlock = lockBodyScroll();

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (adminOpen) {
          setAdminOpen(false);
        } else if (detailsOpen) {
          triggerCloseDetails();
        } else if (cardOpen) {
          triggerCloseCard();
        }
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => {
      unlock();
      document.removeEventListener('keydown', handleEscape);
    };
  }, [cardOpen, detailsOpen, adminOpen, triggerCloseCard, triggerCloseDetails]);

  const status = computeScheduleStatus(config);
  const streamTags = config.streams
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const telHref = `tel:${config.contact.replace(/[^\d+]/g, '')}`;

  const scheduleSteps = [
    {
      step: 1,
      label: 'Last Date',
      sublabel: 'Apply by',
      date: config.dateApply,
      icon: CalendarDays,
      accentClass: 'bg-primary text-white',
    },
    {
      step: 2,
      label: 'Entry Test',
      sublabel: 'Written test',
      date: config.dateTest,
      icon: ClipboardCheck,
      accentClass: 'bg-[#1D4ED8] text-white',
    },
    {
      step: 3,
      label: 'Interviews',
      sublabel: 'Shortlisted',
      date: config.dateInterview,
      icon: MessageSquare,
      accentClass: 'bg-[#0E7C47] text-white',
    },
    {
      step: 4,
      label: 'Classes Start',
      sublabel: 'Session begins',
      date: config.dateClasses,
      icon: GraduationCap,
      accentClass: 'bg-gradient-to-br from-primary to-accent text-white',
    },
  ];

  const requiredDocs = [
    'Completed Admission Form (from PSM Office)',
    '4 recent passport-size photographs',
    'B-Form or Birth Certificate copy',
    'School Leaving Certificate',
    'Previous class academic transcript / result card',
  ];

  const openDetails = () => {
    triggerCloseCard(() => setDetailsOpen(true));
  };

  const backToAnnouncement = () => {
    triggerCloseDetails(() => onOpenCard());
  };

  const handleSaveAdmin = (e: FormEvent) => {
    e.preventDefault();
    const cleaned: AdmissionsConfig = {
      ...draft,
      heading: draft.heading.trim() || DEFAULT_ADMISSIONS_CONFIG.heading,
      session: draft.session.trim() || DEFAULT_ADMISSIONS_CONFIG.session,
      description: draft.description.trim() || DEFAULT_ADMISSIONS_CONFIG.description,
      classes: draft.classes.trim() || DEFAULT_ADMISSIONS_CONFIG.classes,
      streams: draft.streams.trim() || DEFAULT_ADMISSIONS_CONFIG.streams,
      dateApply: draft.dateApply.trim() || DEFAULT_ADMISSIONS_CONFIG.dateApply,
      dateTest: draft.dateTest.trim() || DEFAULT_ADMISSIONS_CONFIG.dateTest,
      dateInterview: draft.dateInterview.trim() || DEFAULT_ADMISSIONS_CONFIG.dateInterview,
      dateClasses: draft.dateClasses.trim() || DEFAULT_ADMISSIONS_CONFIG.dateClasses,
      contact: draft.contact.trim() || DEFAULT_ADMISSIONS_CONFIG.contact,
      logo: draft.logo.trim() || DEFAULT_ADMISSIONS_CONFIG.logo,
    };
    setConfig(cleaned);
    saveToStorage(ADMISSIONS_STORAGE_KEY, cleaned);
    setSaveNotice('Admissions settings saved locally.');
    setTimeout(() => {
      setAdminOpen(false);
      setSaveNotice('');
    }, 550);
  };

  const handleResetDefaults = () => {
    setDraft(DEFAULT_ADMISSIONS_CONFIG);
    setConfig(DEFAULT_ADMISSIONS_CONFIG);
    saveToStorage(ADMISSIONS_STORAGE_KEY, DEFAULT_ADMISSIONS_CONFIG);
    setSaveNotice('Defaults restored.');
  };

  return (
    <>
      {/* 1. Centered Admissions Announcement Card Popup */}
      {cardOpen && (
        <div
          id="admissions-popup-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="adm-card-heading"
          className={`${
            closingCard ? 'adm-overlay-close' : 'adm-overlay-open'
          } fixed inset-0 z-50 bg-[#091A32]/60 backdrop-blur-[4px] flex items-center justify-center p-3 sm:p-gutter-md overflow-y-auto`}
          onClick={(e) => {
            if (e.target === e.currentTarget) triggerCloseCard();
          }}
        >
          <article
            id="admissions-announcement-card"
            className={`${
              closingCard ? 'adm-card-close' : 'adm-card-open'
            } relative w-full max-w-[600px] my-auto bg-surface-container border border-outline rounded-[26px] shadow-[0_32px_80px_rgba(9,26,50,0.38)] overflow-hidden`}
          >
            {/* Ambient Soft Corner Glows */}
            <div
              className="pointer-events-none absolute -top-20 -right-16 w-56 h-56 rounded-full bg-accent/12 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-20 -left-16 w-56 h-56 rounded-full bg-[#1D4ED8]/10 blur-3xl"
              aria-hidden="true"
            />

            {/* Animated Institutional Top Shimmer Bar */}
            <div className="adm-bar-shimmer h-2 w-full" aria-hidden="true" />

            {/* Top-Right Close */}
            <button
              type="button"
              onClick={() => triggerCloseCard()}
              aria-label="Close Admission Announcement"
              className="absolute top-5 right-5 z-10 inline-flex items-center justify-center w-9 h-9 rounded-full border border-outline bg-surface text-on-surface hover:bg-primary hover:text-white hover:border-primary transition-all duration-250 hover:rotate-90 cursor-pointer shadow-sm"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative z-10 p-5 sm:p-7 flex flex-col gap-5">
              {/* Crest + School Name + Status */}
              <div className="adm-stagger-1 flex items-center gap-3.5 pr-10">
                <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
                  <div
                    className="psm-faculty-ring absolute inset-0 rounded-full p-[2px] bg-[conic-gradient(from_0deg,#0F294A,#0E7C47,#1D4ED8,#0F294A)]"
                    aria-hidden="true"
                  />
                  <div className="relative z-10 w-[50px] h-[50px] rounded-full bg-white p-1 flex items-center justify-center overflow-hidden shadow-sm">
                    <ResilientImage
                      src={config.logo}
                      alt="PSM Official Crest"
                      className="w-full h-full object-contain rounded-full"
                    />
                  </div>
                </div>
                <div className="flex flex-col items-start gap-1.5 min-w-0">
                  <span className="font-label text-[10.5px] sm:text-[11px] uppercase tracking-[0.9px] text-primary font-bold leading-snug">
                    MIR SHER MUHAMMAD KHAN TALPUR PUBLIC SCHOOL, MIRPURKHAS
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-label text-[10px] sm:text-[10.5px] uppercase tracking-[0.8px] font-semibold ${
                      status.isOpen
                        ? 'bg-accent/10 border-accent/35 text-accent'
                        : 'bg-amber-50 border-amber-300/80 text-amber-900'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        status.isOpen ? 'bg-accent animate-ping' : 'bg-amber-500'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{status.label}</span>
                  </span>
                </div>
              </div>

              {/* Heading + Simple Lead Text */}
              <div className="adm-stagger-2 flex flex-col gap-2">
                <div className="flex items-center gap-3">
                  <span
                    className="psm-soft-float inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-primary to-accent text-white shadow-md shrink-0"
                    aria-hidden="true"
                  >
                    <GraduationCap className="w-6 h-6" />
                  </span>
                  <h2
                    id="adm-card-heading"
                    className="font-display text-[30px] sm:text-[36px] leading-[1.02] tracking-[-0.6px] font-black uppercase text-on-surface"
                  >
                    {config.heading}
                  </h2>
                </div>
                <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                  {config.description}{' '}
                  <strong className="font-bold text-primary bg-primary/[0.07] px-2 py-0.5 rounded-md">
                    {config.classes}
                  </strong>
                  .
                </p>
                {!status.isOpen && (
                  <p className="flex items-center gap-1.5 font-body text-xs text-amber-900 bg-amber-50/80 border border-amber-200/80 rounded-xl px-3 py-2">
                    <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>
                      This session&apos;s schedule has concluded. View details below or call the
                      office for upcoming admissions guidance.
                    </span>
                  </p>
                )}
              </div>

              {/* Streams with Icons */}
              <div className="adm-stagger-3 flex flex-col gap-2">
                <span className="font-label text-[10px] uppercase tracking-[1px] text-on-surface-variant font-semibold">
                  AVAILABLE STREAMS (XI–XII)
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {streamTags.map((stream, i) => (
                    <span
                      key={stream}
                      style={{ animationDelay: `${180 + i * 65}ms` }}
                      className="adm-step-in inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface border border-outline hover:border-primary/40 hover:-translate-y-0.5 transition-all font-label text-[11px] font-bold uppercase tracking-[0.7px] text-on-surface shadow-xs"
                    >
                      {getStreamIcon(stream)}
                      <span>{stream}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Visual Step-by-Step Timeline for Important Dates */}
              <div className="adm-stagger-4 relative bg-surface border border-outline rounded-[20px] p-4 sm:p-5 flex flex-col gap-3.5 overflow-hidden">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-label text-[11px] uppercase tracking-[1px] text-primary font-bold">
                    <CalendarDays className="w-3.5 h-3.5 text-accent" />
                    <span>IMPORTANT DATES</span>
                  </span>
                  <span className="font-label text-[10px] uppercase tracking-[0.7px] text-on-surface-variant font-semibold">
                    Step 1 → Step 4
                  </span>
                </div>

                <div className="relative">
                  {/* Animated Connecting Progress Line (Desktop) */}
                  <div
                    className="psm-journey-flow hidden sm:block absolute top-5 left-8 right-8 h-0.5 rounded-full"
                    aria-hidden="true"
                  />

                  <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                    {scheduleSteps.map((item, idx) => {
                      const Icon = item.icon;
                      return (
                        <div
                          key={item.label}
                          style={{ animationDelay: `${220 + idx * 80}ms` }}
                          className="adm-step-in group flex flex-col items-start sm:items-center text-left sm:text-center gap-1.5 rounded-2xl bg-surface-container border border-outline/80 hover:border-[#1D4ED8]/50 hover:-translate-y-1 hover:shadow-md transition-all duration-300 p-3"
                        >
                          <div
                            className={`w-9 h-9 rounded-full ${item.accentClass} flex items-center justify-center shadow-sm transition-transform duration-300 group-hover:scale-110 ${
                              idx === 0 ? 'psm-node-pulse' : ''
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <span className="font-label text-[9.5px] uppercase tracking-[0.8px] text-on-surface-variant font-semibold mt-0.5">
                            {item.step}. {item.label}
                          </span>
                          <span className="font-display text-[13px] font-extrabold text-primary leading-tight">
                            {item.date}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Contact Row */}
              <div className="adm-stagger-5 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl bg-primary/[0.04] border border-primary/15 px-4 py-3">
                <div className="flex flex-col">
                  <span className="font-label text-[10px] uppercase tracking-[0.9px] text-on-surface-variant font-semibold">
                    CONTACT • ADMINISTRATION OFFICE
                  </span>
                  <span className="font-body text-[11px] text-on-surface-variant">
                    Mon – Sat • 8:00 AM – 2:00 PM
                  </span>
                </div>
                <a
                  href={telHref}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-surface-container border border-primary/20 hover:border-accent hover:text-accent font-label text-sm font-bold text-primary transition-all hover:scale-[1.03] shadow-xs"
                >
                  <Phone className="w-3.5 h-3.5 text-accent" />
                  <span>{config.contact}</span>
                </a>
              </div>

              {/* Action Buttons */}
              <div className="adm-stagger-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <button
                  type="button"
                  onClick={openDetails}
                  className="psm-cta-shine group flex-1 inline-flex items-center justify-center gap-2.5 bg-primary hover:bg-[#163B6B] text-on-primary rounded-full px-6 py-3 font-label text-label-lg shadow-[0_10px_24px_-8px_rgba(15,41,74,0.45)] transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                >
                  <span>Admission Details</span>
                  <span
                    className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-accent text-on-accent transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => triggerCloseCard()}
                  className="inline-flex items-center justify-center px-6 py-3 rounded-full border border-outline bg-surface text-on-surface font-label text-label-lg hover:bg-surface-variant transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </article>
        </div>
      )}

      {/* 2. Admission Details & Guidelines Modal */}
      {detailsOpen && (
        <div
          id="admissions-details-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="adm-details-title"
          className={`${
            closingDetails ? 'adm-overlay-close' : 'adm-overlay-open'
          } fixed inset-0 z-50 flex items-center justify-center bg-[#091A32]/60 backdrop-blur-[4px] p-3 sm:p-gutter-md`}
          onClick={(e) => {
            if (e.target === e.currentTarget) triggerCloseDetails();
          }}
        >
          <div
            className={`${
              closingDetails ? 'adm-card-close' : 'adm-card-open'
            } relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-surface-container border border-outline rounded-[26px] shadow-[0_32px_80px_rgba(9,26,50,0.38)]`}
          >
            <div className="adm-bar-shimmer h-2 w-full" aria-hidden="true" />

            <div className="p-5 sm:p-7 flex flex-col gap-5">
              <div className="adm-stagger-1 flex items-start justify-between gap-4 border-b border-outline pb-4">
                <div>
                  <span className="font-label text-[11px] uppercase tracking-[1px] text-accent font-bold block">
                    PSM ADMISSIONS INFORMATION
                  </span>
                  <h2
                    id="adm-details-title"
                    className="font-display text-[26px] sm:text-[32px] leading-[1.06] font-black uppercase text-on-surface mt-1"
                  >
                    Admission Details &amp; Guidelines
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => triggerCloseDetails()}
                  aria-label="Close Admission Details"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-outline bg-surface text-on-surface hover:bg-primary hover:text-white hover:border-primary transition-all duration-250 hover:rotate-90 shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-col gap-3">
                <div className="adm-stagger-2 bg-surface border border-outline rounded-2xl p-4 flex items-start gap-3 hover:border-primary/35 transition-colors">
                  <span className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <GraduationCap className="w-4.5 h-4.5" />
                  </span>
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-[11px] uppercase tracking-[0.8px] text-primary font-bold">
                      1. Eligibility &amp; Classes
                    </span>
                    <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                      Admissions are offered on merit from{' '}
                      <strong className="text-on-surface">{config.classes}</strong> across{' '}
                      {streamTags.join(', ')} streams, subject to seat availability and entry test
                      qualification.
                    </p>
                  </div>
                </div>

                <div className="adm-stagger-3 bg-surface border border-outline rounded-2xl p-4 flex items-start gap-3 hover:border-primary/35 transition-colors">
                  <span className="w-9 h-9 rounded-xl bg-accent/10 text-accent flex items-center justify-center shrink-0">
                    <FileText className="w-4.5 h-4.5" />
                  </span>
                  <div className="flex flex-col gap-2 w-full">
                    <span className="font-label text-[11px] uppercase tracking-[0.8px] text-primary font-bold">
                      2. Required Documents Checklist
                    </span>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {requiredDocs.map((doc) => (
                        <li
                          key={doc}
                          className="flex items-start gap-1.5 font-body text-xs sm:text-[13px] text-on-surface-variant leading-snug"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0 mt-0.5" />
                          <span>{doc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="adm-stagger-4 bg-surface border border-outline rounded-2xl p-4 flex items-start gap-3 hover:border-primary/35 transition-colors">
                  <span className="w-9 h-9 rounded-xl bg-[#1D4ED8]/10 text-[#1D4ED8] flex items-center justify-center shrink-0">
                    <MapPin className="w-4.5 h-4.5" />
                  </span>
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-[11px] uppercase tracking-[0.8px] text-primary font-bold">
                      3. Administration &amp; Campus Visit
                    </span>
                    <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                      Admission forms and prospectus are issued directly from the PSM Administration
                      Office, Mirpurkhas during working hours (8:00 AM – 2:00 PM). Call{' '}
                      <a
                        href={telHref}
                        className="font-semibold text-primary hover:text-accent underline underline-offset-2"
                      >
                        {config.contact}
                      </a>{' '}
                      or the Admissions Office at{' '}
                      <a
                        href="tel:+923337594174"
                        className="font-semibold text-primary hover:text-accent underline underline-offset-2"
                      >
                        +92 333 7594174
                      </a>
                      .
                    </p>
                  </div>
                </div>

                <div className="adm-stagger-5 bg-surface border border-outline rounded-2xl p-4 flex flex-col gap-3">
                  <span className="font-label text-[11px] uppercase tracking-[0.8px] text-primary font-bold">
                    4. Schedule Timeline ({config.session})
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {scheduleSteps.map((item) => (
                      <div
                        key={item.label}
                        className="rounded-xl bg-surface-container border border-outline/80 p-2.5"
                      >
                        <span className="font-label text-[9.5px] uppercase tracking-[0.7px] text-on-surface-variant font-semibold block">
                          {item.step}. {item.label}
                        </span>
                        <span className="font-display text-sm font-extrabold text-primary">
                          {item.date}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="adm-stagger-6 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-outline">
                <button
                  type="button"
                  onClick={backToAnnouncement}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-outline bg-surface text-on-surface font-label text-label-lg hover:bg-surface-variant transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Announcement</span>
                </button>
                <button
                  type="button"
                  onClick={() => triggerCloseDetails()}
                  className="psm-cta-shine inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-[#163B6B] transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Admin Settings Editor Modal */}
      {adminOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="adm-admin-title"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-primary/60 backdrop-blur-[2px] p-gutter-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAdminOpen(false);
          }}
        >
          <form
            onSubmit={handleSaveAdmin}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-surface-container border border-outline rounded-lg shadow-[0_24px_60px_rgba(13,13,13,0.3)] p-gutter-lg sm:p-gutter-xl flex flex-col gap-4"
          >
            <div className="flex items-start justify-between gap-4 border-b border-outline pb-3">
              <div>
                <span className="font-label text-label-sm uppercase text-accent block">
                  LOCAL CONFIGURATION
                </span>
                <h2
                  id="adm-admin-title"
                  className="font-display text-2xl font-extrabold uppercase text-on-surface mt-0.5"
                >
                  Admissions Announcement Settings
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setAdminOpen(false)}
                aria-label="Close settings"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-outline bg-surface text-on-surface hover:bg-surface-variant cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Heading
                </span>
                <input
                  type="text"
                  value={draft.heading}
                  onChange={(e) => setDraft({ ...draft, heading: e.target.value })}
                  className="px-3 py-2 rounded-md border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Session Label
                </span>
                <input
                  type="text"
                  value={draft.session}
                  onChange={(e) => setDraft({ ...draft, session: e.target.value })}
                  className="px-3 py-2 rounded-md border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Description Lead-in
                </span>
                <input
                  type="text"
                  value={draft.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  className="px-3 py-2 rounded-md border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Classes Offered
                </span>
                <input
                  type="text"
                  value={draft.classes}
                  onChange={(e) => setDraft({ ...draft, classes: e.target.value })}
                  className="px-3 py-2 rounded-md border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Contact Phone
                </span>
                <input
                  type="text"
                  value={draft.contact}
                  onChange={(e) => setDraft({ ...draft, contact: e.target.value })}
                  className="px-3 py-2 rounded-md border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Streams (comma-separated)
                </span>
                <input
                  type="text"
                  value={draft.streams}
                  onChange={(e) => setDraft({ ...draft, streams: e.target.value })}
                  className="px-3 py-2 rounded-md border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Last Date to Apply
                </span>
                <input
                  type="text"
                  value={draft.dateApply}
                  onChange={(e) => setDraft({ ...draft, dateApply: e.target.value })}
                  className="px-3 py-2 rounded-md border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Entry Test Date
                </span>
                <input
                  type="text"
                  value={draft.dateTest}
                  onChange={(e) => setDraft({ ...draft, dateTest: e.target.value })}
                  className="px-3 py-2 rounded-md border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Interview Date
                </span>
                <input
                  type="text"
                  value={draft.dateInterview}
                  onChange={(e) => setDraft({ ...draft, dateInterview: e.target.value })}
                  className="px-3 py-2 rounded-md border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Classes Start Date
                </span>
                <input
                  type="text"
                  value={draft.dateClasses}
                  onChange={(e) => setDraft({ ...draft, dateClasses: e.target.value })}
                  className="px-3 py-2 rounded-md border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Crest Logo URL
                </span>
                <input
                  type="url"
                  value={draft.logo}
                  onChange={(e) => setDraft({ ...draft, logo: e.target.value })}
                  className="px-3 py-2 rounded-md border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Display Frequency
                </span>
                <select
                  value={draft.frequency}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      frequency: e.target.value as AdmissionsConfig['frequency'],
                    })
                  }
                  className="px-3 py-2 rounded-md border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                >
                  <option value="session">Once per session</option>
                  <option value="always">Every visit</option>
                  <option value="manual">Manual trigger only</option>
                </select>
              </label>

              <div className="flex flex-col justify-end gap-2 pb-1">
                <label className="inline-flex items-center gap-2 font-body text-sm text-on-surface cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.enabled}
                    onChange={(e) => setDraft({ ...draft, enabled: e.target.checked })}
                    className="rounded border-outline text-primary"
                  />
                  <span>Announcement Enabled</span>
                </label>
                <label className="inline-flex items-center gap-2 font-body text-sm text-on-surface cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.verified}
                    onChange={(e) => setDraft({ ...draft, verified: e.target.checked })}
                    className="rounded border-outline text-primary"
                  />
                  <span>Verified Official Schedule</span>
                </label>
              </div>
            </div>

            {saveNotice && (
              <p className="font-label text-xs uppercase tracking-wider text-accent font-semibold">
                {saveNotice}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-outline">
              <button
                type="button"
                onClick={handleResetDefaults}
                className="px-4 py-2 rounded-full border border-outline bg-surface text-on-surface-variant hover:text-on-surface font-label text-xs uppercase tracking-wider font-semibold cursor-pointer"
              >
                Reset Defaults
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAdminOpen(false)}
                  className="px-5 py-2 rounded-full border border-outline bg-surface text-on-surface font-label text-label-lg hover:bg-surface-variant cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-primary text-on-primary font-label text-label-lg hover:opacity-95 cursor-pointer"
                >
                  Save &amp; Apply
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
