import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  HeartHandshake,
  History,
  Landmark,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Users,
} from 'lucide-react';
import {
  AGRI_LAND_DONORS,
  CASH_DONORS,
  CHAIRMAN_MESSAGE,
  FORMER_PRINCIPALS,
  SCHOOL_LAND_DONORS,
  SCHOOL_MANAGEMENT_TEAM,
  SPECIAL_DONORS,
} from '../data/psmHeritageData';
import type {
  HeritageChairmanOverride,
  HeritageLandDonorRecord,
  HeritageMonetaryDonorRecord,
  HeritageOverrideConfig,
  HeritagePrincipalRecord,
  HeritageSmtMemberRecord,
} from '../utils/adminAuthHelpers';

interface AdminHeritageEditorProps {
  heritageOverride: HeritageOverrideConfig | null;
  onSaveHeritage: (next: HeritageOverrideConfig) => Promise<void>;
  onResetHeritage: () => Promise<void>;
}

type HeritageSubTab = 'chairman' | 'principals' | 'donors' | 'smt';
type DonorKind = 'school-land' | 'agri-land' | 'cash' | 'special';

function buildInitialDraft(override: HeritageOverrideConfig | null): {
  chairman: HeritageChairmanOverride;
  principals: HeritagePrincipalRecord[];
  schoolLandDonors: HeritageLandDonorRecord[];
  agriLandDonors: HeritageLandDonorRecord[];
  cashDonors: HeritageMonetaryDonorRecord[];
  specialDonors: HeritageMonetaryDonorRecord[];
  managementTeam: HeritageSmtMemberRecord[];
} {
  return {
    chairman: override?.chairman
      ? { ...override.chairman, paragraphs: [...override.chairman.paragraphs] }
      : {
          name: CHAIRMAN_MESSAGE.name,
          role: CHAIRMAN_MESSAGE.role,
          office: CHAIRMAN_MESSAGE.office,
          excerpt: CHAIRMAN_MESSAGE.excerpt,
          paragraphs: [...CHAIRMAN_MESSAGE.paragraphs],
        },
    principals: override?.principals
      ? override.principals.map((p) => ({ ...p }))
      : FORMER_PRINCIPALS.map((p) => ({ ...p })),
    schoolLandDonors: override?.schoolLandDonors
      ? override.schoolLandDonors.map((d) => ({ ...d }))
      : SCHOOL_LAND_DONORS.map((d) => ({ ...d })),
    agriLandDonors: override?.agriLandDonors
      ? override.agriLandDonors.map((d) => ({ ...d }))
      : AGRI_LAND_DONORS.map((d) => ({ ...d })),
    cashDonors: override?.cashDonors
      ? override.cashDonors.map((d) => ({ ...d }))
      : CASH_DONORS.map((d) => ({ ...d })),
    specialDonors: override?.specialDonors
      ? override.specialDonors.map((d) => ({ ...d }))
      : SPECIAL_DONORS.map((d) => ({ ...d })),
    managementTeam: override?.managementTeam
      ? override.managementTeam.map((m) => ({ ...m }))
      : SCHOOL_MANAGEMENT_TEAM.map((m) => ({ ...m })),
  };
}

