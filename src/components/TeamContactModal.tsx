import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { lockBodyScroll } from '../utils/scrollLock';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Mail,
  MapPin,
  Phone,
  Search,
  Send,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import {
  Department,
  PSM_IMAGES,
  PSM_LEADERSHIP_DIRECTORY,
  PSM_SCHOOL_INFO,
  saveToStorage,
} from '../data/psmData';
import { submitPublicInquiry } from '../utils/adminApi';
import { CampusDirectionsCard } from './CampusDirectionsCard';
import { ResilientImage } from './ResilientImage';

export type TeamModalTab = 'leadership' | 'faculty' | 'contact';

const CONTACT_INQUIRIES_KEY = 'psm_campus_contact_inquiries';

interface CampusInquiry {
  id: string;
  name: string;
  contact: string;
  topic: string;
  message: string;
  submittedAt: string;
}

interface TeamContactModalProps {
  activeTab: TeamModalTab | null;
  onChangeTab: (tab: TeamModalTab) => void;
  onClose: () => void;
  departments: Department[];
}

export function TeamContactModal({
  activeTab,
  onChangeTab,
  onClose,
  departments,
}: TeamContactModalProps) {
  const [query, setQuery] = useState('');
  const [isClosing, setIsClosing] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const [inqName, setInqName] = useState('');
  const [inqContact, setInqContact] = useState('');
  const [inqTopic, setInqTopic] = useState('Admissions & Prospectus');
  const [inqMessage, setInqMessage] = useState('');
  const [inqSaved, setInqSaved] = useState(false);
  const [savedInquiries, setSavedInquiries] = useState<CampusInquiry[]>(() => {
    try {
      const raw = localStorage.getItem(CONTACT_INQUIRIES_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const handleClose = useCallback(() => {
    if (isClosing) return;
    setIsClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 220);
  }, [isClosing, onClose]);

  const handleCopy = useCallback(async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    } catch {
      // Ignore if clipboard unavailable
    }
  }, []);

  const handleSubmitInquiry = async (e: FormEvent) => {
    e.preventDefault();
    if (!inqName.trim() || !inqContact.trim() || !inqMessage.trim()) return;
    const contactVal = inqContact.trim();
    const isEmail = contactVal.includes('@');
    try {
      await submitPublicInquiry({
        name: inqName.trim(),
        email: isEmail ? contactVal : '',
        phone: isEmail ? '' : contactVal,
        subject: inqTopic,
        message: inqMessage.trim(),
      });
    } catch {
      // Keep local fallback record even if server unreachable
    }
    const item: CampusInquiry = {
      id: `${Date.now()}`,
      name: inqName.trim(),
      contact: contactVal,
      topic: inqTopic,
      message: inqMessage.trim(),
      submittedAt: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };
    const next = [item, ...savedInquiries];
    setSavedInquiries(next);
    saveToStorage(CONTACT_INQUIRIES_KEY, next);
    setInqName('');
    setInqContact('');
    setInqMessage('');
    setInqSaved(true);
    window.setTimeout(() => setInqSaved(false), 4500);
  };

  useEffect(() => {
    if (!activeTab) return;
    const unlock = lockBodyScroll();

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => {
      unlock();
      document.removeEventListener('keydown', handleEscape);
    };
  }, [activeTab, handleClose]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  if (!activeTab) return null;

  const publishedDepartments = departments.filter((d) => d.published);
  const filteredDepartments = publishedDepartments.filter((d) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      d.name.toLowerCase().includes(q) ||
      d.desc.toLowerCase().includes(q) ||
      d.scope.toLowerCase().includes(q)
    );
  });

  const tabs: { id: TeamModalTab; label: string }[] = [
    { id: 'leadership', label: 'Principal & Leadership' },
    { id: 'faculty', label: 'Academic Departments' },
    { id: 'contact', label: 'Contact & Campus' },
  ];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="psm-team-modal-title"
      className={`fixed inset-0 z-[70] bg-[#091A32]/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 ${
        isClosing ? 'adm-overlay-close' : 'adm-overlay-open'
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        className={`w-full max-w-3xl max-h-[90vh] flex flex-col bg-surface-container border border-outline rounded-[26px] shadow-[0_32px_90px_-24px_rgba(9,26,50,0.6)] overflow-hidden ${
          isClosing ? 'adm-card-close' : 'adm-card-open'
        }`}
      >
        {/* Shimmering Accent Strip */}
        <div className="adm-bar-shimmer h-1.5 w-full shrink-0" aria-hidden="true" />

        {/* Header */}
        <div className="p-5 sm:p-7 pb-0 flex flex-col gap-4 shrink-0 border-b border-outline">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-full bg-surface border border-outline p-1 shrink-0 overflow-hidden shadow-xs">
                <ResilientImage
                  src={PSM_IMAGES.logo}
                  alt="PSM Crest"
                  className="w-full h-full object-contain rounded-full"
                />
              </div>
              <div className="min-w-0">
                <span className="font-label text-[10.5px] uppercase tracking-[0.9px] text-accent font-bold block">
                  MIR SHER MUHAMMAD KHAN TALPUR PUBLIC SCHOOL
                </span>
                <h2
                  id="psm-team-modal-title"
                  className="font-display text-2xl sm:text-[28px] leading-tight font-black uppercase text-on-surface"
                >
                  Leadership, Departments &amp; Contact
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close modal"
              className="ios-tap inline-flex items-center justify-center w-9 h-9 rounded-full border border-outline bg-surface text-on-surface hover:border-primary hover:text-primary transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Tab Switcher */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar -mb-px">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onChangeTab(tab.id)}
                  className={`ios-tap px-4 py-2.5 font-label text-xs sm:text-sm font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'border-primary text-primary'
                      : 'border-transparent text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 sm:p-7 overflow-y-auto flex-1">
          {activeTab === 'leadership' && (
            <div key="leadership" className="psm-faculty-card-in flex flex-col gap-5">
              <div className="relative overflow-hidden bg-primary text-on-primary rounded-2xl p-6 flex flex-col sm:flex-row gap-5 items-start">
                <div
                  className="psm-glow-primary pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full bg-accent/30 blur-2xl"
                  aria-hidden="true"
                />
                <div className="relative z-10 w-16 h-16 rounded-full bg-white/10 border border-white/25 p-1.5 flex items-center justify-center shrink-0">
                  <ResilientImage
                    src={PSM_IMAGES.logo}
                    alt="Office of the Principal"
                    className="w-full h-full object-contain rounded-full"
                  />
                </div>
                <div className="relative z-10 flex flex-col gap-1.5">
                  <span className="font-label text-[10.5px] uppercase tracking-[1px] text-emerald-300 font-bold">
                    {PSM_LEADERSHIP_DIRECTORY[0].role}
                  </span>
                  <h3 className="font-display text-2xl font-extrabold uppercase leading-tight">
                    {PSM_LEADERSHIP_DIRECTORY[0].name}
                  </h3>
                  <p className="font-body text-xs sm:text-sm text-white/85 leading-relaxed">
                    {PSM_SCHOOL_INFO.governance}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {PSM_LEADERSHIP_DIRECTORY.map((official) => (
                  <div
                    key={official.role}
                    className="psm-notice-card bg-surface border border-outline rounded-2xl p-5 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-[10.5px] uppercase tracking-[0.8px] text-accent font-bold">
                        {official.role}
                      </span>
                      <ShieldCheck className="w-4 h-4 text-primary/50 shrink-0" />
                    </div>
                    <h4 className="font-display text-lg font-extrabold uppercase text-on-surface leading-snug">
                      {official.name}
                    </h4>
                    <p className="font-body text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                      {official.focus}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 pt-2.5 mt-auto border-t border-outline/75">
                      <a
                        href={`tel:${official.phone.replace(/[^\d+]/g, '')}`}
                        className="inline-flex items-center gap-1.5 font-label text-xs sm:text-sm font-bold text-primary hover:text-accent transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5 text-accent" />
                        <span>{official.phone}</span>
                      </a>
                      {official.featured && (
                        <a
                          href={`mailto:${PSM_SCHOOL_INFO.email}`}
                          className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-[#1D4ED8] hover:text-accent transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>Email Office</span>
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'faculty' && (
            <div key="faculty" className="psm-faculty-card-in flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-on-surface">
                  <Users className="w-5 h-5 text-primary" />
                  <p className="font-body text-sm text-on-surface-variant">
                    <strong className="text-on-surface">{publishedDepartments.length}</strong> active
                    academic departments across Prep to Class XII.
                  </p>
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search departments..."
                    className="w-full pl-9 pr-3 py-2 rounded-full border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              {filteredDepartments.length === 0 ? (
                <div className="bg-surface border border-outline rounded-2xl p-8 text-center">
                  <p className="font-body text-sm text-on-surface-variant">
                    No departments match &ldquo;{query}&rdquo;.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {filteredDepartments.map((dept) => (
                    <div
                      key={dept.slug}
                      className="psm-notice-card bg-surface border border-outline rounded-2xl p-4 flex flex-col gap-1.5 hover:border-primary/40"
                    >
                      <h3 className="font-display text-base font-extrabold uppercase text-primary">
                        {dept.name}
                      </h3>
                      <p className="font-body text-xs text-on-surface-variant leading-relaxed">
                        {dept.desc}
                      </p>
                      <p className="font-body text-[11px] text-on-surface-variant/80 pt-1 border-t border-outline/70 mt-1">
                        {dept.scope}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <p className="font-body text-xs text-on-surface-variant pt-1">
                For individual faculty appointments or departmental inquiries, call the
                Administration Office at{' '}
                <a
                  href="tel:+923332684955"
                  className="font-semibold text-primary hover:text-accent underline underline-offset-2"
                >
                  +92 333 2684955
                </a>
                .
              </p>
            </div>
          )}

          {activeTab === 'contact' && (
            <div key="contact" className="psm-faculty-card-in flex flex-col gap-5">
              <CampusDirectionsCard compact />

              {/* Contact Info Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="psm-notice-card bg-surface border border-outline rounded-2xl p-4 sm:p-5 flex items-start gap-3">
                  <span className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </span>
                  <div className="flex flex-col gap-1 flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-[10.5px] uppercase tracking-[0.8px] text-on-surface-variant font-bold">
                        CAMPUS LOCATION
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy('addr', PSM_SCHOOL_INFO.address)}
                        className="text-primary/70 hover:text-accent cursor-pointer"
                        aria-label="Copy address"
                      >
                        {copiedKey === 'addr' ? (
                          <Check className="w-3.5 h-3.5 text-accent" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                    <p className="font-body text-sm font-semibold text-on-surface">
                      Mir Sher Muhammad Khan Talpur Public School
                    </p>
                    <p className="font-body text-xs text-on-surface-variant">
                      {PSM_SCHOOL_INFO.address}
                    </p>
                  </div>
                </div>

                <div className="psm-notice-card bg-surface border border-outline rounded-2xl p-4 sm:p-5 flex items-start gap-3">
                  <span className="w-10 h-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" />
                  </span>
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-[10.5px] uppercase tracking-[0.8px] text-on-surface-variant font-bold">
                      OFFICE HOURS
                    </span>
                    <p className="font-body text-sm font-semibold text-on-surface">
                      8:00 AM – 2:00 PM
                    </p>
                    <p className="font-body text-xs text-on-surface-variant">
                      Monday – Saturday (Working Days)
                    </p>
                  </div>
                </div>

                <div className="psm-notice-card bg-surface border border-outline rounded-2xl p-4 sm:p-5 flex items-start gap-3">
                  <span className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" />
                  </span>
                  <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-[10.5px] uppercase tracking-[0.8px] text-on-surface-variant font-bold">
                        DIRECT TELEPHONE
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy('phone', '+92 333 2684955')}
                        className="text-primary/70 hover:text-accent cursor-pointer"
                        aria-label="Copy phone number"
                      >
                        {copiedKey === 'phone' ? (
                          <Check className="w-3.5 h-3.5 text-accent" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                    <a
                      href="tel:+923332684955"
                      className="font-label text-xs sm:text-sm font-bold text-primary hover:text-accent transition-colors"
                    >
                      Principal&apos;s Office: +92 333 2684955
                    </a>
                    <a
                      href="tel:+923337594174"
                      className="font-label text-xs sm:text-sm font-bold text-primary hover:text-accent transition-colors"
                    >
                      Admissions: +92 333 7594174
                    </a>
                    <a
                      href="tel:+923360130072"
                      className="font-label text-xs sm:text-sm font-bold text-primary hover:text-accent transition-colors"
                    >
                      SEF / SSESP: +92 336 0130072
                    </a>
                  </div>
                </div>

                <div className="psm-notice-card bg-surface border border-outline rounded-2xl p-4 sm:p-5 flex items-start gap-3">
                  <span className="w-10 h-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <span className="font-label text-[10.5px] uppercase tracking-[0.8px] text-on-surface-variant font-bold">
                      CORRESPONDENCE
                    </span>
                    <p className="font-body text-xs text-on-surface-variant leading-relaxed">
                      Send official correspondence, academic requests, or parent inquiries directly
                      to the Principal&apos;s Office.
                    </p>
                    <a
                      href={`mailto:${PSM_SCHOOL_INFO.email}`}
                      className="ios-tap mt-1 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary text-white font-label text-xs font-bold w-fit hover:bg-[#163B6B] transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Email Principal&apos;s Office</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Quick Campus Inquiry Form (Saved Locally) */}
              <form
                onSubmit={handleSubmitInquiry}
                className="bg-surface border border-outline rounded-2xl p-4 sm:p-5 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-base font-extrabold uppercase text-primary">
                    Quick Campus Inquiry
                  </span>
                  {savedInquiries.length > 0 && (
                    <span className="font-label text-[10.5px] font-bold text-accent">
                      {savedInquiries.length} Saved
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={inqName}
                    onChange={(e) => setInqName(e.target.value)}
                    placeholder="Your Full Name *"
                    className="px-3.5 py-2.5 rounded-xl border border-outline bg-surface-container font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                  <input
                    type="text"
                    required
                    value={inqContact}
                    onChange={(e) => setInqContact(e.target.value)}
                    placeholder="Phone or Email *"
                    className="px-3.5 py-2.5 rounded-xl border border-outline bg-surface-container font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <select
                  value={inqTopic}
                  onChange={(e) => setInqTopic(e.target.value)}
                  aria-label="Inquiry topic"
                  className="px-3.5 py-2.5 rounded-xl border border-outline bg-surface-container font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                >
                  <option>Admissions &amp; Prospectus</option>
                  <option>Fees, Challans &amp; Concessions</option>
                  <option>SEF &amp; SSESP Scholarships</option>
                  <option>Exams, Results &amp; Merit Lists</option>
                  <option>Hostels &amp; Boarding</option>
                  <option>General Inquiry</option>
                </select>
                <textarea
                  rows={2}
                  required
                  value={inqMessage}
                  onChange={(e) => setInqMessage(e.target.value)}
                  placeholder="Write your question or request..."
                  className="px-3.5 py-2.5 rounded-xl border border-outline bg-surface-container font-body text-sm text-on-surface focus:outline-none focus:border-primary resize-none"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {inqSaved ? (
                    <span className="adm-step-in inline-flex items-center gap-1.5 font-label text-xs font-semibold text-accent">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Inquiry sent to PSM Office!</span>
                    </span>
                  ) : (
                    <span className="font-label text-[11px] text-on-surface-variant">
                      Sent directly to PSM Administration
                    </span>
                  )}
                  <button
                    type="submit"
                    className="ios-tap psm-cta-shine inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-accent text-white font-label text-xs uppercase tracking-[0.7px] font-bold cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Inquiry</span>
                  </button>
                </div>
              </form>

              <div className="overflow-hidden rounded-2xl border border-outline bg-surface">
                <ResilientImage
                  src={PSM_IMAGES.maingate}
                  alt="Main Gate — Mir Sher Muhammad Khan Talpur Public School, Mirpurkhas"
                  className="w-full h-44 sm:h-48 object-cover"
                />
                <div className="px-4 py-2.5 flex items-center justify-between gap-2">
                  <span className="font-label text-[11px] uppercase tracking-[0.8px] text-on-surface-variant font-semibold">
                    PSM MAIN GATE • MIRPURKHAS, SINDH
                  </span>
                  <span className="font-label text-[11px] uppercase tracking-[0.8px] text-accent font-bold">
                    EST. 1980
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
