import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  Landmark,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  PSM_BOG_BODIES,
  PSM_CAMPUS_PHOTOS,
  PSM_LEADERSHIP_DIRECTORY,
  PSM_SCHOOL_INFO,
} from '../data/psmData';
import type { PrincipalSectionOverride } from '../utils/adminAuthHelpers';
import { ResilientImage } from './ResilientImage';
import { ScrollReveal } from './ScrollReveal';

interface PrincipalMessageSectionProps {
  onOpenTeamModal: (tab: 'leadership' | 'faculty' | 'contact') => void;
  livePrincipal?: PrincipalSectionOverride | null;
}

export function PrincipalMessageSection({
  onOpenTeamModal,
  livePrincipal,
}: PrincipalMessageSectionProps) {
  const defaultPrincipal = PSM_LEADERSHIP_DIRECTORY[0];
  const principal = {
    role: livePrincipal?.role?.trim() || defaultPrincipal.role,
    name: livePrincipal?.name?.trim() || defaultPrincipal.name,
    focus: livePrincipal?.academicFocus?.trim() || defaultPrincipal.focus,
    phone: livePrincipal?.phone?.trim() || defaultPrincipal.phone,
    email: livePrincipal?.email?.trim() || PSM_SCHOOL_INFO.email,
    photo: livePrincipal?.photo?.trim() || PSM_CAMPUS_PHOTOS.principal,
  };
  const otherOfficials = PSM_LEADERSHIP_DIRECTORY.slice(1);

  return (
    <section
      id="leadership-governance-section"
      aria-label="Principal and Governance Directory"
      className="px-4 md:px-8 py-14 sm:py-20 bg-surface-container border-t border-outline/70"
    >
      <div className="max-w-[1260px] mx-auto flex flex-col gap-10">
        <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 font-label text-label-sm uppercase text-accent font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>GOVERNANCE &amp; ADMINISTRATION</span>
            </span>
            <h2 className="font-display text-headline-lg-mobile sm:text-[42px] font-black leading-[1.04] tracking-[-0.8px] uppercase text-on-surface text-balance">
              Leadership &amp; Key Offices
            </h2>
            <p className="font-body text-sm text-on-surface-variant max-w-xl">
              Meet the institutional leadership, key administrative desks, and Board of Governors
              guiding PSM Mirpurkhas.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onOpenTeamModal('contact')}
              className="ios-tap inline-flex items-center gap-2 bg-surface border border-outline hover:border-primary text-primary rounded-full px-5 py-2.5 font-label text-xs uppercase tracking-[0.8px] font-bold transition-colors cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5 text-accent" />
              <span>Contact Campus</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenTeamModal('leadership')}
              className="ios-tap psm-cta-shine inline-flex items-center gap-2 bg-primary text-on-primary rounded-full pl-5 pr-2 py-2 font-label text-label-lg transition-transform duration-200 hover:scale-[1.02] cursor-pointer whitespace-nowrap w-fit"
            >
              <span>Open Full Directory</span>
              <span
                className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-accent text-on-accent"
                aria-hidden="true"
              >
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </button>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Featured Principal & BoG Card */}
          <ScrollReveal variant="left" className="lg:col-span-5">
            <div className="psm-cta-shine relative h-full overflow-hidden rounded-[28px] bg-primary text-on-primary p-7 sm:p-8 flex flex-col gap-6 shadow-[0_24px_60px_-24px_rgba(15,41,74,0.48)]">
              <div
                className="psm-glow-primary pointer-events-none absolute -top-16 -right-16 w-60 h-60 rounded-full bg-accent/30 blur-3xl"
                aria-hidden="true"
              />
              <div
                className="psm-glow-secondary pointer-events-none absolute -bottom-20 -left-16 w-56 h-56 rounded-full bg-[#1D4ED8]/25 blur-3xl"
                aria-hidden="true"
              />

              <div className="relative z-10 flex items-center gap-4">
                <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                  <div
                    className="psm-faculty-ring absolute inset-0 rounded-full opacity-90"
                    style={{
                      background:
                        'conic-gradient(from 0deg, rgba(14,124,71,0.95), rgba(255,255,255,0.25), rgba(56,139,253,0.9), rgba(14,124,71,0.95))',
                    }}
                    aria-hidden="true"
                  />
                  <div className="relative w-[72px] h-[72px] rounded-full bg-primary border-2 border-white/30 overflow-hidden">
                    <ResilientImage
                      src={principal.photo}
                      alt={principal.name}
                      className="w-full h-full object-cover object-[center_18%]"
                    />
                  </div>
                </div>
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-400/15 border border-emerald-300/30 font-label text-[10px] uppercase tracking-[1px] text-emerald-300 font-bold mb-1">
                    <Sparkles className="w-3 h-3" />
                    <span>{principal.role}</span>
                  </span>
                  <h3 className="font-display text-2xl font-extrabold uppercase leading-tight">
                    {principal.name}
                  </h3>
                </div>
              </div>

              <p className="relative z-10 font-body text-sm text-white/85 leading-relaxed">
                {principal.focus}
              </p>

              <div className="relative z-10 bg-white/10 backdrop-blur-xs border border-white/15 rounded-2xl p-4 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-emerald-300">
                  <Landmark className="w-4 h-4 shrink-0" />
                  <span className="font-label text-[11px] uppercase tracking-[0.9px] font-semibold">
                    BOARD OF GOVERNORS (BoG)
                  </span>
                </div>
                <p className="font-body text-xs text-white/85 leading-relaxed">
                  {PSM_SCHOOL_INFO.governance}
                </p>
              </div>

              <div className="relative z-10 mt-auto flex flex-col gap-2.5 pt-3 border-t border-white/15">
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={`tel:${principal.phone.replace(/[^\d+]/g, '')}`}
                    className="ios-tap inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent text-white font-label text-xs font-bold shadow-sm hover:opacity-95"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>{principal.phone}</span>
                  </a>
                  <a
                    href={`mailto:${principal.email}`}
                    className="ios-tap inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/12 border border-white/20 text-white font-label text-xs font-semibold hover:bg-white/20"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email Office</span>
                  </a>
                </div>
                <span className="inline-flex items-start gap-2 font-body text-xs text-white/80">
                  <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-emerald-300" />
                  <span>{PSM_SCHOOL_INFO.address}</span>
                </span>
              </div>
            </div>
          </ScrollReveal>

          {/* Key Official Desks Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {otherOfficials.map((official, idx) => (
              <ScrollReveal key={official.role} delayMs={idx * 75} variant="up">
                <article className="psm-notice-card psm-cta-shine group h-full bg-surface border border-outline hover:border-primary/45 rounded-[22px] p-6 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-accent/10 border border-accent/20 font-label text-[10px] uppercase tracking-[0.8px] text-accent font-bold">
                      {official.role}
                    </span>
                    <ShieldCheck className="w-4 h-4 text-primary/50 group-hover:text-accent transition-colors shrink-0" />
                  </div>
                  <h3 className="font-display text-xl font-extrabold uppercase text-on-surface leading-snug group-hover:text-primary transition-colors">
                    {official.name}
                  </h3>
                  <p className="font-body text-xs sm:text-[13px] text-on-surface-variant leading-relaxed">
                    {official.focus}
                  </p>
                  <a
                    href={`tel:${official.phone.replace(/[^\d+]/g, '')}`}
                    className="mt-auto pt-3 border-t border-outline/80 inline-flex items-center justify-between font-label text-sm font-bold text-primary hover:text-accent transition-colors"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Phone className="w-4 h-4 text-accent" />
                      <span>{official.phone}</span>
                    </span>
                    <span className="font-label text-[10.5px] uppercase tracking-[0.7px] text-[#1D4ED8]">
                      Call
                    </span>
                  </a>
                </article>
              </ScrollReveal>
            ))}

            {/* Direct Campus Contact & Office Hours Card (replaces external website link) */}
            <ScrollReveal delayMs={225} variant="up">
              <article className="psm-notice-card psm-cta-shine group h-full bg-gradient-to-br from-primary/[0.04] via-surface to-accent/[0.06] border border-primary/25 hover:border-accent/55 rounded-[22px] p-6 flex flex-col justify-between gap-4">
                <div className="flex flex-col gap-2.5">
                  <span className="inline-flex items-center gap-1.5 font-label text-[10.5px] uppercase tracking-[0.9px] text-[#1D4ED8] font-bold">
                    <Clock className="w-3.5 h-3.5 text-accent" />
                    <span>CAMPUS HELP DESK</span>
                  </span>
                  <h3 className="font-display text-xl font-extrabold uppercase text-on-surface leading-snug">
                    Visit or Call Us
                  </h3>
                  <p className="font-body text-xs sm:text-[13px] text-on-surface-variant leading-relaxed">
                    Administration Office operates <strong>Monday – Saturday</strong>,{' '}
                    <strong>8:00 AM – 2:00 PM</strong> for admissions, academic inquiries, and
                    parent assistance.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-outline/80">
                  <a
                    href="tel:+923332684955"
                    className="inline-flex items-center gap-1.5 font-label text-xs font-bold text-primary hover:text-accent"
                  >
                    <Phone className="w-3.5 h-3.5 text-accent" />
                    <span>+92 333 2684955</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => onOpenTeamModal('contact')}
                    className="inline-flex items-center gap-1 font-label text-xs uppercase tracking-[0.8px] font-bold text-[#1D4ED8] group-hover:text-accent transition-colors cursor-pointer"
                  >
                    <span>Open Contact</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </article>
            </ScrollReveal>
          </div>
        </div>

        {/* Full Board of Governors (BoG) Breakdown */}
        <ScrollReveal delayMs={80}>
          <div className="bg-surface border border-outline rounded-[28px] p-6 sm:p-8 flex flex-col gap-6 shadow-[0_14px_38px_-26px_rgba(15,41,74,0.18)]">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="inline-flex items-center gap-1.5 font-label text-label-sm uppercase text-accent font-semibold">
                  <Landmark className="w-3.5 h-3.5" />
                  <span>INSTITUTIONAL OVERSIGHT</span>
                </span>
                <h3 className="font-display text-headline-lg-mobile sm:text-[32px] font-black uppercase text-on-surface leading-tight">
                  Board of Governors (BoG)
                </h3>
              </div>
              <p className="font-body text-xs sm:text-sm text-on-surface-variant max-w-md md:text-right">
                Represented bodies overseeing academic quality, policy decisions, and financial
                stewardship at PSM Mirpurkhas.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {PSM_BOG_BODIES.map((body, idx) => (
                <ScrollReveal key={body.title} delayMs={(idx % 3) * 60} variant="up">
                  <article
                    className={`psm-notice-card psm-cta-shine h-full rounded-2xl p-5 border flex flex-col gap-2.5 ${
                      body.type === 'chair'
                        ? 'bg-primary text-white border-primary shadow-[0_14px_34px_-16px_rgba(15,41,74,0.45)]'
                        : 'bg-surface-container border-outline hover:border-primary/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-label text-[9.5px] uppercase tracking-[0.8px] font-bold ${
                          body.type === 'chair'
                            ? 'bg-emerald-400/20 text-emerald-300'
                            : body.type === 'citizen'
                              ? 'bg-[#1D4ED8]/10 text-[#1D4ED8]'
                              : 'bg-accent/10 text-accent'
                        }`}
                      >
                        {body.role}
                      </span>
                      {body.type === 'citizen' ? (
                        <Users className="w-4 h-4 text-[#1D4ED8] shrink-0" />
                      ) : (
                        <Landmark
                          className={`w-4 h-4 shrink-0 ${
                            body.type === 'chair' ? 'text-emerald-300' : 'text-primary/70'
                          }`}
                        />
                      )}
                    </div>
                    <h4
                      className={`font-display text-base font-extrabold uppercase leading-snug ${
                        body.type === 'chair' ? 'text-white' : 'text-on-surface'
                      }`}
                    >
                      {body.title}
                    </h4>
                    <p
                      className={`font-body text-xs leading-relaxed ${
                        body.type === 'chair' ? 'text-white/85' : 'text-on-surface-variant'
                      }`}
                    >
                      {body.description}
                    </p>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
