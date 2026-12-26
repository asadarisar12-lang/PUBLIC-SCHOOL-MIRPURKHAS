import { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ShieldCheck,
  Shirt,
} from 'lucide-react';
import { PSM_CAMPUS_GUIDELINES } from '../data/psmData';
import { ScrollReveal } from './ScrollReveal';

export function CampusGuidelinesSection() {
  const [activeTab, setActiveTab] = useState<'hostel' | 'uniform' | 'conduct'>('hostel');
  const current = PSM_CAMPUS_GUIDELINES.find((g) => g.id === activeTab) || PSM_CAMPUS_GUIDELINES[0];

  return (
    <div className="flex flex-col gap-10">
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
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {current.rules.map((rule, idx) => (
                <li
                  key={rule}
                  style={{ animationDelay: `${idx * 45}ms` }}
                  className="psm-faculty-card-in flex items-center gap-2.5 font-body text-sm font-medium text-on-surface bg-surface-container border border-outline/80 hover:border-accent/50 rounded-xl px-3.5 py-3 transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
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
