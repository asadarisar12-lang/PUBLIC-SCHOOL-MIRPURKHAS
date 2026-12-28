import { FormEvent, useEffect, useState } from 'react';
import {
  Building2,
  Compass,
  Images,
  LayoutGrid,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react';
import {
  DEFAULT_ABOUT_SECTION,
  DEFAULT_EXPLORE_SECTION,
  DEFAULT_FACILITIES_SECTION,
  DEFAULT_GALLERY_SECTION,
  DEFAULT_HERO_SECTION,
  DEFAULT_PRINCIPAL_SECTION,
  DEFAULT_STATS_SECTION,
} from '../data/psmSectionDefaults';
import type {
  AboutSectionOverride,
  ExploreSectionOverride,
  FacilitiesSectionOverride,
  GallerySectionOverride,
  HeroSectionOverride,
  PrincipalSectionOverride,
  SectionsOverrideConfig,
  StatsSectionOverride,
  UploadedMediaRecord,
} from '../utils/adminAuthHelpers';
import { AdminImagePicker } from './AdminImagePicker';

type SectionKey = 'principal' | 'hero' | 'about' | 'stats' | 'explore' | 'facilities' | 'gallery';

interface AdminSectionsEditorProps {
  sectionsOverride: SectionsOverrideConfig | null;
  uploadedMedia: UploadedMediaRecord[];
  onUploadFile: (file: File, label: string) => Promise<string | null>;
  onDeleteUploaded: (filename: string) => Promise<void>;
  onSaveSections: (next: SectionsOverrideConfig) => Promise<void>;
  onResetAllSections: () => Promise<void>;
}

const SECTION_TABS: { key: SectionKey; label: string; icon: typeof Sparkles }[] = [
  { key: 'principal', label: 'Principal Bio & Pic', icon: UserCheck },
  { key: 'hero', label: 'Hero & Mosaic', icon: Sparkles },
  { key: 'about', label: 'About PSM', icon: Building2 },
  { key: 'stats', label: 'Stats Strip', icon: LayoutGrid },
  { key: 'explore', label: 'Discover Cards', icon: Compass },
  { key: 'facilities', label: 'Facilities', icon: Building2 },
  { key: 'gallery', label: 'Life Gallery', icon: Images },
];

export function AdminSectionsEditor({
  sectionsOverride,
  uploadedMedia,
  onUploadFile,
  onDeleteUploaded,
  onSaveSections,
  onResetAllSections,
}: AdminSectionsEditorProps) {
  const [activeSection, setActiveSection] = useState<SectionKey>('principal');
  const [saving, setSaving] = useState(false);

  const [heroDraft, setHeroDraft] = useState<HeroSectionOverride>(
    () => sectionsOverride?.hero ?? DEFAULT_HERO_SECTION
  );
  const [statsDraft, setStatsDraft] = useState<StatsSectionOverride>(
    () => sectionsOverride?.stats ?? DEFAULT_STATS_SECTION
  );
  const [principalDraft, setPrincipalDraft] = useState<PrincipalSectionOverride>(
    () => sectionsOverride?.principal ?? DEFAULT_PRINCIPAL_SECTION
  );
  const [aboutDraft, setAboutDraft] = useState<AboutSectionOverride>(
    () => sectionsOverride?.about ?? DEFAULT_ABOUT_SECTION
  );
  const [exploreDraft, setExploreDraft] = useState<ExploreSectionOverride>(
    () => sectionsOverride?.explore ?? DEFAULT_EXPLORE_SECTION
  );
  const [facilitiesDraft, setFacilitiesDraft] = useState<FacilitiesSectionOverride>(
    () => sectionsOverride?.facilities ?? DEFAULT_FACILITIES_SECTION
  );
  const [galleryDraft, setGalleryDraft] = useState<GallerySectionOverride>(
    () => sectionsOverride?.gallery ?? DEFAULT_GALLERY_SECTION
  );

  useEffect(() => {
    setHeroDraft(sectionsOverride?.hero ?? DEFAULT_HERO_SECTION);
    setStatsDraft(sectionsOverride?.stats ?? DEFAULT_STATS_SECTION);
    setPrincipalDraft(sectionsOverride?.principal ?? DEFAULT_PRINCIPAL_SECTION);
    setAboutDraft(sectionsOverride?.about ?? DEFAULT_ABOUT_SECTION);
    setExploreDraft(sectionsOverride?.explore ?? DEFAULT_EXPLORE_SECTION);
    setFacilitiesDraft(sectionsOverride?.facilities ?? DEFAULT_FACILITIES_SECTION);
    setGalleryDraft(sectionsOverride?.gallery ?? DEFAULT_GALLERY_SECTION);
  }, [sectionsOverride]);

  const handleSaveActiveSection = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const nextPayload: SectionsOverrideConfig = {
        ...(sectionsOverride ?? {}),
      };
      if (activeSection === 'hero') nextPayload.hero = heroDraft;
      if (activeSection === 'stats') nextPayload.stats = statsDraft;
      if (activeSection === 'principal') nextPayload.principal = principalDraft;
      if (activeSection === 'about') nextPayload.about = aboutDraft;
      if (activeSection === 'explore') nextPayload.explore = exploreDraft;
      if (activeSection === 'facilities') nextPayload.facilities = facilitiesDraft;
      if (activeSection === 'gallery') nextPayload.gallery = galleryDraft;
      await onSaveSections(nextPayload);
    } finally {
      setSaving(false);
    }
  };

  const handleResetActiveSection = async () => {
    setSaving(true);
    try {
      const nextPayload: SectionsOverrideConfig = {
        ...(sectionsOverride ?? {}),
      };
      delete nextPayload[activeSection];
      if (activeSection === 'hero') setHeroDraft(DEFAULT_HERO_SECTION);
      if (activeSection === 'stats') setStatsDraft(DEFAULT_STATS_SECTION);
      if (activeSection === 'principal') setPrincipalDraft(DEFAULT_PRINCIPAL_SECTION);
      if (activeSection === 'about') setAboutDraft(DEFAULT_ABOUT_SECTION);
      if (activeSection === 'explore') setExploreDraft(DEFAULT_EXPLORE_SECTION);
      if (activeSection === 'facilities') setFacilitiesDraft(DEFAULT_FACILITIES_SECTION);
      if (activeSection === 'gallery') setGalleryDraft(DEFAULT_GALLERY_SECTION);
      await onSaveSections(nextPayload);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header & Section Selector */}
      <div className="bg-surface-container border border-outline rounded-[24px] p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-black uppercase text-on-surface flex items-center gap-2">
              <Images className="w-5 h-5 text-accent" />
              <span>Section-by-Section Pictures, Bio &amp; Titles</span>
            </h2>
            <p className="font-body text-xs text-on-surface-variant mt-0.5">
              Select any website section below to upload new photos or edit titles, subtitles, and bios. Changes publish live across the entire school portal.
            </p>
          </div>
          <button
            type="button"
            onClick={onResetAllSections}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-outline bg-surface text-xs font-label font-semibold text-on-surface-variant hover:text-[#B3261E] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All Sections</span>
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Website Sections Editor"
          className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-surface border border-outline"
        >
          {SECTION_TABS.map((sec) => {
            const Icon = sec.icon;
            const active = activeSection === sec.key;
            const customized = Boolean(sectionsOverride?.[sec.key]);
            return (
              <button
                key={sec.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveSection(sec.key)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-label text-xs font-semibold cursor-pointer transition-colors ${
                  active
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-on-surface-variant hover:text-primary hover:bg-surface-container'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{sec.label}</span>
                {customized && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-emerald-300' : 'bg-accent'}`}
                    title="Customized"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Section Editor Form */}
      <form
        onSubmit={handleSaveActiveSection}
        className="bg-surface-container border border-outline rounded-[24px] p-5 sm:p-7 flex flex-col gap-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline pb-4">
          <h3 className="font-display text-xl font-black uppercase text-on-surface">
            Editing: {SECTION_TABS.find((t) => t.key === activeSection)?.label}
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetActiveSection}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-outline bg-surface text-xs font-label font-semibold text-on-surface-variant hover:text-primary cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Section</span>
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-primary text-white py-2 px-5 font-label text-xs uppercase tracking-wider font-bold hover:bg-[#163B6B] cursor-pointer disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save & Publish Section'}</span>
            </button>
          </div>
        </div>

        {/* 1. PRINCIPAL BIO & PICTURE */}
        {activeSection === 'principal' && (
          <div className="flex flex-col gap-5">
            <AdminImagePicker
              label="Principal Official Portrait Photo"
              value={principalDraft.photo}
              onChange={(url) => setPrincipalDraft({ ...principalDraft, photo: url })}
              uploadedMedia={uploadedMedia}
              onUploadFile={onUploadFile}
              onDeleteUploaded={onDeleteUploaded}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Section Kicker
                </span>
                <input
                  type="text"
                  value={principalDraft.kicker}
                  onChange={(e) => setPrincipalDraft({ ...principalDraft, kicker: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Principal Full Name *
                </span>
                <input
                  type="text"
                  required
                  value={principalDraft.name}
                  onChange={(e) => setPrincipalDraft({ ...principalDraft, name: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Official Title / Role *
                </span>
                <input
                  type="text"
                  required
                  value={principalDraft.role}
                  onChange={(e) => setPrincipalDraft({ ...principalDraft, role: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Institution Line
                </span>
                <input
                  type="text"
                  value={principalDraft.institution}
                  onChange={(e) =>
                    setPrincipalDraft({ ...principalDraft, institution: e.target.value })
                  }
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Academic Qualifications
                </span>
                <input
                  type="text"
                  value={principalDraft.qualifications}
                  onChange={(e) =>
                    setPrincipalDraft({ ...principalDraft, qualifications: e.target.value })
                  }
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Leadership Background
                </span>
                <input
                  type="text"
                  value={principalDraft.previousRole}
                  onChange={(e) =>
                    setPrincipalDraft({ ...principalDraft, previousRole: e.target.value })
                  }
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>
              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Academic Focus Summary
                </span>
                <input
                  type="text"
                  value={principalDraft.academicFocus}
                  onChange={(e) =>
                    setPrincipalDraft({ ...principalDraft, academicFocus: e.target.value })
                  }
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Office Phone
                </span>
                <input
                  type="text"
                  value={principalDraft.phone}
                  onChange={(e) => setPrincipalDraft({ ...principalDraft, phone: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Official Email
                </span>
                <input
                  type="email"
                  value={principalDraft.email}
                  onChange={(e) => setPrincipalDraft({ ...principalDraft, email: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                Featured Quote / Bio Excerpt
              </span>
              <textarea
                rows={3}
                value={principalDraft.quote}
                onChange={(e) => setPrincipalDraft({ ...principalDraft, quote: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                Full Official Message Paragraphs (one paragraph per line)
              </span>
              <textarea
                rows={6}
                value={principalDraft.fullMessage.join('\n\n')}
                onChange={(e) =>
                  setPrincipalDraft({
                    ...principalDraft,
                    fullMessage: e.target.value
                      .split(/\n{2,}|\n/)
                      .map((p) => p.trim())
                      .filter(Boolean),
                  })
                }
                className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
              />
            </label>
          </div>
        )}

        {/* 2. HERO & MOSAIC */}
        {activeSection === 'hero' && (
          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Top Kicker Label
                </span>
                <input
                  type="text"
                  value={heroDraft.kicker}
                  onChange={(e) => setHeroDraft({ ...heroDraft, kicker: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>
              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Main Hero Headline *
                </span>
                <input
                  type="text"
                  required
                  value={heroDraft.headline}
                  onChange={(e) => setHeroDraft({ ...heroDraft, headline: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>
              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Hero Subtitle / Bio
                </span>
                <textarea
                  rows={2}
                  value={heroDraft.subtitle}
                  onChange={(e) => setHeroDraft({ ...heroDraft, subtitle: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Primary Button Label
                </span>
                <input
                  type="text"
                  value={heroDraft.primaryCta}
                  onChange={(e) => setHeroDraft({ ...heroDraft, primaryCta: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Secondary Button Label
                </span>
                <input
                  type="text"
                  value={heroDraft.secondaryCta}
                  onChange={(e) => setHeroDraft({ ...heroDraft, secondaryCta: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </label>
            </div>

            {(['col1Photos', 'col2Photos', 'col3Photos'] as const).map((colKey, colIdx) => (
              <div
                key={colKey}
                className="rounded-2xl bg-surface border border-outline p-4 flex flex-col gap-3"
              >
                <span className="font-display text-sm font-extrabold uppercase text-primary">
                  Hero Photo Mosaic — Column {colIdx + 1} ({heroDraft[colKey].length} photos)
                </span>
                <div className="grid grid-cols-1 gap-3">
                  {heroDraft[colKey].map((photo, idx) => (
                    <div key={`${colKey}-${idx}`} className="flex flex-col gap-2">
                      <AdminImagePicker
                        label={`Column ${colIdx + 1} · Photo ${idx + 1}`}
                        value={photo.src}
                        onChange={(nextUrl) => {
                          const updated = heroDraft[colKey].map((p, i) =>
                            i === idx ? { ...p, src: nextUrl } : p
                          );
                          setHeroDraft({ ...heroDraft, [colKey]: updated });
                        }}
                        uploadedMedia={uploadedMedia}
                        onUploadFile={onUploadFile}
                        onDeleteUploaded={onDeleteUploaded}
                      />
                      <input
                        type="text"
                        value={photo.alt}
                        onChange={(e) => {
                          const updated = heroDraft[colKey].map((p, i) =>
                            i === idx ? { ...p, alt: e.target.value } : p
                          );
                          setHeroDraft({ ...heroDraft, [colKey]: updated });
                        }}
                        placeholder="Photo caption / alt description"
                        className="px-3 py-1.5 rounded-xl border border-outline bg-surface-container font-body text-xs text-on-surface"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 3. ABOUT PSM */}
        {activeSection === 'about' && (
          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Kicker Label
                </span>
                <input
                  type="text"
                  value={aboutDraft.kicker}
                  onChange={(e) => setAboutDraft({ ...aboutDraft, kicker: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Badge Label (e.g. EST. 1978)
                </span>
                <input
                  type="text"
                  value={aboutDraft.estBadge}
                  onChange={(e) => setAboutDraft({ ...aboutDraft, estBadge: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Main Headline *
                </span>
                <input
                  type="text"
                  required
                  value={aboutDraft.headline}
                  onChange={(e) => setAboutDraft({ ...aboutDraft, headline: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  School Overview Bio
                </span>
                <textarea
                  rows={2}
                  value={aboutDraft.description}
                  onChange={(e) => setAboutDraft({ ...aboutDraft, description: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Our Vision Statement
                </span>
                <textarea
                  rows={3}
                  value={aboutDraft.vision}
                  onChange={(e) => setAboutDraft({ ...aboutDraft, vision: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Our Mission Statement
                </span>
                <textarea
                  rows={3}
                  value={aboutDraft.mission}
                  onChange={(e) => setAboutDraft({ ...aboutDraft, mission: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface"
                />
              </label>
            </div>

            <div className="flex flex-col gap-3">
              <AdminImagePicker
                label="About Showcase — Main Campus Photo"
                value={aboutDraft.photoMain}
                onChange={(url) => setAboutDraft({ ...aboutDraft, photoMain: url })}
                uploadedMedia={uploadedMedia}
                onUploadFile={onUploadFile}
                onDeleteUploaded={onDeleteUploaded}
              />
              <AdminImagePicker
                label="About Showcase — Classroom / Activity Photo 1"
                value={aboutDraft.photoSub1}
                onChange={(url) => setAboutDraft({ ...aboutDraft, photoSub1: url })}
                uploadedMedia={uploadedMedia}
                onUploadFile={onUploadFile}
                onDeleteUploaded={onDeleteUploaded}
              />
              <AdminImagePicker
                label="About Showcase — Campus Photo 2"
                value={aboutDraft.photoSub2}
                onChange={(url) => setAboutDraft({ ...aboutDraft, photoSub2: url })}
                uploadedMedia={uploadedMedia}
                onUploadFile={onUploadFile}
                onDeleteUploaded={onDeleteUploaded}
              />
            </div>
          </div>
        )}

        {/* 4. CAMPUS STATS STRIP */}
        {activeSection === 'stats' && (
          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Kicker
                </span>
                <input
                  type="text"
                  value={statsDraft.kicker}
                  onChange={(e) => setStatsDraft({ ...statsDraft, kicker: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Section Heading
                </span>
                <input
                  type="text"
                  value={statsDraft.heading}
                  onChange={(e) => setStatsDraft({ ...statsDraft, heading: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Subtitle Description
                </span>
                <input
                  type="text"
                  value={statsDraft.description}
                  onChange={(e) => setStatsDraft({ ...statsDraft, description: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {statsDraft.items.map((stat, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-surface border border-outline p-4 flex flex-col gap-2.5"
                >
                  <span className="font-label text-[10.5px] uppercase font-bold text-accent">
                    Stat Tile #{idx + 1}
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-[10px] uppercase text-on-surface-variant">
                        Number
                      </span>
                      <input
                        type="number"
                        value={stat.value}
                        onChange={(e) => {
                          const val = Number(e.target.value) || 0;
                          setStatsDraft({
                            ...statsDraft,
                            items: statsDraft.items.map((s, i) =>
                              i === idx ? { ...s, value: val } : s
                            ),
                          });
                        }}
                        className="px-2.5 py-1.5 rounded-xl border border-outline bg-surface-container font-body text-xs"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-[10px] uppercase text-on-surface-variant">
                        Suffix
                      </span>
                      <input
                        type="text"
                        value={stat.suffix}
                        onChange={(e) => {
                          setStatsDraft({
                            ...statsDraft,
                            items: statsDraft.items.map((s, i) =>
                              i === idx ? { ...s, suffix: e.target.value } : s
                            ),
                          });
                        }}
                        className="px-2.5 py-1.5 rounded-xl border border-outline bg-surface-container font-body text-xs"
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={stat.label}
                    onChange={(e) => {
                      setStatsDraft({
                        ...statsDraft,
                        items: statsDraft.items.map((s, i) =>
                          i === idx ? { ...s, label: e.target.value } : s
                        ),
                      });
                    }}
                    placeholder="Title"
                    className="px-2.5 py-1.5 rounded-xl border border-outline bg-surface-container font-body text-xs"
                  />
                  <input
                    type="text"
                    value={stat.sublabel}
                    onChange={(e) => {
                      setStatsDraft({
                        ...statsDraft,
                        items: statsDraft.items.map((s, i) =>
                          i === idx ? { ...s, sublabel: e.target.value } : s
                        ),
                      });
                    }}
                    placeholder="Sublabel"
                    className="px-2.5 py-1.5 rounded-xl border border-outline bg-surface-container font-body text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. DISCOVER EVERY PAGE CARDS */}
        {activeSection === 'explore' && (
          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Kicker
                </span>
                <input
                  type="text"
                  value={exploreDraft.kicker}
                  onChange={(e) => setExploreDraft({ ...exploreDraft, kicker: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Section Heading
                </span>
                <input
                  type="text"
                  value={exploreDraft.heading}
                  onChange={(e) => setExploreDraft({ ...exploreDraft, heading: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm"
                />
              </label>
              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Subtitle
                </span>
                <input
                  type="text"
                  value={exploreDraft.subtitle}
                  onChange={(e) => setExploreDraft({ ...exploreDraft, subtitle: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {exploreDraft.cards.map((card, idx) => (
                <div
                  key={card.id}
                  className="rounded-2xl bg-surface border border-outline p-4 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-label text-[11px] uppercase font-bold text-primary">
                      Card: {card.title}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={card.kicker}
                      onChange={(e) => {
                        setExploreDraft({
                          ...exploreDraft,
                          cards: exploreDraft.cards.map((c, i) =>
                            i === idx ? { ...c, kicker: e.target.value } : c
                          ),
                        });
                      }}
                      placeholder="Badge kicker"
                      className="px-3 py-1.5 rounded-xl border border-outline bg-surface-container font-body text-xs"
                    />
                    <input
                      type="text"
                      value={card.title}
                      onChange={(e) => {
                        setExploreDraft({
                          ...exploreDraft,
                          cards: exploreDraft.cards.map((c, i) =>
                            i === idx ? { ...c, title: e.target.value } : c
                          ),
                        });
                      }}
                      placeholder="Card Title"
                      className="px-3 py-1.5 rounded-xl border border-outline bg-surface-container font-body text-xs"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={card.desc}
                    onChange={(e) => {
                      setExploreDraft({
                        ...exploreDraft,
                        cards: exploreDraft.cards.map((c, i) =>
                          i === idx ? { ...c, desc: e.target.value } : c
                        ),
                      });
                    }}
                    placeholder="Card description"
                    className="px-3 py-1.5 rounded-xl border border-outline bg-surface-container font-body text-xs"
                  />
                  <AdminImagePicker
                    label={`Cover Picture`}
                    value={card.img}
                    onChange={(url) => {
                      setExploreDraft({
                        ...exploreDraft,
                        cards: exploreDraft.cards.map((c, i) =>
                          i === idx ? { ...c, img: url } : c
                        ),
                      });
                    }}
                    uploadedMedia={uploadedMedia}
                    onUploadFile={onUploadFile}
                    onDeleteUploaded={onDeleteUploaded}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. FACILITIES CARDS */}
        {activeSection === 'facilities' && (
          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Location Kicker
                </span>
                <input
                  type="text"
                  value={facilitiesDraft.kicker}
                  onChange={(e) =>
                    setFacilitiesDraft({ ...facilitiesDraft, kicker: e.target.value })
                  }
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Facilities Page Title
                </span>
                <input
                  type="text"
                  value={facilitiesDraft.heading}
                  onChange={(e) =>
                    setFacilitiesDraft({ ...facilitiesDraft, heading: e.target.value })
                  }
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm"
                />
              </label>
              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Subtitle
                </span>
                <input
                  type="text"
                  value={facilitiesDraft.subtitle}
                  onChange={(e) =>
                    setFacilitiesDraft({ ...facilitiesDraft, subtitle: e.target.value })
                  }
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {facilitiesDraft.cards.map((card, idx) => (
                <div
                  key={card.id}
                  className="rounded-2xl bg-surface border border-outline p-4 flex flex-col gap-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-[10.5px] uppercase text-on-surface-variant font-bold">
                        Kicker Badge
                      </span>
                      <input
                        type="text"
                        value={card.kicker}
                        onChange={(e) => {
                          setFacilitiesDraft({
                            ...facilitiesDraft,
                            cards: facilitiesDraft.cards.map((c, i) =>
                              i === idx ? { ...c, kicker: e.target.value } : c
                            ),
                          });
                        }}
                        className="px-3 py-1.5 rounded-xl border border-outline bg-surface-container font-body text-xs"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-[10.5px] uppercase text-on-surface-variant font-bold">
                        Facility Title
                      </span>
                      <input
                        type="text"
                        value={card.title}
                        onChange={(e) => {
                          setFacilitiesDraft({
                            ...facilitiesDraft,
                            cards: facilitiesDraft.cards.map((c, i) =>
                              i === idx ? { ...c, title: e.target.value } : c
                            ),
                          });
                        }}
                        className="px-3 py-1.5 rounded-xl border border-outline bg-surface-container font-body text-xs"
                      />
                    </label>
                    <label className="flex flex-col gap-1 sm:col-span-2">
                      <span className="font-label text-[10.5px] uppercase text-on-surface-variant font-bold">
                        Description
                      </span>
                      <input
                        type="text"
                        value={card.desc}
                        onChange={(e) => {
                          setFacilitiesDraft({
                            ...facilitiesDraft,
                            cards: facilitiesDraft.cards.map((c, i) =>
                              i === idx ? { ...c, desc: e.target.value } : c
                            ),
                          });
                        }}
                        className="px-3 py-1.5 rounded-xl border border-outline bg-surface-container font-body text-xs"
                      />
                    </label>
                    <label className="flex flex-col gap-1 sm:col-span-2">
                      <span className="font-label text-[10.5px] uppercase text-on-surface-variant font-bold">
                        Bullet Highlights (comma-separated)
                      </span>
                      <input
                        type="text"
                        value={card.points.join(', ')}
                        onChange={(e) => {
                          const pts = e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean);
                          setFacilitiesDraft({
                            ...facilitiesDraft,
                            cards: facilitiesDraft.cards.map((c, i) =>
                              i === idx ? { ...c, points: pts } : c
                            ),
                          });
                        }}
                        className="px-3 py-1.5 rounded-xl border border-outline bg-surface-container font-body text-xs"
                      />
                    </label>
                  </div>

                  <AdminImagePicker
                    label={`${card.title} Picture`}
                    value={card.img}
                    onChange={(url) => {
                      setFacilitiesDraft({
                        ...facilitiesDraft,
                        cards: facilitiesDraft.cards.map((c, i) =>
                          i === idx ? { ...c, img: url } : c
                        ),
                      });
                    }}
                    uploadedMedia={uploadedMedia}
                    onUploadFile={onUploadFile}
                    onDeleteUploaded={onDeleteUploaded}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 7. LIFE AT PSM GALLERY */}
        {activeSection === 'gallery' && (
          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Archive Kicker
                </span>
                <input
                  type="text"
                  value={galleryDraft.kicker}
                  onChange={(e) => setGalleryDraft({ ...galleryDraft, kicker: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Gallery Title
                </span>
                <input
                  type="text"
                  value={galleryDraft.heading}
                  onChange={(e) => setGalleryDraft({ ...galleryDraft, heading: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm"
                />
              </label>
              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Top Subtitle
                </span>
                <input
                  type="text"
                  value={galleryDraft.subtitle}
                  onChange={(e) => setGalleryDraft({ ...galleryDraft, subtitle: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm"
                />
              </label>
              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Bottom Description
                </span>
                <input
                  type="text"
                  value={galleryDraft.footerText}
                  onChange={(e) => setGalleryDraft({ ...galleryDraft, footerText: e.target.value })}
                  className="px-3.5 py-2 rounded-xl border border-outline bg-surface font-body text-sm"
                />
              </label>
            </div>

            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-extrabold uppercase text-primary">
                Gallery Slides ({galleryDraft.items.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  setGalleryDraft({
                    ...galleryDraft,
                    items: [
                      {
                        src: DEFAULT_GALLERY_SECTION.items[0]?.src ?? '',
                        caption: 'New Campus Photo — PSM Mirpurkhas',
                      },
                      ...galleryDraft.items,
                    ],
                  })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-accent text-white font-label text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Slide</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {galleryDraft.items.map((item, idx) => (
                <div
                  key={`gal-edit-${idx}`}
                  className="rounded-2xl bg-surface border border-outline p-4 flex flex-col gap-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-[10.5px] uppercase font-bold text-primary">
                      Slide #{idx + 1}
                    </span>
                    {galleryDraft.items.length > 2 && (
                      <button
                        type="button"
                        onClick={() =>
                          setGalleryDraft({
                            ...galleryDraft,
                            items: galleryDraft.items.filter((_, i) => i !== idx),
                          })
                        }
                        aria-label={`Remove slide ${idx + 1}`}
                        className="p-1.5 rounded-full border border-outline text-[#B3261E] hover:bg-[#B3261E]/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={item.caption}
                    onChange={(e) => {
                      setGalleryDraft({
                        ...galleryDraft,
                        items: galleryDraft.items.map((it, i) =>
                          i === idx ? { ...it, caption: e.target.value } : it
                        ),
                      });
                    }}
                    placeholder="Caption shown in lightbox"
                    className="px-3 py-1.5 rounded-xl border border-outline bg-surface-container font-body text-xs"
                  />
                  <AdminImagePicker
                    label={`Slide #${idx + 1} Picture`}
                    value={item.src}
                    onChange={(url) => {
                      setGalleryDraft({
                        ...galleryDraft,
                        items: galleryDraft.items.map((it, i) =>
                          i === idx ? { ...it, src: url } : it
                        ),
                      });
                    }}
                    uploadedMedia={uploadedMedia}
                    onUploadFile={onUploadFile}
                    onDeleteUploaded={onDeleteUploaded}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
