import { FormEvent, useState } from 'react';
import { Clock, Home, Instagram, Phone, X } from 'lucide-react';
import {
  DEFAULT_FOOTER_CONFIG,
  FooterConfig,
  PSM_IMAGES,
  loadFromStorage,
  saveToStorage,
} from '../data/psmData';
import { NavSectionId } from './Header';
import { ResilientImage } from './ResilientImage';

interface FooterProps {
  onNavigateSection: (sectionId: NavSectionId) => void;
  onOpenAdmissions: () => void;
  onOpenTeamModal: (tab: 'leadership' | 'faculty' | 'contact') => void;
}

const FOOTER_STORAGE_KEY = 'psm_footer_config';

export function Footer({ onNavigateSection, onOpenAdmissions, onOpenTeamModal }: FooterProps) {
  const [config, setConfig] = useState<FooterConfig>(() =>
    loadFromStorage(FOOTER_STORAGE_KEY, DEFAULT_FOOTER_CONFIG)
  );
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );
  const [legalType, setLegalType] = useState<'privacy' | 'terms' | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [draft, setDraft] = useState<FooterConfig>(config);

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!trimmed) {
      setFeedback({ type: 'error', message: 'Please enter your email address.' });
      return;
    }
    if (!emailRegex.test(trimmed)) {
      setFeedback({
        type: 'error',
        message: 'Please enter a valid email address (e.g., name@domain.com).',
      });
      return;
    }

    setSubmitting(true);
    setFeedback({ type: 'success', message: 'Subscribing to PSM updates...' });

    const endpoint =
      !config.nlEndpoint || config.nlEndpoint === '/api/newsletter/subscribe'
        ? '/api/public/newsletter'
        : config.nlEndpoint;

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email: trimmed, source: 'psm-footer' }),
      });
      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errData.error || `Server responded with status ${res.status}`);
      }
      setFeedback({
        type: 'success',
        message: 'Thank you! Your email is subscribed to PSM announcements.',
      });
      setEmail('');
    } catch {
      setFeedback({
        type: 'error',
        message:
          'Subscription could not be completed right now. Please try again shortly or call +92 333 2684955.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveAdmin = (e: FormEvent) => {
    e.preventDefault();
    const cleaned: FooterConfig = {
      schoolName: draft.schoolName.trim() || DEFAULT_FOOTER_CONFIG.schoolName,
      tagline: draft.tagline.trim() || DEFAULT_FOOTER_CONFIG.tagline,
      nlHeading: draft.nlHeading.trim() || DEFAULT_FOOTER_CONFIG.nlHeading,
      nlDesc: draft.nlDesc.trim() || DEFAULT_FOOTER_CONFIG.nlDesc,
      nlEndpoint: draft.nlEndpoint.trim() || DEFAULT_FOOTER_CONFIG.nlEndpoint,
      fb: draft.fb.trim() || DEFAULT_FOOTER_CONFIG.fb,
      ig: draft.ig.trim() || DEFAULT_FOOTER_CONFIG.ig,
      yt: draft.yt.trim() || DEFAULT_FOOTER_CONFIG.yt,
      web: draft.web.trim() || DEFAULT_FOOTER_CONFIG.web,
      copyright: draft.copyright.trim() || DEFAULT_FOOTER_CONFIG.copyright,
    };
    setConfig(cleaned);
    saveToStorage(FOOTER_STORAGE_KEY, cleaned);
    setAdminOpen(false);
  };

  const handleResetAdmin = () => {
    setConfig(DEFAULT_FOOTER_CONFIG);
    setDraft(DEFAULT_FOOTER_CONFIG);
    saveToStorage(FOOTER_STORAGE_KEY, DEFAULT_FOOTER_CONFIG);
  };

  return (
    <footer id="psm-premium-footer" className="w-full bg-surface px-4 md:px-8 py-8">
      <div className="max-w-[1260px] mx-auto flex flex-col lg:flex-row items-stretch gap-4 md:gap-6">
        {/* Left Side (~32%): Deep Navy Branding Card */}
        <div
          className="relative lg:w-[32%] rounded-[22px] overflow-hidden text-on-primary p-6 md:p-8 flex flex-col justify-between gap-8 shadow-[0_18px_48px_rgba(15,41,74,0.22)]"
          style={{
            background: 'linear-gradient(155deg, #091A32 0%, #0F294A 55%, #163B6B 100%)',
          }}
        >
          <div
            className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full psm-glow-primary"
            aria-hidden="true"
            style={{
              background:
                'radial-gradient(circle, rgba(56, 139, 253, 0.34) 0%, rgba(56, 139, 253, 0) 70%)',
            }}
          />
          <div
            className="pointer-events-none absolute -bottom-24 -left-16 w-64 h-64 rounded-full psm-glow-secondary"
            aria-hidden="true"
            style={{
              background:
                'radial-gradient(circle, rgba(14, 124, 71, 0.24) 0%, rgba(14, 124, 71, 0) 70%)',
            }}
          />

          <div className="relative z-10 flex flex-col items-start gap-4">
            <button
              type="button"
              onClick={() => onNavigateSection('view-home')}
              className="inline-flex items-center gap-3 group cursor-pointer"
            >
              <div className="w-16 h-16 rounded-2xl bg-white border border-white/25 p-1.5 flex items-center justify-center shrink-0 shadow-[0_8px_24px_rgba(0,0,0,0.25)] transition-transform duration-300 group-hover:scale-105">
                <ResilientImage
                  src={PSM_IMAGES.logo}
                  alt="Mir Sher Muhammad Khan Talpur Public School Official Crest"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="font-label text-label-sm uppercase tracking-wider text-white/75">
                EST. 1980 • MIRPURKHAS
              </span>
            </button>

            <h2 className="font-display text-title-md sm:text-[18px] leading-snug uppercase text-white tracking-tight text-balance">
              {config.schoolName}
            </h2>

            <p className="font-body text-body-md sm:text-body-lg text-white/80 leading-relaxed text-pretty">
              {config.tagline}
            </p>
          </div>

          <div className="relative z-10 flex flex-col gap-2.5 pt-6 border-t border-white/15">
            <span className="font-display uppercase tracking-tight text-[18px] font-extrabold text-white/95">
              Stay Connected!
            </span>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={config.fb}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="PSM Official Facebook"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/10 border border-white/15 text-white hover:bg-white hover:text-primary hover:-translate-y-0.5 transition-all duration-300"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                </svg>
              </a>

              <a
                href={config.ig}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="PSM Official Instagram"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/10 border border-white/15 text-white hover:bg-white hover:text-primary hover:-translate-y-0.5 transition-all duration-300"
              >
                <Instagram className="w-4 h-4" strokeWidth={2} />
              </a>

              <a
                href={config.yt}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="PSM Official YouTube"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/10 border border-white/15 text-white hover:bg-white hover:text-primary hover:-translate-y-0.5 transition-all duration-300"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>

              <button
                type="button"
                onClick={() => onNavigateSection('view-home')}
                aria-label="PSM Home"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/10 border border-white/15 text-white hover:bg-white hover:text-primary hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
              >
                <Home className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>
            <div className="mt-2 pt-3 border-t border-white/15 flex flex-col gap-1.5 text-xs text-white/85">
              <a
                href="tel:+923332684955"
                className="inline-flex items-center gap-2 font-label font-semibold hover:text-emerald-300 transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-300" />
                <span>+92 333 2684955</span>
              </a>
              <span className="inline-flex items-center gap-2 font-body text-white/75">
                <Clock className="w-3.5 h-3.5 text-emerald-300" />
                <span>Mon–Sat • 8:00 AM – 2:00 PM</span>
              </span>
            </div>
          </div>
        </div>

        {/* Right Side (~68%): Editorial Container */}
        <div className="lg:w-[68%] bg-surface-container border border-outline rounded-[22px] p-6 md:p-8 shadow-[0_10px_30px_rgba(13,13,13,0.05)] flex flex-col justify-between gap-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            {/* Column 1: Navigation */}
            <div className="md:col-span-3 flex flex-col gap-4">
              <h3 className="font-display uppercase tracking-tight text-[20px] font-extrabold text-on-surface leading-tight">
                Navigation
              </h3>
              <ul className="flex flex-col gap-2.5">
                <li>
                  <button type="button" onClick={() => onNavigateSection('view-home')} className="footer-nav-link font-body text-body-md text-on-surface-variant hover:text-on-surface cursor-pointer">
                    Home
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigateSection('about-psm-section')} className="footer-nav-link font-body text-body-md text-on-surface-variant hover:text-on-surface cursor-pointer">
                    About PSM
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigateSection('about-psm-section')} className="footer-nav-link font-body text-body-md text-on-surface-variant hover:text-on-surface cursor-pointer">
                    History
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigateSection('academics-section')} className="footer-nav-link font-body text-body-md text-on-surface-variant hover:text-on-surface cursor-pointer">
                    Academics
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onOpenTeamModal('faculty')} className="footer-nav-link font-body text-body-md text-on-surface-variant hover:text-on-surface cursor-pointer">
                    Faculty
                  </button>
                </li>
                <li>
                  <button type="button" onClick={onOpenAdmissions} className="footer-nav-link font-body text-body-md text-on-surface-variant hover:text-on-surface cursor-pointer">
                    Admissions
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigateSection('view-gallery')} className="footer-nav-link font-body text-body-md text-on-surface-variant hover:text-on-surface cursor-pointer">
                    Gallery
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigateSection('xcubator-hero')} className="footer-nav-link font-body text-body-md text-on-surface-variant hover:text-on-surface cursor-pointer">
                    Xcubator
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 2: Information */}
            <div className="md:col-span-3 flex flex-col gap-4">
              <h3 className="font-display uppercase tracking-tight text-[20px] font-extrabold text-on-surface leading-tight">
                Information
              </h3>
              <ul className="flex flex-col gap-2.5">
                <li>
                  <button type="button" onClick={() => onNavigateSection('student-life-section')} className="footer-nav-link font-body text-body-md text-on-surface-variant hover:text-on-surface cursor-pointer">
                    Student Life
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigateSection('student-life-section')} className="footer-nav-link font-body text-body-md text-on-surface-variant hover:text-on-surface cursor-pointer">
                    Campus Facilities
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigateSection('community-portal-section')} className="footer-nav-link font-body text-body-md text-on-surface-variant hover:text-on-surface cursor-pointer">
                    Fees &amp; Scholarships
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigateSection('resources-portal-section')} className="footer-nav-link font-body text-body-md text-on-surface-variant hover:text-on-surface cursor-pointer">
                    Results &amp; Merit Lists
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigateSection('resources-portal-section')} className="footer-nav-link font-body text-body-md text-on-surface-variant hover:text-on-surface cursor-pointer">
                    Notices &amp; Circulars
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigateSection('community-portal-section')} className="footer-nav-link font-body text-body-md text-on-surface-variant hover:text-on-surface cursor-pointer">
                    Careers &amp; Alumni
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigateSection('resources-portal-section')} className="footer-nav-link font-body text-body-md text-on-surface-variant hover:text-on-surface cursor-pointer">
                    Downloads Center
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onOpenTeamModal('contact')} className="footer-nav-link font-body text-body-md text-on-surface-variant hover:text-on-surface cursor-pointer">
                    Contact Us
                  </button>
                </li>
              </ul>
            </div>

            {/* Newsletter Card */}
            <div className="md:col-span-6 flex flex-col justify-end gap-4 bg-surface rounded-[16px] border border-outline p-6">
              <div className="flex flex-col gap-1.5">
                <span className="font-display uppercase tracking-tight text-[16px] font-extrabold text-primary">
                  Stay Connected.
                </span>
                <h3 className="font-display text-[22px] sm:text-[24px] font-extrabold leading-tight uppercase text-on-surface">
                  {config.nlHeading}
                </h3>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  {config.nlDesc}
                </p>
              </div>

              <form onSubmit={handleSubscribe} noValidate className="flex flex-col gap-2">
                <div className="flex flex-col xl:flex-row items-stretch xl:items-center gap-2">
                  <label htmlFor="psm-newsletter-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="psm-newsletter-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="flex-1 min-w-0 px-4 py-2.5 rounded-full border border-outline bg-surface-container font-body text-body-md text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary transition-all duration-200"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center bg-primary text-on-primary rounded-full px-6 py-2.5 font-label text-label-lg hover:bg-primary/90 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 shrink-0 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {submitting ? 'Subscribing...' : 'Subscribe'}
                  </button>
                </div>
                {feedback && (
                  <p
                    role="status"
                    aria-live="polite"
                    className={`font-body text-[12px] leading-snug font-medium ${
                      feedback.type === 'success' ? 'text-accent' : 'text-[#B3261E]'
                    }`}
                  >
                    {feedback.message}
                  </p>
                )}
              </form>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pt-6 border-t border-outline">
            <p className="font-body text-[12px] text-on-surface-variant">{config.copyright}</p>

            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => setLegalType('privacy')}
                className="footer-nav-link font-body text-[12px] text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setLegalType('terms')}
                className="footer-nav-link font-body text-[12px] text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                Terms &amp; Conditions
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Privacy Policy & Terms Modal */}
      {legalType && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="psm-legal-title"
          className="fixed inset-0 z-50 bg-primary/50 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLegalType(null);
          }}
        >
          <div className="w-full max-w-xl bg-surface-container border border-outline rounded-[22px] shadow-[0_24px_60px_rgba(13,13,13,0.28)] p-6 sm:p-8 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4 border-b border-outline pb-3">
              <div>
                <span className="font-label text-label-sm uppercase text-primary font-semibold">
                  PSM INSTITUTIONAL POLICIES
                </span>
                <h3
                  id="psm-legal-title"
                  className="font-display text-headline-lg-mobile uppercase text-on-surface mt-1"
                >
                  {legalType === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close policy dialog"
                onClick={() => setLegalType(null)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-outline bg-surface text-on-surface hover:bg-surface-variant cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="font-body text-body-md text-on-surface-variant leading-relaxed flex flex-col gap-3">
              {legalType === 'privacy' ? (
                <>
                  <p>
                    Mir Sher Muhammad Khan Talpur Public School (PSM), Mirpurkhas respects the
                    privacy of students, parents, alumni, and visitors. Email addresses submitted
                    for institutional updates are used solely for official school announcements and
                    academic circulars.
                  </p>
                  <p>
                    For inquiries or removal requests, contact the Administration Office at +92 333
                    2684955.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    All academic calendars, admission schedules, scholarship notices, and
                    institutional publications on this website are governed by Mir Sher Muhammad
                    Khan Talpur Public School, Mirpurkhas and affiliated boards (BISE Mirpurkhas
                    &amp; AKU-EB).
                  </p>
                  <p>
                    Official dates and merit lists remain subject to verification by the School
                    Administration Office.
                  </p>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline pt-3">
              <span className="font-label text-xs font-semibold text-on-surface-variant">
                PSM Mirpurkhas • Campus Policies
              </span>
              <button
                type="button"
                onClick={() => setLegalType(null)}
                className="px-6 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary/90 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Footer Settings Modal */}
      {adminOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ftr-admin-title"
          className="fixed inset-0 z-50 bg-primary/50 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAdminOpen(false);
          }}
        >
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-surface-container border border-outline rounded-[22px] shadow-[0_24px_60px_rgba(13,13,13,0.28)] p-6 sm:p-8 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4 border-b border-outline pb-3">
              <div>
                <span className="font-label text-label-sm uppercase text-accent font-semibold">
                  PSM ADMINISTRATION
                </span>
                <h3
                  id="ftr-admin-title"
                  className="font-display text-headline-lg-mobile uppercase text-on-surface mt-1"
                >
                  Footer &amp; Newsletter Settings
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close footer settings"
                onClick={() => setAdminOpen(false)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-outline bg-surface text-on-surface hover:bg-surface-variant cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAdmin} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant">
                    School Name
                  </span>
                  <input
                    type="text"
                    required
                    value={draft.schoolName}
                    onChange={(e) => setDraft({ ...draft, schoolName: e.target.value })}
                    className="px-3 py-2 rounded-[10px] border border-outline bg-surface text-body-md text-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant">
                    Tagline
                  </span>
                  <input
                    type="text"
                    required
                    value={draft.tagline}
                    onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                    className="px-3 py-2 rounded-[10px] border border-outline bg-surface text-body-md text-on-surface"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant">
                    Newsletter Heading
                  </span>
                  <input
                    type="text"
                    required
                    value={draft.nlHeading}
                    onChange={(e) => setDraft({ ...draft, nlHeading: e.target.value })}
                    className="px-3 py-2 rounded-[10px] border border-outline bg-surface text-body-md text-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant">
                    Newsletter Backend Endpoint
                  </span>
                  <input
                    type="text"
                    required
                    value={draft.nlEndpoint}
                    onChange={(e) => setDraft({ ...draft, nlEndpoint: e.target.value })}
                    className="px-3 py-2 rounded-[10px] border border-outline bg-surface text-body-md text-on-surface"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Newsletter Description
                </span>
                <input
                  type="text"
                  required
                  value={draft.nlDesc}
                  onChange={(e) => setDraft({ ...draft, nlDesc: e.target.value })}
                  className="px-3 py-2 rounded-[10px] border border-outline bg-surface text-body-md text-on-surface"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant">
                    Facebook URL
                  </span>
                  <input
                    type="url"
                    required
                    value={draft.fb}
                    onChange={(e) => setDraft({ ...draft, fb: e.target.value })}
                    className="px-3 py-2 rounded-[10px] border border-outline bg-surface text-body-md text-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant">
                    Instagram URL
                  </span>
                  <input
                    type="url"
                    required
                    value={draft.ig}
                    onChange={(e) => setDraft({ ...draft, ig: e.target.value })}
                    className="px-3 py-2 rounded-[10px] border border-outline bg-surface text-body-md text-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant">
                    YouTube URL
                  </span>
                  <input
                    type="url"
                    required
                    value={draft.yt}
                    onChange={(e) => setDraft({ ...draft, yt: e.target.value })}
                    className="px-3 py-2 rounded-[10px] border border-outline bg-surface text-body-md text-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant">
                    Portal Link
                  </span>
                  <input
                    type="url"
                    required
                    value={draft.web}
                    onChange={(e) => setDraft({ ...draft, web: e.target.value })}
                    className="px-3 py-2 rounded-[10px] border border-outline bg-surface text-body-md text-on-surface"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Copyright Notice
                </span>
                <input
                  type="text"
                  required
                  value={draft.copyright}
                  onChange={(e) => setDraft({ ...draft, copyright: e.target.value })}
                  className="px-3 py-2 rounded-[10px] border border-outline bg-surface text-body-md text-on-surface"
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline pt-3">
                <button
                  type="button"
                  onClick={handleResetAdmin}
                  className="px-4 py-1.5 rounded-full border border-outline bg-surface text-on-surface font-label text-label-sm uppercase hover:bg-surface-variant cursor-pointer"
                >
                  Reset Defaults
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAdminOpen(false)}
                    className="px-4 py-1.5 rounded-full border border-outline bg-surface text-on-surface font-label text-label-lg hover:bg-surface-variant cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-1.5 rounded-full bg-accent text-on-accent font-label text-label-lg hover:scale-[1.02] transition-transform cursor-pointer"
                  >
                    Save &amp; Apply
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </footer>
  );
}
