import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Building2,
  ChevronDown,
  Download,
  HeartHandshake,
  LayoutDashboard,
  Lock,
  Menu,
  Phone,
  Search,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { PSM_IMAGES } from '../data/psmData';

export type NavSectionId =
  | 'view-home'
  | 'about-psm-section'
  | 'heritage-section'
  | 'leadership-governance-section'
  | 'academics-section'
  | 'departments-section'
  | 'faculty-section'
  | 'campus-facilities-section'
  | 'student-life-section'
  | 'xcubator-hero'
  | 'view-gallery'
  | 'resources-portal-section'
  | 'community-portal-section'
  | 'admin-panel-section'
  | 'psm-premium-footer';

interface HeaderProps {
  activeSection: NavSectionId;
  scrollProgress: number;
  isAdminAuthenticated: boolean;
  onBrandClick: () => void;
  onNavigateSection: (sectionId: NavSectionId) => void;
  onOpenAdmissions: () => void;
  onOpenSearch: () => void;
  onOpenLogin: () => void;
  onOpenTeamModal: (tab: 'leadership' | 'faculty' | 'contact') => void;
}

type NavKey =
  | 'home'
  | 'about'
  | 'academics'
  | 'departments'
  | 'faculty'
  | 'facilities'
  | 'student-life'
  | 'xcubator'
  | 'gallery';

interface PillMetrics {
  left: number;
  width: number;
  visible: boolean;
}

