import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Briefcase,
  CheckCircle2,
  Clock,
  FileCheck2,
  GraduationCap,
  HeartHandshake,
  Mail,
  Phone,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import {
  AlumniRecord,
  PSM_PARENT_APP_URL,
  PSM_SCHOOL_INFO,
  saveToStorage,
} from '../data/psmData';
import { submitPublicInquiry } from '../utils/adminApi';
import type { VacancyRecord } from '../utils/adminAuthHelpers';
import { ScrollReveal } from './ScrollReveal';
import { lockBodyScroll, scrollToSectionId } from '../utils/scrollLock';

const ALUMNI_STORAGE_KEY = 'psm_alumni_registrations';
const INQUIRIES_STORAGE_KEY = 'psm_career_tender_inquiries';

interface InquiryRecord {
  id: string;
  kind: 'career' | 'tender';
  name: string;
  contact: string;
  departmentOrScope: string;
  note: string;
  submittedAt: string;
}

type InfoModalType = 'fees' | 'sef' | 'careers' | 'tenders' | null;

const FEE_OVERVIEW_TABS = [
  {
    id: 'day',
    label: 'Day Scholars',
    summary:
      'Monthly and term tuition schedules apply across Prep to Class XII, covering classroom instruction, science/computer labs, library access, and co-curricular activities.',
    points: [
      'Separate schedules for Primary, Elementary, Secondary (SSC), and Higher Secondary (HSSC).',
      'Fee challans are issued term-wise by the Accounts Office and mirrored in the Parent Mobile App.',
      'Confirm updated session schedules directly with the Accounts Office (+92 333 2684955).',
    ],
  },
  {
    id: 'boarders',
    label: 'Hostel Boarders',
    summary:
      'Residential scholars housed across PSM’s four hostels receive supervised accommodation, dining mess arrangements, evening prep support, and 24/7 campus dispensary access.',
    points: [
      'Includes residential wing oversight by dedicated Hostel Wardens and staff.',
      'Covers morning assembly, games hour, study hours, and medical dispensary coverage.',
      'Detailed boarding rules and dues schedules are provided during admission counseling.',
    ],
  },
  {
    id: 'concessions',
    label: 'Concessions & Aid',
    summary:
      'Institutional fee concessions and merit-based financial assistance help deserving families maintain uninterrupted education across academic sessions.',
    points: [
      'Sibling and need-based concession applications are reviewed on campus by the administration.',
      'SEF & SSESP merit scholarships support talented students from across Sindh.',
      'Attach relevant income/family documentation when visiting the Accounts & Scholarship Desk.',
    ],
  },
] as const;

interface CommunityPortalSectionProps {
  onOpenAdmissions: () => void;
  liveVacancies?: VacancyRecord[] | null;
}

