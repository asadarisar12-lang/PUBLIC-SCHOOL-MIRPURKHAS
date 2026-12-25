import { useState } from 'react';
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ShieldCheck,
  Shirt,
  Smartphone,
} from 'lucide-react';
import {
  PSM_CAMPUS_GUIDELINES,
  PSM_PARENT_APP_FEATURES,
  PSM_PARENT_APP_URL,
} from '../data/psmData';
import { ScrollReveal } from './ScrollReveal';

export function CampusGuidelinesSection() {
  const [activeTab, setActiveTab] = useState<'hostel' | 'uniform' | 'conduct'>('hostel');
  const current = PSM_CAMPUS_GUIDELINES.find((g) => g.id === activeTab) || PSM_CAMPUS_GUIDELINES[0];

  return (
    <div className="flex flex-col gap-10">
      {/* Parent Mobile App Spotlight */}
      <ScrollReveal variant="scale">
        <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-primary via-[#143560] to-[#0E7C47] text-white p-7 sm:p-10 shadow-[0_24px_60px_-20px_rgba(15,41,74,0.45)]">
          <div
            className="psm-glow-primary pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-emerald-300/25 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 flex flex-col gap-4">
              <span className="inline-flex items-center gap-1.5 w-fit px-3 py-1 rounded-full bg-white/15 border border-white/25 font-label text-[10.5px] uppercase tracking-[0.9px] text-emerald-200 font-bold">
                <Smartphone className="w-3.5 h-3.5" />
                <span>OFFICIAL ANDROID APP • DIGICOP SOLUTIONS</span>
              </span>
              <h3 className="font-display text-2xl sm:text-[34px] font-black uppercase leading-[1.06]">
                Public School Mirpurkhas Parent App
              </h3>
              <p className="font-body text-sm text-white/85 leading-relaxed">
                Stay seamlessly connected with teachers, attendance, academic progress, and school
                administration right from your Android smartphone.
              </p>
              <a
                href={PSM_PARENT_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="ios-tap psm-cta-shine inline-flex items-center gap-2.5 w-fit px-6 py-3 rounded-full bg-white text-primary font-label text-xs uppercase tracking-[0.8px] font-bold hover:bg-emerald-50 transition-colors shadow-lg mt-1"
              >
                <Smartphone className="w-4 h-4 text-accent" />
                <span>Find on Google Play</span>
                <ArrowUpRight className="w-4 h-4 text-accent" />
              </a>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PSM_PARENT_APP_FEATURES.map((feat) => (
                <div
                  key={feat.title}
                  className="rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm p-4 flex flex-col gap-1 hover:bg-white/15 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                    <span className="font-display text-sm font-extrabold uppercase">
                      {feat.title}
                    </span>
                  </div>
                  <p className="font-body text-xs text-white/80 leading-relaxed pl-6">
                    {feat.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* Hostel Rules, Uniform Standards & Code of Conduct */}
      <ScrollReveal>
        <div className="bg-surface-container border border-outline rounded-[26px] p-6 sm:p-8 flex flex-col gap-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase text-accent font-semibold">
                CAMPUS STANDARDS
              </span>
              <h3 className="font-display text-headline-lg-mobile sm:text-[32px] font-black uppercase text-on-surface leading-tight">
                Hostel Rules, Uniform &amp; Code of Conduct
              </h3>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              {[
                { id: 'hostel' as const, label: 'Hostel Rules', icon: Building2 },
                { id: 'uniform' as const, label: 'Uniform', icon: Shirt },
                { id: 'conduct' as const, label: 'Code of Conduct', icon: ShieldCheck },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`ios-tap shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-label text-xs font-semibold cursor-pointer ${
                      active
                        ? 'bg-primary text-white shadow-sm'
                        : 'bg-surface border border-outline text-on-surface-variant hover:border-primary hover:text-primary'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            key={current.id}
            className="psm-faculty-card-in rounded-2xl bg-surface border border-outline p-5 sm:p-6 flex flex-col gap-4"
          >
            <div>
              <h4 className="font-display text-xl font-extrabold uppercase text-primary">
                {current.title}
              </h4>
              <p className="font-label text-xs text-accent font-semibold mt-0.5">
                {current.subtitle}
              </p>
            </div>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {current.rules.map((rule) => (
                <li
                  key={rule}
                  className="flex items-start gap-2.5 font-body text-sm text-on-surface-variant leading-relaxed bg-surface-container border border-outline/75 rounded-xl p-3.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
}