export function Header({
  activeSection,
  scrollProgress,
  isAdminAuthenticated,
  onBrandClick,
  onNavigateSection,
  onOpenAdmissions,
  onOpenSearch,
  onOpenLogin,
  onOpenTeamModal,
}: HeaderProps) {
  const [aboutMenuOpen, setAboutMenuOpen] = useState(false);
  const [aboutClosing, setAboutClosing] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileClosing, setMobileClosing] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hoveredKey, setHoveredKey] = useState<NavKey | null>(null);

  const [activePill, setActivePill] = useState<PillMetrics>({ left: 0, width: 0, visible: false });
  const [hoverPill, setHoverPill] = useState<PillMetrics>({ left: 0, width: 0, visible: false });

  const dropdownRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<Partial<Record<NavKey, HTMLButtonElement | null>>>({});

  const closeAboutSmooth = useCallback(() => {
    if (!aboutMenuOpen || aboutClosing) return;
    setAboutClosing(true);
    window.setTimeout(() => {
      setAboutMenuOpen(false);
      setAboutClosing(false);
    }, 190);
  }, [aboutMenuOpen, aboutClosing]);

  const toggleAbout = () => {
    if (aboutMenuOpen) {
      closeAboutSmooth();
    } else {
      setAboutClosing(false);
      setAboutMenuOpen(true);
    }
  };

  const closeMobileSmooth = useCallback(() => {
    if (!mobileOpen || mobileClosing) return;
    setMobileClosing(true);
    window.setTimeout(() => {
      setMobileOpen(false);
      setMobileClosing(false);
    }, 210);
  }, [mobileOpen, mobileClosing]);

  const toggleMobile = () => {
    if (mobileOpen) {
      closeMobileSmooth();
    } else {
      setMobileClosing(false);
      setMobileOpen(true);
    }
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        closeAboutSmooth();
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAboutSmooth();
        closeMobileSmooth();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [closeAboutSmooth, closeMobileSmooth]);

  const isAboutGroupActive =
    activeSection === 'about-psm-section' ||
    activeSection === 'heritage-section' ||
    activeSection === 'leadership-governance-section' ||
    activeSection === 'resources-portal-section' ||
    activeSection === 'community-portal-section';

  const currentNavKey: NavKey | null = aboutMenuOpen
    ? 'about'
    : activeSection === 'admin-panel-section'
      ? null
      : activeSection === 'view-home'
        ? 'home'
        : isAboutGroupActive
          ? 'about'
          : activeSection === 'academics-section'
            ? 'academics'
            : activeSection === 'departments-section'
              ? 'departments'
              : activeSection === 'faculty-section'
                ? 'faculty'
                : activeSection === 'campus-facilities-section'
                  ? 'facilities'
                  : activeSection === 'student-life-section'
                    ? 'student-life'
                    : activeSection === 'xcubator-hero'
                      ? 'xcubator'
                      : activeSection === 'view-gallery'
                        ? 'gallery'
                        : 'home';

  const measurePill = useCallback((key: NavKey | null): PillMetrics => {
    if (!key) return { left: 0, width: 0, visible: false };
    const navEl = navRef.current;
    const btnEl = itemRefs.current[key];
    if (!navEl || !btnEl) return { left: 0, width: 0, visible: false };
    const navRect = navEl.getBoundingClientRect();
    const btnRect = btnEl.getBoundingClientRect();
    return {
      left: btnRect.left - navRect.left,
      width: btnRect.width,
      visible: true,
    };
  }, []);

  useLayoutEffect(() => {
    const update = () => setActivePill(measurePill(currentNavKey));
    update();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    if (ro && navRef.current) ro.observe(navRef.current);
    window.addEventListener('resize', update);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [currentNavKey, measurePill, scrolled]);

  useEffect(() => {
    setHoverPill(hoveredKey && hoveredKey !== currentNavKey ? measurePill(hoveredKey) : { left: 0, width: 0, visible: false });
  }, [hoveredKey, currentNavKey, measurePill]);

  const setItemRef = (key: NavKey) => (el: HTMLButtonElement | null) => {
    itemRefs.current[key] = el;
  };

  const navBtnClass = (key: NavKey) => {
    const isActive = currentNavKey === key;
    return `ios-tap relative z-10 whitespace-nowrap shrink-0 px-2 xl:px-3 py-1.5 rounded-full font-label text-[11px] xl:text-[12px] tracking-[0.01em] cursor-pointer select-none ${
      isActive
        ? 'text-white font-semibold'
        : 'font-semibold text-on-surface/80 hover:text-primary'
    }`;
  };

  const handleNav = (id: NavSectionId) => {
    if (mobileOpen) closeMobileSmooth();
    if (aboutMenuOpen) closeAboutSmooth();
    onNavigateSection(id);
  };

  const combinedItems = [
    {
      label: 'About PSM',
      desc: 'Legacy, Vision & Milestones',
      icon: Building2,
      action: () => handleNav('about-psm-section'),
    },
    {
      label: 'Heritage & Records',
      desc: 'Chairman, Principals, Achievers & Donors',
      icon: ShieldCheck,
      action: () => handleNav('heritage-section'),
    },
    {
      label: 'Leadership',
      desc: 'Principal & Board of Governors',
      icon: ShieldCheck,
      action: () => {
        if (aboutMenuOpen) closeAboutSmooth();
        if (mobileOpen) closeMobileSmooth();
        onOpenTeamModal('leadership');
      },
    },
    {
      label: 'Faculty',
      desc: 'Teachers, HODs & Specialists',
      icon: Users,
      action: () => handleNav('faculty-section'),
    },
    {
      label: 'Downloads & Notices',
      desc: 'Forms, Circulars & Results',
      icon: Download,
      action: () => handleNav('resources-portal-section'),
    },
    {
      label: 'Fees, Careers & Alumni',
      desc: 'Scholarships, Jobs & Tenders',
      icon: HeartHandshake,
      action: () => handleNav('community-portal-section'),
    },
    {
      label: 'Contact',
      desc: 'Jhuluri Road, Mirpurkhas',
      icon: Phone,
      action: () => {
        if (aboutMenuOpen) closeAboutSmooth();
        if (mobileOpen) closeMobileSmooth();
        onOpenTeamModal('contact');
      },
    },
  ];

  const primaryLinks: { key: NavKey; label: string; id: NavSectionId }[] = [
    { key: 'academics', label: 'Academics', id: 'academics-section' },
    { key: 'departments', label: 'Departments', id: 'departments-section' },
    { key: 'faculty', label: 'Faculty', id: 'faculty-section' },
    { key: 'facilities', label: 'Facilities', id: 'campus-facilities-section' },
    { key: 'student-life', label: 'Student Life', id: 'student-life-section' },
    { key: 'xcubator', label: 'XCUBATOR', id: 'xcubator-hero' },
    { key: 'gallery', label: 'Gallery', id: 'view-gallery' },
  ];

  return (
    <>
      {/* Soft iOS Frosted Backdrop when Mobile Menu is Open */}
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={closeMobileSmooth}
          className={`xl:hidden fixed inset-0 z-30 bg-[#091A32]/25 backdrop-blur-[4px] ${
            mobileClosing ? 'adm-overlay-close' : 'adm-overlay-open'
          }`}
        />
      )}

      <div
        className={`sticky top-0 z-40 px-2.5 sm:px-5 transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${
          scrolled ? 'pt-2 sm:pt-2.5' : 'pt-1.5 sm:pt-2'
        }`}
      >
        <header
          className={`ios-nav-bar relative mx-auto border ${
            scrolled
              ? 'max-w-[1320px] rounded-[28px] bg-white/80 backdrop-blur-2xl backdrop-saturate-[180%] border-white/70 ring-1 ring-primary/[0.08] shadow-[0_20px_48px_-14px_rgba(9,26,50,0.24),inset_0_1px_0_rgba(255,255,255,0.85)]'
              : 'max-w-[1380px] rounded-[22px] bg-surface-container/95 backdrop-blur-xl backdrop-saturate-[150%] border-outline/90 shadow-[0_10px_28px_-12px_rgba(15,41,74,0.14),inset_0_1px_0_rgba(255,255,255,0.8)]'
          }`}
        >
          {/* Fluid Scroll Progress Bar */}
          <div
            className="absolute top-0 left-5 right-5 h-[2.5px] overflow-hidden rounded-full pointer-events-none"
            aria-hidden="true"
          >
            <div
              id="psm-scroll-progress"
              className="h-full w-full bg-gradient-to-r from-primary via-[#1D4ED8] to-accent rounded-full"
              style={{ transform: `scaleX(${scrollProgress})` }}
            />
          </div>

          {/* Single Compact Unified Navigation Row */}
          <div
            className={`flex items-center justify-between gap-1.5 sm:gap-3 transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${
              scrolled ? 'px-2 sm:px-4 py-1.5' : 'px-2 sm:px-5 py-2'
            }`}
          >
            {/* Full Uncropped Official PSM Brand Lockup */}
            <button
              type="button"
              onClick={onBrandClick}
              className="ios-tap flex items-center gap-1.5 sm:gap-3 min-w-0 shrink text-left cursor-pointer group"
              aria-label="PSM Home"
            >
              <div
                className={`rounded-xl bg-white/95 flex items-center justify-center shrink-0 transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-105 ${
                  scrolled
                    ? 'w-8 h-8 sm:w-11 sm:h-11 p-0.5 drop-shadow-[0_3px_8px_rgba(15,41,74,0.16)]'
                    : 'w-8 h-8 sm:w-[50px] sm:h-[50px] p-0.5 drop-shadow-[0_4px_10px_rgba(15,41,74,0.16)]'
                }`}
              >
                <img
                  src={PSM_IMAGES.logo}
                  alt="Mir Sher Muhammad Khan Talpur Public School Official Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex flex-col leading-tight min-w-0">
                <span className="font-display text-[11.5px] sm:text-[16px] font-black tracking-tight uppercase text-primary truncate sm:whitespace-nowrap transition-colors group-hover:text-[#1D4ED8]">
                  PSM Mirpurkhas
                </span>
                <span className="hidden sm:block font-label text-[9.5px] font-semibold tracking-[0.9px] uppercase text-on-surface-variant whitespace-nowrap">
                  Est. 1980 · Mirpurkhas
                </span>
                <span className="sm:hidden font-label text-[8.5px] font-semibold tracking-[0.6px] uppercase text-on-surface-variant whitespace-nowrap">
                  Est. 1980
                </span>
              </div>
            </button>

            {/* iOS Segmented Control Navigation with Gliding Spring Pill */}
            <nav
              ref={navRef}
              aria-label="Primary Navigation"
              onMouseLeave={() => setHoveredKey(null)}
              className="relative hidden xl:flex items-center gap-0.5 xl:gap-1 bg-primary/[0.045] border border-primary/[0.08] rounded-full p-1 shrink-0 backdrop-blur-md"
            >
              {/* Subtle Gliding Hover Highlight */}
              <div
                aria-hidden="true"
                className="ios-spring-pill pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-primary/[0.07]"
                style={{
                  transform: `translate3d(${hoverPill.left}px, 0, 0)`,
                  width: `${hoverPill.width}px`,
                  opacity: hoverPill.visible ? 1 : 0,
                }}
              />

              {/* Primary Gliding Active Indicator Pill (Spring Morph!) */}
              <div
                aria-hidden="true"
                className="ios-spring-pill pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-gradient-to-b from-[#163B6B] to-primary shadow-[0_6px_16px_-4px_rgba(15,41,74,0.45),inset_0_1px_0_rgba(255,255,255,0.25)]"
                style={{
                  transform: `translate3d(${activePill.left}px, 0, 0)`,
                  width: `${activePill.width}px`,
                  opacity: activePill.visible ? 1 : 0,
                }}
              />

              <button
                ref={setItemRef('home')}
                type="button"
                onMouseEnter={() => setHoveredKey('home')}
                onClick={() => handleNav('view-home')}
                className={navBtnClass('home')}
              >
                Home
              </button>

              {/* Combined Dropdown: About PSM, Leadership, Faculty, Downloads, Contact */}
              <div className="relative z-10" ref={dropdownRef}>
                <button
                  ref={setItemRef('about')}
                  type="button"
                  aria-expanded={aboutMenuOpen}
                  aria-haspopup="menu"
                  onMouseEnter={() => setHoveredKey('about')}
                  onClick={toggleAbout}
                  className={`inline-flex items-center gap-1 ${navBtnClass('about')}`}
                >
                  <span>About PSM</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-350 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                      aboutMenuOpen ? 'rotate-180' : ''
                    }`}
                    strokeWidth={2.3}
                  />
                </button>

                {aboutMenuOpen && (
                  <div
                    role="menu"
                    aria-label="About PSM Menu"
                    className={`${
                      aboutClosing ? 'ios-popover-out' : 'ios-popover-in'
                    } absolute left-0 top-full mt-3 w-[276px] rounded-[22px] bg-white/92 backdrop-blur-2xl backdrop-saturate-[190%] border border-white/75 ring-1 ring-primary/[0.09] shadow-[0_26px_60px_-14px_rgba(9,26,50,0.32),inset_0_1px_0_rgba(255,255,255,0.9)] p-2 z-50`}
                  >
                    {combinedItems.map((item, idx) => {
                      const Icon = item.icon;
                      const delayStyle = { animationDelay: `${idx * 35}ms` };
                      const inner = (
                        <>
                          <span className="w-8 h-8 rounded-[11px] bg-primary/[0.06] border border-primary/[0.08] flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white group-hover:border-primary group-hover:scale-105 transition-all duration-250 shrink-0">
                            <Icon className="w-3.5 h-3.5" strokeWidth={2.1} />
                          </span>
                          <span className="flex flex-col min-w-0 text-left flex-1">
                            <span className="font-label text-[12.5px] font-semibold text-on-surface leading-tight">
                              {item.label}
                            </span>
                            <span className="font-body text-[10.5px] text-on-surface-variant leading-tight truncate mt-0.5">
                              {item.desc}
                            </span>
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-on-surface-variant/55 group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                        </>
                      );

                      return (
                        <button
                          key={item.label}
                          type="button"
                          role="menuitem"
                          style={delayStyle}
                          onClick={item.action}
                          className="ios-item-in ios-tap group w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[14px] hover:bg-primary/[0.055] transition-colors cursor-pointer"
                        >
                          {inner}
                        </button>
                      );
                    })}

                    <div
                      style={{ animationDelay: '185ms' }}
                      className="ios-item-in mt-1.5 pt-2 px-3 pb-1 border-t border-primary/[0.08] flex items-center justify-between text-[10.5px] font-body text-on-surface-variant"
                    >
                      <span>Principal&apos;s Office</span>
                      <a
                        href="tel:+923332684955"
                        className="font-semibold text-primary hover:text-accent tabular-nums transition-colors"
                      >
                        +92 333 2684955
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {primaryLinks.map((link) => (
                <button
                  key={link.key}
                  ref={setItemRef(link.key)}
                  type="button"
                  onMouseEnter={() => setHoveredKey(link.key)}
                  onClick={() => handleNav(link.id)}
                  className={navBtnClass(link.key)}
                >
                  {link.label}
                </button>
              ))}
            </nav>

            {/* Compact Right Actions */}
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (mobileOpen) closeMobileSmooth();
                  if (aboutMenuOpen) closeAboutSmooth();
                  onOpenSearch();
                }}
                aria-label="Search PSM"
                title="Search (Ctrl+K)"
                className="ios-tap inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-primary/12 bg-white/80 text-on-surface hover:border-primary/40 hover:text-primary hover:shadow-sm cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" strokeWidth={2.2} />
              </button>

              {isAdminAuthenticated ? (
                <button
                  type="button"
                  onClick={() => handleNav('admin-panel-section')}
                  aria-label="Admin Panel"
                  className={`ios-tap inline-flex items-center gap-1 sm:gap-1.5 rounded-full px-2 sm:px-3 py-1 sm:py-1.5 font-label text-[10.5px] sm:text-[12px] font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeSection === 'admin-panel-section'
                      ? 'bg-primary text-white border-primary shadow-sm'
                      : 'bg-primary/10 text-primary border-primary/25 hover:bg-primary hover:text-white'
                  }`}
                >
                  <LayoutDashboard className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" strokeWidth={2.2} />
                  <span className="hidden sm:inline">Admin Panel</span>
                  <span className="sm:hidden">Admin</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (mobileOpen) closeMobileSmooth();
                    if (aboutMenuOpen) closeAboutSmooth();
                    onOpenLogin();
                  }}
                  aria-label="Admin Login"
                  className="ios-tap inline-flex items-center gap-1 sm:gap-1.5 rounded-full px-2 sm:px-3 py-1 sm:py-1.5 font-label text-[10.5px] sm:text-[12px] font-semibold border border-primary/20 bg-white/85 text-primary hover:bg-primary hover:text-white hover:border-primary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Lock className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" strokeWidth={2.3} />
                  <span>Login</span>
                </button>
              )}

              <button
                type="button"
                onClick={onOpenAdmissions}
                aria-label="Apply Now"
                className="ios-tap psm-cta-shine group inline-flex items-center gap-1.5 bg-gradient-to-b from-[#119155] to-accent text-on-accent rounded-full px-2.5 sm:pl-3.5 sm:pr-1.5 py-1 sm:py-1.5 font-label text-[10.5px] sm:text-[12px] font-semibold hover:shadow-[0_10px_22px_-6px_rgba(14,124,71,0.5)] whitespace-nowrap shrink-0 cursor-pointer shadow-[0_6px_14px_-6px_rgba(14,124,71,0.45),inset_0_1px_0_rgba(255,255,255,0.28)]"
              >
                <span className="sm:hidden">Apply</span>
                <span className="hidden sm:inline">Apply Now</span>
                <span
                  className="hidden sm:inline-flex items-center justify-center w-5 h-5 rounded-full bg-primary text-on-primary transition-transform duration-300 ease-[cubic-bezier(0.22,1.28,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                >
                  <ArrowUpRight className="w-3 h-3" strokeWidth={2.4} />
                </span>
              </button>

              <button
                type="button"
                aria-label="Toggle Menu"
                aria-expanded={mobileOpen}
                onClick={toggleMobile}
                className="ios-tap xl:hidden inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-primary/15 bg-white/85 text-on-surface hover:bg-primary/[0.06] cursor-pointer shadow-xs shrink-0"
              >
                <span
                  className={`inline-flex transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                    mobileOpen ? 'rotate-90 scale-95' : 'rotate-0 scale-100'
                  }`}
                >
                  {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile iOS Spring Expandable Drawer */}
          {mobileOpen && (
            <div
              className={`${
                mobileClosing ? 'ios-drawer-out' : 'ios-drawer-in'
              } xl:hidden border-t border-primary/[0.08] px-4 py-4 bg-white/95 backdrop-blur-2xl rounded-b-[26px] flex flex-col gap-4 shadow-[0_24px_48px_-14px_rgba(9,26,50,0.28)]`}
            >
              {/* Combined About PSM Group */}
              <div className="flex flex-col gap-2">
                <span className="font-label text-[10px] uppercase tracking-[1px] text-accent font-semibold px-1">
                  About PSM &amp; School Info
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {combinedItems.map((item, idx) => {
                    const Icon = item.icon;
                    const delay = { animationDelay: `${idx * 30}ms` };
                    return (
                      <button
                        key={item.label}
                        type="button"
                        style={delay}
                        onClick={item.action}
                        className="ios-item-in ios-tap flex items-center gap-2 px-3 py-2.5 rounded-[14px] bg-surface border border-outline/80 font-label text-[12px] font-semibold text-on-surface hover:border-primary text-left cursor-pointer"
                      >
                        <Icon className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Explore Links */}
              <div className="flex flex-col gap-2 pt-3 border-t border-outline/80">
                <span className="font-label text-[10px] uppercase tracking-[1px] text-on-surface-variant font-semibold px-1">
                  Explore Campus
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {[
                    { key: 'home' as NavKey, label: 'Home', id: 'view-home' as NavSectionId },
                    ...primaryLinks,
                  ].map((item, idx) => {
                    const isActive = currentNavKey === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        style={{ animationDelay: `${110 + idx * 25}ms` }}
                        onClick={() => handleNav(item.id)}
                        className={`ios-item-in ios-tap px-3 py-2 rounded-[13px] font-label text-[12px] font-semibold text-left cursor-pointer ${
                          isActive
                            ? 'bg-primary text-white shadow-sm'
                            : 'bg-surface/80 text-on-surface hover:text-primary'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="ios-item-in pt-2.5 border-t border-outline/80 flex flex-wrap items-center justify-between gap-2 text-[11px] font-body text-on-surface-variant px-1">
                <a
                  href="tel:+923332684955"
                  className="font-semibold text-primary hover:text-accent transition-colors"
                >
                  Principal: +92 333 2684955
                </a>
                <a
                  href="tel:+923337594174"
                  className="font-semibold text-primary hover:text-accent transition-colors"
                >
                  Admissions: +92 333 7594174
                </a>
              </div>
            </div>
          )}
        </header>
      </div>
    </>
  );
}