export function CommunityPortalSection({
  onOpenAdmissions,
  liveVacancies,
}: CommunityPortalSectionProps) {
  const activeVacancies = (liveVacancies ?? []).filter((v) => v.active);
  const [feeTab, setFeeTab] = useState<'day' | 'boarders' | 'concessions'>('day');
  const [activeModal, setActiveModal] = useState<InfoModalType>(null);
  const [isClosingModal, setIsClosingModal] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  const [alumniList, setAlumniList] = useState<AlumniRecord[]>(() => {
    try {
      const raw = localStorage.getItem(ALUMNI_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [fullName, setFullName] = useState('');
  const [graduationYear, setGraduationYear] = useState('');
  const [streamOrHouse, setStreamOrHouse] = useState('');
  const [currentRole, setCurrentRole] = useState('');
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const [inquiries, setInquiries] = useState<InquiryRecord[]>(() => {
    try {
      const raw = localStorage.getItem(INQUIRIES_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [inqName, setInqName] = useState('');
  const [inqContact, setInqContact] = useState('');
  const [inqScope, setInqScope] = useState('');
  const [inqNote, setInqNote] = useState('');
  const [inqSaved, setInqSaved] = useState(false);

  const openModal = useCallback((type: Exclude<InfoModalType, null>) => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setIsClosingModal(false);
    setInqSaved(false);
    setActiveModal(type);
  }, []);

  const closeModal = useCallback(() => {
    if (!activeModal || isClosingModal) return;
    setIsClosingModal(true);
    closeTimerRef.current = window.setTimeout(() => {
      setActiveModal(null);
      setIsClosingModal(false);
      closeTimerRef.current = null;
    }, 220);
  }, [activeModal, isClosingModal]);

  useEffect(() => {
    if (!activeModal) return;
    const unlock = lockBodyScroll();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      unlock();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeModal, closeModal]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const handleAlumniSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !graduationYear.trim() || !emailOrPhone.trim()) return;

    const record: AlumniRecord = {
      id: `${Date.now()}`,
      fullName: fullName.trim(),
      graduationYear: graduationYear.trim(),
      streamOrHouse: streamOrHouse.trim() || 'PSM Graduate',
      currentRole: currentRole.trim() || 'Alumni Member',
      emailOrPhone: emailOrPhone.trim(),
      message: message.trim(),
      submittedAt: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };

    const next = [record, ...alumniList];
    setAlumniList(next);
    saveToStorage(ALUMNI_STORAGE_KEY, next);
    setFullName('');
    setGraduationYear('');
    setStreamOrHouse('');
    setCurrentRole('');
    setEmailOrPhone('');
    setMessage('');
    setSubmitted(true);
    window.setTimeout(() => setSubmitted(false), 5000);
  };

  const removeAlumni = (id: string) => {
    const next = alumniList.filter((item) => item.id !== id);
    setAlumniList(next);
    saveToStorage(ALUMNI_STORAGE_KEY, next);
  };

  const handleInquirySubmit = async (e: FormEvent, kind: 'career' | 'tender') => {
    e.preventDefault();
    if (!inqName.trim() || !inqContact.trim()) return;
    const entry: InquiryRecord = {
      id: `${Date.now()}`,
      kind,
      name: inqName.trim(),
      contact: inqContact.trim(),
      departmentOrScope:
        inqScope.trim() || (kind === 'career' ? 'General Faculty / Staff' : 'General Procurement'),
      note: inqNote.trim(),
      submittedAt: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };
    const next = [entry, ...inquiries];
    setInquiries(next);
    saveToStorage(INQUIRIES_STORAGE_KEY, next);
    const contactVal = inqContact.trim();
    const isEmail = contactVal.includes('@');
    try {
      await submitPublicInquiry({
        name: entry.name,
        email: isEmail ? contactVal : '',
        phone: isEmail ? '' : contactVal,
        subject: `${kind === 'career' ? 'Career Application' : 'Tender / Vendor'}: ${entry.departmentOrScope}`,
        message: entry.note || `${entry.departmentOrScope} inquiry submitted via Careers & Tenders portal.`,
      });
    } catch {
      // Kept in localStorage even if offline
    }
    setInqName('');
    setInqContact('');
    setInqScope('');
    setInqNote('');
    setInqSaved(true);
    window.setTimeout(() => setInqSaved(false), 4500);
  };

  const activeFeeData = FEE_OVERVIEW_TABS.find((t) => t.id === feeTab) ?? FEE_OVERVIEW_TABS[0];
  const careerInquiriesCount = inquiries.filter((i) => i.kind === 'career').length;
  const tenderInquiriesCount = inquiries.filter((i) => i.kind === 'tender').length;

  return (
    <section
      id="community-portal-section"
      aria-label="Fee Structure, Careers, Tenders and Alumni Network"
      className="px-4 md:px-8 py-12 lg:py-16 bg-surface min-h-[75vh]"
    >
      <div className="max-w-[1260px] mx-auto flex flex-col gap-12">
        {/* Hero Header */}
        <ScrollReveal
          variant="scale"
          className="relative overflow-hidden rounded-[28px] bg-primary text-on-primary p-7 sm:p-10 shadow-[0_24px_60px_-24px_rgba(15,41,74,0.48)]"
        >
          <div
            className="psm-glow-primary pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-accent/35 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="psm-glow-secondary pointer-events-none absolute -bottom-24 left-12 w-72 h-72 rounded-full bg-[#1D4ED8]/30 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="flex flex-col gap-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 font-label text-[11px] uppercase tracking-[1.2px] text-emerald-300 font-semibold">
                <HeartHandshake className="w-3.5 h-3.5" />
                <span>INSTITUTIONAL SERVICES &amp; COMMUNITY</span>
              </span>
              <h1 className="font-display text-display-xl-mobile sm:text-[44px] font-black leading-[1.02] tracking-[-0.8px] uppercase">
                Fees, Careers, Tenders &amp; Alumni
              </h1>
              <p className="font-body text-sm sm:text-base text-white/85 leading-relaxed">
                Complete on-site guide to fee schedules and SEF/SSESP scholarships, faculty and staff
                opportunities, procurement notices, and the PSM Alumni Network.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => scrollToSectionId('fees-scholarships')}
                className="ios-tap px-4 py-2 rounded-full bg-white/15 border border-white/25 text-white font-label text-xs uppercase tracking-[0.7px] font-semibold hover:bg-white/25 cursor-pointer"
              >
                Fees &amp; SEF
              </button>
              <button
                type="button"
                onClick={() => scrollToSectionId('careers-tenders')}
                className="ios-tap px-4 py-2 rounded-full bg-white/15 border border-white/25 text-white font-label text-xs uppercase tracking-[0.7px] font-semibold hover:bg-white/25 cursor-pointer"
              >
                Careers &amp; Tenders
              </button>
              <button
                type="button"
                onClick={() => scrollToSectionId('alumni-network')}
                className="ios-tap px-4 py-2 rounded-full bg-accent text-white font-label text-xs uppercase tracking-[0.7px] font-semibold hover:opacity-95 cursor-pointer"
              >
                Alumni
              </button>
            </div>
          </div>
        </ScrollReveal>

        {/* 1. FEE STRUCTURE, CONCESSIONS & SEF/SSESP */}
        <div id="fees-scholarships" className="scroll-mt-24 flex flex-col gap-6">
          <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm uppercase text-accent font-semibold">
                <Wallet className="w-3.5 h-3.5" />
                <span>ACCOUNTS &amp; FINANCIAL AID</span>
              </span>
              <h2 className="font-display text-headline-lg-mobile sm:text-[36px] font-black uppercase text-on-surface leading-tight">
                Fee Structure, Concessions &amp; Scholarships
              </h2>
            </div>

            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-surface-container border border-outline w-fit max-w-full overflow-x-auto no-scrollbar">
              {FEE_OVERVIEW_TABS.map((t) => {
                const active = feeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setFeeTab(t.id)}
                    className={`ios-tap shrink-0 px-3.5 py-1.5 rounded-full font-label text-xs font-semibold cursor-pointer ${
                      active
                        ? 'bg-primary text-white shadow-sm'
                        : 'text-on-surface-variant hover:text-primary'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </ScrollReveal>

          {/* Interactive Selected Fee Overview Panel */}
          <div
            key={activeFeeData.id}
            className="psm-faculty-card-in bg-surface-container border border-outline rounded-[26px] p-6 sm:p-7 flex flex-col lg:flex-row gap-6 justify-between items-start shadow-[0_14px_38px_-24px_rgba(15,41,74,0.18)]"
          >
            <div className="flex flex-col gap-2 max-w-xl">
              <span className="font-label text-[10.5px] uppercase tracking-[0.9px] text-[#1D4ED8] font-bold">
                SELECTED OVERVIEW • {activeFeeData.label}
              </span>
              <h3 className="font-display text-xl sm:text-2xl font-black uppercase text-on-surface">
                {activeFeeData.label} Fee Guide
              </h3>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                {activeFeeData.summary}
              </p>
            </div>
            <ul className="flex flex-col gap-2.5 flex-1 max-w-xl">
              {activeFeeData.points.map((pt, i) => (
                <li
                  key={pt}
                  style={{ animationDelay: `${i * 55}ms` }}
                  className="adm-step-in flex items-start gap-2.5 font-body text-xs sm:text-[13.5px] text-on-surface leading-relaxed"
                >
                  <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <ScrollReveal delayMs={40} variant="up">
              <article className="psm-notice-card psm-cta-shine h-full bg-surface-container border border-outline hover:border-primary/45 rounded-[24px] p-6 flex flex-col gap-3">
                <span className="w-11 h-11 rounded-2xl bg-primary/[0.08] text-primary inline-flex items-center justify-center">
                  <Wallet className="w-5 h-5" />
                </span>
                <span className="font-label text-[10.5px] uppercase tracking-[0.8px] text-[#1D4ED8] font-bold">
                  ACCOUNTS DESK
                </span>
                <h3 className="font-display text-xl font-extrabold uppercase text-on-surface">
                  Tuition &amp; Term Bills
                </h3>
                <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                  Request class-wise fee schedules for Day Scholars or Residential Boarders,
                  duplicate challans, and sibling concession criteria directly from the Accounts
                  Office.
                </p>
                <div className="mt-auto pt-3 border-t border-outline/80 flex flex-wrap items-center justify-between gap-2">
                  <a
                    href="tel:+923332684955"
                    className="inline-flex items-center gap-1.5 font-label text-xs font-bold text-primary hover:text-accent"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>+92 333 2684955</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => openModal('fees')}
                    className="inline-flex items-center gap-1 font-label text-xs uppercase tracking-[0.7px] font-bold text-[#1D4ED8] hover:text-accent cursor-pointer"
                  >
                    <span>Fee Checklist</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            </ScrollReveal>

            <ScrollReveal delayMs={120} variant="scale">
              <article className="psm-cta-shine relative overflow-hidden h-full bg-primary text-white rounded-[24px] p-6 flex flex-col gap-3 shadow-[0_20px_50px_-18px_rgba(15,41,74,0.48)]">
                <div
                  className="psm-glow-primary pointer-events-none absolute -top-10 -right-10 w-40 h-40 rounded-full bg-accent/35 blur-2xl"
                  aria-hidden="true"
                />
                <span className="relative z-10 w-11 h-11 rounded-2xl bg-white/10 border border-white/20 text-emerald-300 inline-flex items-center justify-center">
                  <Award className="w-5 h-5" />
                </span>
                <span className="relative z-10 font-label text-[10.5px] uppercase tracking-[0.8px] text-emerald-300 font-bold">
                  MERIT &amp; NEED-BASED AID
                </span>
                <h3 className="relative z-10 font-display text-xl font-extrabold uppercase">
                  SEF &amp; SSESP Scholarships
                </h3>
                <p className="relative z-10 font-body text-sm text-white/85 leading-relaxed">
                  In partnership with Sindh Education Foundation (SEF) and SSESP, talented students
                  from across Sindh receive sponsored education and residential campus support.
                </p>
                <div className="relative z-10 mt-auto pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2">
                  <a
                    href="tel:+923360130072"
                    className="font-label text-xs sm:text-[13px] font-bold text-white hover:text-emerald-300"
                  >
                    +92 336 0130072
                  </a>
                  <button
                    type="button"
                    onClick={() => openModal('sef')}
                    className="inline-flex items-center gap-1 font-label text-xs uppercase tracking-[0.7px] font-bold text-emerald-300 hover:text-white cursor-pointer"
                  >
                    <span>Program Info</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            </ScrollReveal>

            <ScrollReveal delayMs={200} variant="up">
              <article className="psm-notice-card psm-cta-shine h-full bg-surface-container border border-outline hover:border-accent/50 rounded-[24px] p-6 flex flex-col gap-3">
                <span className="w-11 h-11 rounded-2xl bg-accent/10 text-accent inline-flex items-center justify-center">
                  <Smartphone className="w-5 h-5" />
                </span>
                <span className="font-label text-[10.5px] uppercase tracking-[0.8px] text-accent font-bold">
                  DIGITAL FEE VOUCHERS
                </span>
                <h3 className="font-display text-xl font-extrabold uppercase text-on-surface">
                  View Vouchers on Mobile App
                </h3>
                <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                  Track monthly/term fee vouchers, payment status, attendance, and date sheets
                  directly inside the <strong>Public School Mirpurkhas</strong> Android app.
                </p>
                <div className="mt-auto pt-3 border-t border-outline/80 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={onOpenAdmissions}
                    className="font-label text-xs font-bold text-primary hover:text-accent cursor-pointer"
                  >
                    Admissions Schedule
                  </button>
                  <a
                    href={PSM_PARENT_APP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-label text-xs uppercase tracking-[0.8px] font-bold text-accent hover:text-primary"
                  >
                    <span>Google Play</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            </ScrollReveal>
          </div>
        </div>

        {/* 2. CAREERS & TENDERS */}
        <div id="careers-tenders" className="scroll-mt-24 flex flex-col gap-5">
          <ScrollReveal className="flex flex-col gap-1">
            <span className="inline-flex items-center gap-1.5 font-label text-label-sm uppercase text-[#1D4ED8] font-semibold">
              <Briefcase className="w-3.5 h-3.5" />
              <span>OPPORTUNITIES &amp; PROCUREMENT</span>
            </span>
            <h2 className="font-display text-headline-lg-mobile sm:text-[36px] font-black uppercase text-on-surface leading-tight">
              Careers &amp; Public Tenders
            </h2>
          </ScrollReveal>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ScrollReveal variant="left">
              <article className="psm-notice-card psm-cta-shine group h-full bg-surface-container border border-outline hover:border-primary/45 rounded-[26px] p-7 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="w-12 h-12 rounded-2xl bg-primary/[0.08] text-primary group-hover:bg-primary group-hover:text-white inline-flex items-center justify-center transition-colors">
                    <Briefcase className="w-5 h-5" />
                  </span>
                  <div className="flex items-center gap-2">
                    {activeVacancies.length > 0 && (
                      <span className="px-2.5 py-1 rounded-full bg-accent/15 text-accent font-label text-[10px] uppercase tracking-[0.7px] font-bold">
                        {activeVacancies.length} Open
                      </span>
                    )}
                    {careerInquiriesCount > 0 && (
                      <span className="px-2.5 py-1 rounded-full bg-primary/[0.08] text-primary font-label text-[10px] uppercase tracking-[0.7px] font-bold">
                        {careerInquiriesCount} Saved
                      </span>
                    )}
                    <span className="px-3 py-1 rounded-full bg-primary/[0.08] text-primary font-label text-[10px] uppercase tracking-[0.8px] font-bold">
                      Faculty &amp; Staff
                    </span>
                  </div>
                </div>
                <h3 className="font-display text-2xl sm:text-[28px] font-black uppercase text-on-surface leading-tight group-hover:text-primary transition-colors">
                  Careers &amp; Vacancies
                </h3>
                <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                  Join PSM across teaching and residential leadership roles including Lecturers,
                  Subject Specialists, EST/PST teachers, Hostel Wardens, and administrative staff.
                </p>
                {activeVacancies.length > 0 ? (
                  <div className="flex flex-col gap-2">
                    {activeVacancies.slice(0, 3).map((vac) => (
                      <div
                        key={vac.id}
                        className="rounded-xl bg-surface border border-outline px-3.5 py-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <span className="font-display text-xs font-extrabold text-primary block truncate">
                            {vac.title}
                          </span>
                          <span className="font-body text-[11px] text-on-surface-variant block truncate">
                            {vac.department} · {vac.wing} Wing · {vac.employmentType}
                          </span>
                        </div>
                        <span className="font-label text-[10px] font-bold text-accent whitespace-nowrap shrink-0">
                          {vac.deadline}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {['Lecturers', 'Subject Specialists', 'EST / PST', 'Hostel Wardens', 'Lab Staff'].map(
                      (role) => (
                        <span
                          key={role}
                          className="px-2.5 py-1 rounded-full bg-surface border border-outline font-label text-[11px] font-semibold text-on-surface-variant"
                        >
                          {role}
                        </span>
                      )
                    )}
                  </div>
                )}
                <ul className="flex flex-col gap-1.5 font-body text-xs sm:text-[13px] text-on-surface-variant">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
                    <span>Academic roles spanning 14 departments (Prep–XII)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
                    <span>Submit your inquiry directly to the Principal&apos;s Admin Desk</span>
                  </li>
                </ul>
                <div className="mt-auto pt-4 border-t border-outline flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => openModal('careers')}
                    className="ios-tap psm-cta-shine inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-white font-label text-xs uppercase tracking-[0.8px] font-bold hover:bg-[#163B6B] transition-colors cursor-pointer"
                  >
                    <span>Explore &amp; Register Interest</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href={`mailto:${PSM_SCHOOL_INFO.email}`}
                    className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-primary hover:text-accent"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email Principal&apos;s Office</span>
                  </a>
                </div>
              </article>
            </ScrollReveal>

            <ScrollReveal variant="right" delayMs={100}>
              <article className="psm-notice-card psm-cta-shine group h-full bg-surface-container border border-outline hover:border-accent/55 rounded-[26px] p-7 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="w-12 h-12 rounded-2xl bg-accent/10 text-accent group-hover:bg-accent group-hover:text-white inline-flex items-center justify-center transition-colors">
                    <FileCheck2 className="w-5 h-5" />
                  </span>
                  <div className="flex items-center gap-2">
                    {tenderInquiriesCount > 0 && (
                      <span className="px-2.5 py-1 rounded-full bg-primary/[0.08] text-primary font-label text-[10px] uppercase tracking-[0.7px] font-bold">
                        {tenderInquiriesCount} Saved
                      </span>
                    )}
                    <span className="px-3 py-1 rounded-full bg-accent/10 text-accent font-label text-[10px] uppercase tracking-[0.8px] font-bold">
                      Procurement
                    </span>
                  </div>
                </div>
                <h3 className="font-display text-2xl sm:text-[28px] font-black uppercase text-on-surface leading-tight group-hover:text-accent transition-colors">
                  Tenders &amp; Procurement
                </h3>
                <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                  Public procurement bids, laboratory upgrades, hostel maintenance, and campus
                  development notices are overseen transparently under the Board of Governors.
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {['Lab Equipment', 'Hostel Upkeep', 'IT Supplies', 'Campus Works'].map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-full bg-surface border border-outline font-label text-[11px] font-semibold text-on-surface-variant"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <ul className="flex flex-col gap-1.5 font-body text-xs sm:text-[13px] text-on-surface-variant">
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-accent shrink-0" />
                    <span>Supervised by BoG &amp; Finance Department representative</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-accent shrink-0" />
                    <span>Office hours: {PSM_SCHOOL_INFO.officeHours}</span>
                  </li>
                </ul>
                <div className="mt-auto pt-4 border-t border-outline flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => openModal('tenders')}
                    className="ios-tap psm-cta-shine inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-accent text-white font-label text-xs uppercase tracking-[0.8px] font-bold hover:opacity-95 transition-opacity cursor-pointer"
                  >
                    <span>Procurement Guide &amp; Inquiry</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href="tel:+923332684955"
                    className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-primary hover:text-accent"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>+92 333 2684955</span>
                  </a>
                </div>
              </article>
            </ScrollReveal>
          </div>
        </div>

        {/* 3. ALUMNI NETWORK */}
        <div
          id="alumni-network"
          className="scroll-mt-24 bg-surface-container border border-outline rounded-[28px] p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start shadow-[0_18px_50px_-30px_rgba(15,41,74,0.18)]"
        >
          <ScrollReveal variant="left" className="lg:col-span-5 flex flex-col gap-4">
            <span className="inline-flex items-center gap-1.5 font-label text-label-sm uppercase text-[#1D4ED8] font-semibold">
              <Users className="w-3.5 h-3.5" />
              <span>PROUD LEGACY SINCE 1980</span>
            </span>
            <h2 className="font-display text-headline-lg-mobile sm:text-[36px] font-black uppercase text-on-surface leading-[1.05]">
              PSM Alumni Network
            </h2>
            <p className="font-body text-sm text-on-surface-variant leading-relaxed">
              Over four decades, PSM Mirpurkhas graduates have excelled in medicine, engineering,
              civil services, technology, education, and entrepreneurship across Pakistan and
              abroad. Register here to stay connected with reunions and mentorship programs.
            </p>
            <div className="rounded-2xl bg-primary/[0.04] border border-primary/15 p-4 flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5" />
              </span>
              <div>
                <span className="font-display text-sm font-extrabold uppercase text-primary block">
                  Mentor Current Scholars
                </span>
                <span className="font-body text-xs text-on-surface-variant">
                  Support STREAM exhibitions, career talks, and Xcubator startups.
                </span>
              </div>
            </div>

            {alumniList.length > 0 && (
              <div className="flex flex-col gap-2 pt-2">
                <span className="font-label text-[10.5px] uppercase tracking-[0.8px] text-accent font-bold">
                  Saved Alumni Entries ({alumniList.length})
                </span>
                <div className="flex flex-col gap-2 max-h-52 overflow-y-auto pr-1">
                  {alumniList.map((a) => (
                    <div
                      key={a.id}
                      className="rounded-xl bg-surface border border-outline p-3 text-xs flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <strong className="text-primary font-display">{a.fullName}</strong>
                          <span className="font-label text-[10px] font-semibold text-accent">
                            Batch {a.graduationYear}
                          </span>
                        </div>
                        <span className="text-on-surface-variant block">
                          {a.currentRole} • {a.streamOrHouse}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeAlumni(a.id)}
                        aria-label={`Remove ${a.fullName}`}
                        className="text-on-surface-variant/60 hover:text-[#B3261E] p-1 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </ScrollReveal>

          <ScrollReveal variant="right" delayMs={90} className="lg:col-span-7">
            <form
              onSubmit={handleAlumniSubmit}
              className="bg-surface border border-outline rounded-[24px] p-5 sm:p-6 flex flex-col gap-4"
            >
              <span className="font-display text-lg font-extrabold uppercase text-primary">
                Alumni Connect Registration
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] uppercase font-semibold text-on-surface-variant">
                    Full Name *
                  </span>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="px-3.5 py-2.5 rounded-xl border border-outline bg-surface-container font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] uppercase font-semibold text-on-surface-variant">
                    Graduation / Passing Year *
                  </span>
                  <input
                    type="text"
                    required
                    value={graduationYear}
                    onChange={(e) => setGraduationYear(e.target.value)}
                    placeholder="e.g., 2018"
                    className="px-3.5 py-2.5 rounded-xl border border-outline bg-surface-container font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] uppercase font-semibold text-on-surface-variant">
                    Stream / Hostel House
                  </span>
                  <input
                    type="text"
                    value={streamOrHouse}
                    onChange={(e) => setStreamOrHouse(e.target.value)}
                    placeholder="e.g., Pre-Engineering / Mir Achan"
                    className="px-3.5 py-2.5 rounded-xl border border-outline bg-surface-container font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] uppercase font-semibold text-on-surface-variant">
                    Profession / University
                  </span>
                  <input
                    type="text"
                    value={currentRole}
                    onChange={(e) => setCurrentRole(e.target.value)}
                    placeholder="e.g., Software Engineer / MBBS Student"
                    className="px-3.5 py-2.5 rounded-xl border border-outline bg-surface-container font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </label>

                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="font-label text-[11px] uppercase font-semibold text-on-surface-variant">
                    Email or Phone Number *
                  </span>
                  <input
                    type="text"
                    required
                    value={emailOrPhone}
                    onChange={(e) => setEmailOrPhone(e.target.value)}
                    placeholder="name@example.com or +92 3XX XXXXXXX"
                    className="px-3.5 py-2.5 rounded-xl border border-outline bg-surface-container font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </label>

                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="font-label text-[11px] uppercase font-semibold text-on-surface-variant">
                    Message / Mentorship Interest
                  </span>
                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share a favorite PSM memory or how you'd like to connect..."
                    className="px-3.5 py-2.5 rounded-xl border border-outline bg-surface-container font-body text-sm text-on-surface focus:outline-none focus:border-primary resize-none"
                  />
                </label>
              </div>

              {submitted && (
                <div className="adm-step-in inline-flex items-center gap-2 rounded-xl bg-accent/10 border border-accent/30 px-3.5 py-2.5 font-label text-xs font-semibold text-accent">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Thank you! Your alumni registration has been saved in this browser.</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="font-label text-xs text-on-surface-variant">
                  Saved locally in your browser
                </span>
                <button
                  type="submit"
                  className="ios-tap psm-cta-shine px-6 py-2.5 rounded-full bg-primary text-white font-label text-xs uppercase tracking-[0.8px] font-bold hover:bg-[#163B6B] transition-colors cursor-pointer"
                >
                  Join Alumni List
                </button>
              </div>
            </form>
          </ScrollReveal>
        </div>
      </div>

      {/* Portaled Interactive Modal for Fees, SEF/SSESP, Careers & Tenders */}
      {activeModal &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="psm-community-modal-title"
            onClick={closeModal}
            className={`fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6 bg-[#091A32]/65 backdrop-blur-sm ${
              isClosingModal ? 'adm-overlay-close' : 'adm-overlay-open'
            }`}
          >
            <div
              key={activeModal}
              onClick={(e) => e.stopPropagation()}
              className={`relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[26px] bg-surface-container border border-outline shadow-[0_32px_90px_-24px_rgba(9,26,50,0.6)] flex flex-col ${
                isClosingModal ? 'adm-card-close' : 'adm-card-open'
              }`}
            >
              <div className="adm-bar-shimmer h-1.5 w-full shrink-0" aria-hidden="true" />

              <div className="p-5 sm:p-7 pb-4 border-b border-outline/80 flex items-start justify-between gap-3">
                <div className="flex flex-col gap-1.5">
                  <span className="font-label text-[10.5px] uppercase tracking-[0.9px] text-accent font-bold">
                    {activeModal === 'fees' && 'ACCOUNTS & FEE CONCESSIONS'}
                    {activeModal === 'sef' && 'SCHOLARSHIP CELL • SEF & SSESP'}
                    {activeModal === 'careers' && 'HUMAN RESOURCES & FACULTY'}
                    {activeModal === 'tenders' && 'PROCUREMENT & GOVERNANCE'}
                  </span>
                  <h3
                    id="psm-community-modal-title"
                    className="font-display text-2xl sm:text-[26px] font-black uppercase text-on-surface leading-tight"
                  >
                    {activeModal === 'fees' && 'Fee Structure & Concession Checklist'}
                    {activeModal === 'sef' && 'SEF & SSESP Scholarship Program'}
                    {activeModal === 'careers' && 'Careers & Faculty Inquiry'}
                    {activeModal === 'tenders' && 'Tenders & Vendor Registration'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Close modal"
                  className="ios-tap shrink-0 w-9 h-9 rounded-full bg-surface border border-outline text-on-surface-variant hover:text-primary hover:border-primary flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 sm:p-7 flex flex-col gap-5">
                {activeModal === 'fees' && (
                  <>
                    <div className="rounded-2xl bg-surface border border-outline p-4 sm:p-5 flex flex-col gap-3">
                      <span className="inline-flex items-center gap-1.5 font-label text-[11px] uppercase tracking-[0.9px] text-primary font-bold">
                        <Sparkles className="w-3.5 h-3.5 text-accent" />
                        <span>What to Bring to the Accounts Desk</span>
                      </span>
                      <ul className="flex flex-col gap-2 text-xs sm:text-[13.5px] font-body text-on-surface-variant">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                          <span>Student name, class, section, and enrollment number.</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                          <span>Previous paid challan receipt (if requesting adjustment or duplicate bill).</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                          <span>Supporting income/sibling documents for concession applications.</span>
                        </li>
                      </ul>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-primary/[0.04] border border-primary/20 p-4">
                      <div>
                        <span className="font-label text-[10px] uppercase tracking-[0.8px] text-primary font-bold block">
                          Accounts &amp; Admin Desk
                        </span>
                        <span className="font-body text-xs text-on-surface-variant">
                          Office Hours: {PSM_SCHOOL_INFO.officeHours}
                        </span>
                      </div>
                      <a
                        href="tel:+923332684955"
                        className="ios-tap inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-accent text-white font-label text-xs font-bold"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>+92 333 2684955</span>
                      </a>
                    </div>
                  </>
                )}

                {activeModal === 'sef' && (
                  <>
                    <p className="font-body text-sm text-on-surface leading-relaxed">
                      Mir Sher Muhammad Khan Talpur Public School hosts meritorious scholars from
                      districts across Sindh through Sindh Education Foundation (SEF) and SSESP
                      partnerships, offering structured academics and hostel residency.
                    </p>
                    <div className="rounded-2xl bg-surface border border-outline p-4 sm:p-5 flex flex-col gap-2.5 text-xs sm:text-[13.5px] font-body text-on-surface-variant">
                      <span className="font-label text-[11px] uppercase tracking-[0.9px] text-primary font-bold">
                        Key Scholarship Highlights
                      </span>
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                        <span>Merit selection governed jointly with SEF &amp; SSESP guidelines.</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                        <span>Academic mentoring, lab access, and residential hostel supervision.</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                        <span>Focal Person: Prof. Engr. Jugal Kumar.</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-primary/[0.04] border border-primary/20 p-4">
                      <span className="font-body text-xs sm:text-[13px] font-semibold text-on-surface">
                        Direct SEF &amp; SSESP Focal Person Desk
                      </span>
                      <a
                        href="tel:+923360130072"
                        className="ios-tap inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-accent text-white font-label text-xs font-bold"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>+92 336 0130072</span>
                      </a>
                    </div>
                  </>
                )}

                {(activeModal === 'careers' || activeModal === 'tenders') && (
                  <>
                    <div className="rounded-2xl bg-surface border border-outline p-4 text-xs sm:text-[13px] font-body text-on-surface-variant leading-relaxed">
                      {activeModal === 'careers'
                        ? 'Save your teaching or staff inquiry locally below, or reach the Principal’s Office directly for current recruitment cycles.'
                        : 'Procurement and vendor bids are overseen under the Board of Governors and Finance Department representative. Save a vendor note below or call the office.'}
                    </div>

                    <form
                      onSubmit={(e) =>
                        handleInquirySubmit(e, activeModal === 'careers' ? 'career' : 'tender')
                      }
                      className="flex flex-col gap-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          required
                          value={inqName}
                          onChange={(e) => setInqName(e.target.value)}
                          placeholder={activeModal === 'careers' ? 'Your Full Name *' : 'Company / Vendor Name *'}
                          className="px-3.5 py-2.5 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                        />
                        <input
                          type="text"
                          required
                          value={inqContact}
                          onChange={(e) => setInqContact(e.target.value)}
                          placeholder="Phone or Email *"
                          className="px-3.5 py-2.5 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                        />
                      </div>
                      <input
                        type="text"
                        value={inqScope}
                        onChange={(e) => setInqScope(e.target.value)}
                        placeholder={
                          activeModal === 'careers'
                            ? 'Subject / Role (e.g., Physics Lecturer, Warden)'
                            : 'Category (e.g., Lab Equipment, IT, Maintenance)'
                        }
                        className="px-3.5 py-2.5 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                      />
                      <textarea
                        rows={3}
                        value={inqNote}
                        onChange={(e) => setInqNote(e.target.value)}
                        placeholder="Brief qualifications, experience, or tender inquiry..."
                        className="px-3.5 py-2.5 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary resize-none"
                      />

                      {inqSaved && (
                        <div className="adm-step-in inline-flex items-center gap-2 rounded-xl bg-accent/10 border border-accent/30 px-3.5 py-2 font-label text-xs font-semibold text-accent">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>Saved locally in this browser!</span>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <a
                          href={
                            activeModal === 'careers'
                              ? `mailto:${PSM_SCHOOL_INFO.email}`
                              : 'tel:+923332684955'
                          }
                          className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-primary hover:text-accent"
                        >
                          {activeModal === 'careers' ? (
                            <>
                              <Mail className="w-3.5 h-3.5" />
                              <span>Email Principal&apos;s Office</span>
                            </>
                          ) : (
                            <>
                              <Phone className="w-3.5 h-3.5" />
                              <span>Call +92 333 2684955</span>
                            </>
                          )}
                        </a>
                        <button
                          type="submit"
                          className="ios-tap psm-cta-shine px-5 py-2 rounded-full bg-primary text-white font-label text-xs uppercase tracking-[0.8px] font-bold cursor-pointer"
                        >
                          Save Inquiry
                        </button>
                      </div>
                    </form>
                  </>
                )}
              </div>

              <div className="p-4 sm:px-7 bg-surface border-t border-outline flex items-center justify-between gap-3">
                <span className="font-label text-[11px] font-semibold text-on-surface-variant">
                  PSM Mirpurkhas • On-site Hub
                </span>
                <button
                  type="button"
                  onClick={closeModal}
                  className="ios-tap px-4 py-1.5 rounded-full bg-primary text-white font-label text-xs font-bold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
