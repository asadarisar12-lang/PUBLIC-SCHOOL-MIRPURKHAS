import { FormEvent, useEffect, useState } from 'react';
import { Megaphone, RotateCcw, Sliders } from 'lucide-react';
import { PSM_PRINCIPAL_PROFILE, PSM_SCHOOL_INFO } from '../data/psmData';
import type { SiteControlsConfig } from '../utils/adminAuthHelpers';

interface AdminSiteControlsPanelProps {
  siteControls: SiteControlsConfig | null;
  onSaveSiteControls: (next: SiteControlsConfig) => Promise<void>;
  onResetSiteControls: () => Promise<void>;
}

const DEFAULT_CONTROLS: SiteControlsConfig = {
  bannerEnabled: false,
  bannerText: '',
  bannerLinkLabel: 'View Circulars',
  bannerTargetRoute: 'resources',
  principalQuote: PSM_PRINCIPAL_PROFILE.quote,
  principalPhone: PSM_PRINCIPAL_PROFILE.phone,
  principalEmail: PSM_PRINCIPAL_PROFILE.email,
  officeHours: PSM_SCHOOL_INFO.officeHours,
};

export function AdminSiteControlsPanel({
  siteControls,
  onSaveSiteControls,
  onResetSiteControls,
}: AdminSiteControlsPanelProps) {
  const [draft, setDraft] = useState<SiteControlsConfig>(siteControls ?? DEFAULT_CONTROLS);

  useEffect(() => {
    setDraft(siteControls ?? DEFAULT_CONTROLS);
  }, [siteControls]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onSaveSiteControls(draft);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-surface-container border border-outline rounded-[24px] p-6 sm:p-8 flex flex-col gap-6 max-w-4xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline pb-4">
        <div>
          <h2 className="font-display text-2xl font-black uppercase text-on-surface flex items-center gap-2">
            <Sliders className="w-5 h-5 text-accent" />
            <span>Campus Banner &amp; Principal Controls</span>
          </h2>
          <p className="font-body text-xs text-on-surface-variant mt-0.5">
            Control the live top announcement bar across all public pages and update the Principal&apos;s
            Office homepage spotlight.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetSiteControls}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-outline bg-surface text-xs font-label font-semibold text-on-surface-variant hover:text-primary cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Restore Defaults</span>
        </button>
      </div>

      {/* Top Campus Alert Banner */}
      <div className="rounded-2xl bg-surface border border-outline p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-display text-base font-extrabold uppercase text-primary inline-flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-accent" />
            <span>Public Campus Announcement Bar</span>
          </span>
          <label className="inline-flex items-center gap-2 font-body text-sm text-on-surface cursor-pointer">
            <input
              type="checkbox"
              checked={draft.bannerEnabled}
              onChange={(e) => setDraft({ ...draft, bannerEnabled: e.target.checked })}
            />
            <span>Show Top Announcement Bar</span>
          </label>
        </div>

        <label className="flex flex-col gap-1">
          <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
            Announcement Headline
          </span>
          <input
            type="text"
            value={draft.bannerText}
            onChange={(e) => setDraft({ ...draft, bannerText: e.target.value })}
            placeholder="e.g., Annual Examination Date Sheets 2026–27 Released in Resources Portal"
            className="px-3.5 py-2 rounded-xl border border-outline bg-surface-container font-body text-sm text-on-surface focus:outline-none focus:border-primary"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
              Action Button Label
            </span>
            <input
              type="text"
              value={draft.bannerLinkLabel}
              onChange={(e) => setDraft({ ...draft, bannerLinkLabel: e.target.value })}
              placeholder="View Details"
              className="px-3.5 py-2 rounded-xl border border-outline bg-surface-container font-body text-sm text-on-surface focus:outline-none focus:border-primary"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
              Button Destination
            </span>
            <select
              value={draft.bannerTargetRoute}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  bannerTargetRoute: e.target.value as SiteControlsConfig['bannerTargetRoute'],
                })
              }
              className="px-3 py-2 rounded-xl border border-outline bg-surface-container font-body text-sm text-on-surface focus:outline-none focus:border-primary"
            >
              <option value="resources">Downloads &amp; Notices</option>
              <option value="admissions">Open Admissions Popup</option>
              <option value="faculty">Faculty Directory</option>
              <option value="heritage">Heritage &amp; High Achievers</option>
              <option value="community">Fees, Careers &amp; Alumni</option>
            </select>
          </label>
        </div>
      </div>

      {/* Principal Spotlight Settings */}
      <div className="rounded-2xl bg-surface border border-outline p-5 flex flex-col gap-4">
        <span className="font-display text-base font-extrabold uppercase text-primary">
          Homepage Principal Spotlight &amp; Contact Desk
        </span>

        <label className="flex flex-col gap-1">
          <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
            Principal&apos;s Featured Quote (Homepage)
          </span>
          <textarea
            rows={3}
            value={draft.principalQuote}
            onChange={(e) => setDraft({ ...draft, principalQuote: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-outline bg-surface-container font-body text-sm text-on-surface focus:outline-none focus:border-primary"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="flex flex-col gap-1">
            <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
              Office Phone
            </span>
            <input
              type="text"
              value={draft.principalPhone}
              onChange={(e) => setDraft({ ...draft, principalPhone: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-outline bg-surface-container font-body text-sm text-on-surface focus:outline-none focus:border-primary"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
              Official Email
            </span>
            <input
              type="email"
              value={draft.principalEmail}
              onChange={(e) => setDraft({ ...draft, principalEmail: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-outline bg-surface-container font-body text-sm text-on-surface focus:outline-none focus:border-primary"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
              Office Hours
            </span>
            <input
              type="text"
              value={draft.officeHours}
              onChange={(e) => setDraft({ ...draft, officeHours: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-outline bg-surface-container font-body text-sm text-on-surface focus:outline-none focus:border-primary"
            />
          </label>
        </div>
      </div>

      <button
        type="submit"
        className="self-start inline-flex items-center gap-2 rounded-full bg-primary text-white py-2.5 px-6 font-label text-xs uppercase tracking-wider font-bold hover:bg-[#163B6B] cursor-pointer"
      >
        Save &amp; Apply Site Settings
      </button>
    </form>
  );
}