export function AdminHeritageEditor({
  heritageOverride,
  onSaveHeritage,
  onResetHeritage,
}: AdminHeritageEditorProps) {
  const [subTab, setSubTab] = useState<HeritageSubTab>('chairman');
  const [donorKind, setDonorKind] = useState<DonorKind>('school-land');
  const [saving, setSaving] = useState(false);

  const [chairman, setChairman] = useState<HeritageChairmanOverride>(
    () => buildInitialDraft(heritageOverride).chairman
  );
  const [principals, setPrincipals] = useState<HeritagePrincipalRecord[]>(
    () => buildInitialDraft(heritageOverride).principals
  );
  const [schoolLandDonors, setSchoolLandDonors] = useState<HeritageLandDonorRecord[]>(
    () => buildInitialDraft(heritageOverride).schoolLandDonors
  );
  const [agriLandDonors, setAgriLandDonors] = useState<HeritageLandDonorRecord[]>(
    () => buildInitialDraft(heritageOverride).agriLandDonors
  );
  const [cashDonors, setCashDonors] = useState<HeritageMonetaryDonorRecord[]>(
    () => buildInitialDraft(heritageOverride).cashDonors
  );
  const [specialDonors, setSpecialDonors] = useState<HeritageMonetaryDonorRecord[]>(
    () => buildInitialDraft(heritageOverride).specialDonors
  );
  const [managementTeam, setManagementTeam] = useState<HeritageSmtMemberRecord[]>(
    () => buildInitialDraft(heritageOverride).managementTeam
  );

  // Sync draft when server state changes or resets
  useEffect(() => {
    const fresh = buildInitialDraft(heritageOverride);
    setChairman(fresh.chairman);
    setPrincipals(fresh.principals);
    setSchoolLandDonors(fresh.schoolLandDonors);
    setAgriLandDonors(fresh.agriLandDonors);
    setCashDonors(fresh.cashDonors);
    setSpecialDonors(fresh.specialDonors);
    setManagementTeam(fresh.managementTeam);
  }, [heritageOverride]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSaveHeritage({
        chairman,
        principals,
        schoolLandDonors,
        agriLandDonors,
        cashDonors,
        specialDonors,
        managementTeam,
      });
    } finally {
      setSaving(false);
    }
  };

  // Principal helpers
  const movePrincipal = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= principals.length) return;
    const copy = [...principals];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    setPrincipals(copy);
  };

  // Land donor helpers
  const activeLandList = donorKind === 'school-land' ? schoolLandDonors : agriLandDonors;
  const setActiveLandList = (next: HeritageLandDonorRecord[]) => {
    if (donorKind === 'school-land') setSchoolLandDonors(next);
    else setAgriLandDonors(next);
  };

  // Monetary donor helpers
  const activeMoneyList = donorKind === 'cash' ? cashDonors : specialDonors;
  const setActiveMoneyList = (next: HeritageMonetaryDonorRecord[]) => {
    if (donorKind === 'cash') setCashDonors(next);
    else setSpecialDonors(next);
  };

  const tabs: { key: HeritageSubTab; label: string; icon: typeof Landmark }[] = [
    { key: 'chairman', label: "Chairman's Message", icon: Landmark },
    { key: 'principals', label: `Former Principals (${principals.length})`, icon: History },
    { key: 'donors', label: 'Donors & Benefactors', icon: HeartHandshake },
    { key: 'smt', label: `SMT Chart (${managementTeam.length})`, icon: Users },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Header & Global Save/Reset Bar */}
      <div className="bg-surface-container border border-outline rounded-2xl p-5 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-black uppercase text-on-surface flex items-center gap-2">
              <Landmark className="w-5 h-5 text-accent shrink-0" />
              <span>Heritage &amp; Official Records</span>
            </h2>
            <p className="font-body text-xs text-on-surface-variant mt-0.5">
              Edit Chairman&apos;s Message, Former Principals, Donors &amp; Benefactors, and the School Management Team chart.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onResetHeritage}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-outline bg-surface hover:border-primary font-label text-xs font-semibold text-on-surface-variant hover:text-primary cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restore Defaults</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary hover:bg-[#163B6B] text-white font-label text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving…' : 'Save & Publish Heritage'}</span>
            </button>
          </div>
        </div>

        {/* Sub-tab switcher */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-surface border border-outline w-fit max-w-full">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setSubTab(tab.key)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-label text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-on-surface-variant hover:text-primary hover:bg-surface-container'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: CHAIRMAN'S MESSAGE */}
      {subTab === 'chairman' && (
        <div className="bg-surface-container border border-outline rounded-2xl p-6 flex flex-col gap-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[11px] uppercase tracking-wide text-on-surface-variant font-semibold">
                Chairman Name *
              </span>
              <input
                type="text"
                value={chairman.name}
                onChange={(e) => setChairman({ ...chairman, name: e.target.value })}
                className="px-3 py-2 rounded-lg border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[11px] uppercase tracking-wide text-on-surface-variant font-semibold">
                Role / Title
              </span>
              <input
                type="text"
                value={chairman.role}
                onChange={(e) => setChairman({ ...chairman, role: e.target.value })}
                className="px-3 py-2 rounded-lg border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-[11px] uppercase tracking-wide text-on-surface-variant font-semibold">
                Office / Division
              </span>
              <input
                type="text"
                value={chairman.office}
                onChange={(e) => setChairman({ ...chairman, office: e.target.value })}
                className="px-3 py-2 rounded-lg border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="font-label text-[11px] uppercase tracking-wide text-on-surface-variant font-semibold">
              Short Quote / Excerpt (Shown Collapsed)
            </span>
            <textarea
              rows={2}
              value={chairman.excerpt}
              onChange={(e) => setChairman({ ...chairman, excerpt: e.target.value })}
              className="px-3 py-2 rounded-lg border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
            />
          </label>

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-[11px] uppercase tracking-wide text-on-surface-variant font-semibold">
                Full Message Paragraphs ({chairman.paragraphs.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  setChairman({ ...chairman, paragraphs: [...chairman.paragraphs, ''] })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-outline bg-surface hover:border-primary font-label text-xs font-semibold text-primary cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Paragraph</span>
              </button>
            </div>
            {chairman.paragraphs.map((para, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <textarea
                  rows={3}
                  value={para}
                  onChange={(e) => {
                    const next = [...chairman.paragraphs];
                    next[idx] = e.target.value;
                    setChairman({ ...chairman, paragraphs: next });
                  }}
                  placeholder={`Paragraph ${idx + 1}`}
                  className="flex-1 px-3 py-2 rounded-lg border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
                <button
                  type="button"
                  aria-label={`Remove paragraph ${idx + 1}`}
                  onClick={() =>
                    setChairman({
                      ...chairman,
                      paragraphs: chairman.paragraphs.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-2 rounded-lg border border-outline bg-surface text-[#B3261E] hover:bg-[#B3261E]/10 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: FORMER & CURRENT PRINCIPALS */}
      {subTab === 'principals' && (
        <div className="bg-surface-container border border-outline rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-outline flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-extrabold text-on-surface">
                Principals Archive ({principals.length} tenures)
              </h3>
              <p className="font-body text-xs text-on-surface-variant">
                Add new appointments, update dates, reorder, or mark the current Principal.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const maxSr = principals.reduce((m, p) => Math.max(m, p.sr), 0);
                setPrincipals([
                  {
                    sr: maxSr + 1,
                    name: '',
                    from: '',
                    to: 'Present',
                    duration: '',
                    current: false,
                  },
                  ...principals,
                ]);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-accent text-white font-label text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Principal Tenure</span>
            </button>
          </div>

          <div className="divide-y divide-outline/70">
            {principals.map((entry, idx) => (
              <div
                key={`${entry.sr}-${idx}`}
                className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-center hover:bg-surface/60"
              >
                <div className="lg:col-span-1">
                  <input
                    type="number"
                    min={1}
                    max={999}
                    aria-label={`Serial number row ${idx + 1}`}
                    value={entry.sr}
                    onChange={(e) => {
                      const next = [...principals];
                      next[idx] = { ...entry, sr: Number(e.target.value) || 1 };
                      setPrincipals(next);
                    }}
                    className="w-full px-2 py-1.5 rounded-lg border border-outline bg-surface font-label text-xs tabular-nums"
                  />
                </div>
                <div className="lg:col-span-4">
                  <input
                    type="text"
                    value={entry.name}
                    placeholder="Principal Full Name"
                    onChange={(e) => {
                      const next = [...principals];
                      next[idx] = { ...entry, name: e.target.value };
                      setPrincipals(next);
                    }}
                    className="w-full px-3 py-1.5 rounded-lg border border-outline bg-surface font-body text-xs text-on-surface"
                  />
                </div>
                <div className="lg:col-span-2">
                  <input
                    type="text"
                    value={entry.from}
                    placeholder="From (e.g. 02-05-2023)"
                    onChange={(e) => {
                      const next = [...principals];
                      next[idx] = { ...entry, from: e.target.value };
                      setPrincipals(next);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-outline bg-surface font-body text-xs tabular-nums"
                  />
                </div>
                <div className="lg:col-span-1">
                  <input
                    type="text"
                    value={entry.to}
                    placeholder="To"
                    onChange={(e) => {
                      const next = [...principals];
                      next[idx] = { ...entry, to: e.target.value };
                      setPrincipals(next);
                    }}
                    className="w-full px-2 py-1.5 rounded-lg border border-outline bg-surface font-body text-xs tabular-nums"
                  />
                </div>
                <div className="lg:col-span-2">
                  <input
                    type="text"
                    value={entry.duration}
                    placeholder="Duration"
                    onChange={(e) => {
                      const next = [...principals];
                      next[idx] = { ...entry, duration: e.target.value };
                      setPrincipals(next);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-outline bg-surface font-body text-xs"
                  />
                </div>
                <div className="lg:col-span-2 flex items-center justify-end gap-1.5">
                  <label className="inline-flex items-center gap-1 text-[11px] font-label text-on-surface-variant cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(entry.current)}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setPrincipals(
                          principals.map((p, i) => ({
                            ...p,
                            current: i === idx ? checked : checked ? false : p.current,
                          }))
                        );
                      }}
                    />
                    <span>Current</span>
                  </label>
                  <button
                    type="button"
                    aria-label="Move up"
                    onClick={() => movePrincipal(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 rounded-lg border border-outline bg-surface hover:border-primary disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Move down"
                    onClick={() => movePrincipal(idx, 1)}
                    disabled={idx === principals.length - 1}
                    className="p-1.5 rounded-lg border border-outline bg-surface hover:border-primary disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${entry.name || 'principal row'}`}
                    onClick={() => setPrincipals(principals.filter((_, i) => i !== idx))}
                    className="p-1.5 rounded-lg border border-outline bg-surface text-[#B3261E] hover:bg-[#B3261E]/10 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: DONORS & BENEFACTORS */}
      {subTab === 'donors' && (
        <div className="bg-surface-container border border-outline rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-outline flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-surface border border-outline">
              {(
                [
                  { key: 'school-land', label: `School Land (${schoolLandDonors.length})` },
                  { key: 'agri-land', label: `Agri Land (${agriLandDonors.length})` },
                  { key: 'cash', label: `Cash Donors (${cashDonors.length})` },
                  { key: 'special', label: `Special & Carnival (${specialDonors.length})` },
                ] as { key: DonorKind; label: string }[]
              ).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setDonorKind(item.key)}
                  className={`px-3 py-1 rounded-md font-label text-xs font-semibold cursor-pointer whitespace-nowrap ${
                    donorKind === item.key
                      ? 'bg-primary text-white'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                if (donorKind === 'school-land' || donorKind === 'agri-land') {
                  setActiveLandList([
                    { name: '', area: '', location: 'Mirpurkhas' },
                    ...activeLandList,
                  ]);
                } else {
                  setActiveMoneyList([{ name: '', amount: '', note: '' }, ...activeMoneyList]);
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-accent text-white font-label text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Donor</span>
            </button>
          </div>

          {(donorKind === 'school-land' || donorKind === 'agri-land') ? (
            <div className="divide-y divide-outline/70">
              {activeLandList.map((d, idx) => (
                <div
                  key={idx}
                  className="p-3.5 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center"
                >
                  <input
                    type="text"
                    value={d.name}
                    placeholder="Donor Name"
                    onChange={(e) => {
                      const next = [...activeLandList];
                      next[idx] = { ...d, name: e.target.value };
                      setActiveLandList(next);
                    }}
                    className="md:col-span-6 px-3 py-1.5 rounded-lg border border-outline bg-surface font-body text-xs"
                  />
                  <input
                    type="text"
                    value={d.area}
                    placeholder="e.g. 5-00 Acres"
                    onChange={(e) => {
                      const next = [...activeLandList];
                      next[idx] = { ...d, area: e.target.value };
                      setActiveLandList(next);
                    }}
                    className="md:col-span-3 px-3 py-1.5 rounded-lg border border-outline bg-surface font-body text-xs tabular-nums"
                  />
                  <div className="md:col-span-3 flex items-center gap-2">
                    <input
                      type="text"
                      value={d.location}
                      placeholder="Location"
                      onChange={(e) => {
                        const next = [...activeLandList];
                        next[idx] = { ...d, location: e.target.value };
                        setActiveLandList(next);
                      }}
                      className="flex-1 px-3 py-1.5 rounded-lg border border-outline bg-surface font-body text-xs"
                    />
                    <button
                      type="button"
                      aria-label={`Remove donor ${d.name || idx + 1}`}
                      onClick={() => setActiveLandList(activeLandList.filter((_, i) => i !== idx))}
                      className="p-1.5 rounded-lg border border-outline bg-surface text-[#B3261E] hover:bg-[#B3261E]/10 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="divide-y divide-outline/70 max-h-[540px] overflow-y-auto">
              {activeMoneyList.map((d, idx) => (
                <div
                  key={idx}
                  className="p-3.5 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center"
                >
                  <input
                    type="text"
                    value={d.name}
                    placeholder="Donor / Organization"
                    onChange={(e) => {
                      const next = [...activeMoneyList];
                      next[idx] = { ...d, name: e.target.value };
                      setActiveMoneyList(next);
                    }}
                    className="md:col-span-5 px-3 py-1.5 rounded-lg border border-outline bg-surface font-body text-xs"
                  />
                  <input
                    type="text"
                    value={d.amount}
                    placeholder="e.g. Rs. 100,000"
                    onChange={(e) => {
                      const next = [...activeMoneyList];
                      next[idx] = { ...d, amount: e.target.value };
                      setActiveMoneyList(next);
                    }}
                    className="md:col-span-3 px-3 py-1.5 rounded-lg border border-outline bg-surface font-body text-xs tabular-nums"
                  />
                  <div className="md:col-span-4 flex items-center gap-2">
                    <input
                      type="text"
                      value={d.note ?? ''}
                      placeholder="Note / Event (optional)"
                      onChange={(e) => {
                        const next = [...activeMoneyList];
                        next[idx] = { ...d, note: e.target.value };
                        setActiveMoneyList(next);
                      }}
                      className="flex-1 px-3 py-1.5 rounded-lg border border-outline bg-surface font-body text-xs"
                    />
                    <button
                      type="button"
                      aria-label={`Remove donor ${d.name || idx + 1}`}
                      onClick={() => setActiveMoneyList(activeMoneyList.filter((_, i) => i !== idx))}
                      className="p-1.5 rounded-lg border border-outline bg-surface text-[#B3261E] hover:bg-[#B3261E]/10 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: SCHOOL MANAGEMENT TEAM (SMT) CHART */}
      {subTab === 'smt' && (
        <div className="bg-surface-container border border-outline rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-outline flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-extrabold text-on-surface">
                School Management Team ({managementTeam.length} members)
              </h3>
              <p className="font-body text-xs text-on-surface-variant">
                Assign each member to Executive Head, HOD / In-Charge, or Section &amp; Admin tier.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setManagementTeam([
                  ...managementTeam,
                  {
                    name: '',
                    designation: 'Subject Specialist',
                    unit: '',
                    responsibility: '',
                    tier: 'hod',
                  },
                ])
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-accent text-white font-label text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add SMT Member</span>
            </button>
          </div>

          <div className="divide-y divide-outline/70">
            {managementTeam.map((m, idx) => (
              <div
                key={idx}
                className="p-4 flex flex-col gap-2.5 hover:bg-surface/50"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
                  <input
                    type="text"
                    value={m.name}
                    placeholder="Full Name"
                    onChange={(e) => {
                      const next = [...managementTeam];
                      next[idx] = { ...m, name: e.target.value };
                      setManagementTeam(next);
                    }}
                    className="md:col-span-3 px-3 py-1.5 rounded-lg border border-outline bg-surface font-body text-xs"
                  />
                  <input
                    type="text"
                    value={m.designation}
                    placeholder="Designation"
                    onChange={(e) => {
                      const next = [...managementTeam];
                      next[idx] = { ...m, designation: e.target.value };
                      setManagementTeam(next);
                    }}
                    className="md:col-span-3 px-3 py-1.5 rounded-lg border border-outline bg-surface font-body text-xs"
                  />
                  <input
                    type="text"
                    value={m.unit}
                    placeholder="Department / Unit"
                    onChange={(e) => {
                      const next = [...managementTeam];
                      next[idx] = { ...m, unit: e.target.value };
                      setManagementTeam(next);
                    }}
                    className="md:col-span-3 px-3 py-1.5 rounded-lg border border-outline bg-surface font-body text-xs"
                  />
                  <div className="md:col-span-3 flex items-center gap-2">
                    <select
                      aria-label={`Tier for ${m.name || idx + 1}`}
                      value={m.tier}
                      onChange={(e) => {
                        const next = [...managementTeam];
                        next[idx] = {
                          ...m,
                          tier: e.target.value as HeritageSmtMemberRecord['tier'],
                        };
                        setManagementTeam(next);
                      }}
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-outline bg-surface font-body text-xs"
                    >
                      <option value="executive">Executive Head</option>
                      <option value="hod">HOD / In-Charge</option>
                      <option value="section">Admin / Section Head</option>
                    </select>
                    <button
                      type="button"
                      aria-label={`Remove ${m.name || 'SMT member'}`}
                      onClick={() => setManagementTeam(managementTeam.filter((_, i) => i !== idx))}
                      className="p-1.5 rounded-lg border border-outline bg-surface text-[#B3261E] hover:bg-[#B3261E]/10 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <input
                  type="text"
                  value={m.responsibility}
                  placeholder="Key responsibility summary"
                  onChange={(e) => {
                    const next = [...managementTeam];
                    next[idx] = { ...m, responsibility: e.target.value };
                    setManagementTeam(next);
                  }}
                  className="w-full px-3 py-1.5 rounded-lg border border-outline bg-surface font-body text-xs text-on-surface-variant"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
