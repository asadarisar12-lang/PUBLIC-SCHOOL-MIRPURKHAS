import { ChangeEvent, FormEvent, useRef, useState } from 'react';
import {
  Download,
  ExternalLink,
  FileText,
  FolderOpen,
  Loader2,
  Mail,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  ManagedDownloadDoc,
  NewsletterSubscriber,
  UploadedDocumentRecord,
} from '../utils/adminAuthHelpers';

interface AdminResourcesNewsletterPanelProps {
  downloads: ManagedDownloadDoc[];
  uploadedDocuments: UploadedDocumentRecord[];
  subscribers: NewsletterSubscriber[];
  onSaveDownloads: (next: ManagedDownloadDoc[]) => Promise<void>;
  onResetDownloads: () => Promise<void>;
  onUploadDocument: (file: File, label: string) => Promise<UploadedDocumentRecord | null>;
  onDeleteDocument: (filename: string) => Promise<void>;
  onDeleteSubscriber: (id: string) => Promise<void>;
}

function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

const EMPTY_DOC = (): ManagedDownloadDoc => ({
  id: '',
  category: 'Admissions',
  title: '',
  tinyMeta: '',
  shortDesc: '',
  fileName: '',
  updatedLabel: 'Session 2026–27',
  officePhone: '+92 333 2684955',
  officeLabel: 'Administration Office',
  sections: [{ heading: 'Schedule & Instructions', lines: [] }],
  pdfUrl: undefined,
  pdfSizeBytes: undefined,
});

export function AdminResourcesNewsletterPanel({
  downloads,
  uploadedDocuments,
  subscribers,
  onSaveDownloads,
  onResetDownloads,
  onUploadDocument,
  onDeleteDocument,
  onDeleteSubscriber,
}: AdminResourcesNewsletterPanelProps) {
  const [subTab, setSubTab] = useState<'downloads' | 'subscribers'>('downloads');
  const [editIdx, setEditIdx] = useState<number>(-1);
  const [draft, setDraft] = useState<ManagedDownloadDoc>(EMPTY_DOC);
  const [linesText, setLinesText] = useState('');
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [showLibrary, setShowLibrary] = useState(false);
  const pdfInputRef = useRef<HTMLInputElement>(null);

  const clearForm = () => {
    setEditIdx(-1);
    setDraft(EMPTY_DOC());
    setLinesText('');
    setPdfError(null);
  };

  const handleEdit = (doc: ManagedDownloadDoc, idx: number) => {
    setEditIdx(idx);
    setDraft(doc);
    setLinesText(doc.sections.flatMap((s) => s.lines).join('\n'));
    setPdfError(null);
  };

  const handlePdfFileSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setPdfError('Please choose a valid .pdf file.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setPdfError('PDF file must be 10 MB or smaller.');
      return;
    }
    setPdfError(null);
    setUploadingPdf(true);
    try {
      const label = draft.title.trim() || file.name.replace(/\.pdf$/i, '');
      const uploaded = await onUploadDocument(file, label);
      if (uploaded) {
        setDraft((prev) => ({
          ...prev,
          fileName: file.name,
          pdfUrl: uploaded.url,
          pdfSizeBytes: uploaded.sizeBytes,
          tinyMeta: prev.tinyMeta.trim() || `Official PDF · ${formatFileSize(uploaded.sizeBytes)}`,
        }));
      }
    } catch (err) {
      setPdfError(err instanceof Error ? err.message : 'PDF upload failed.');
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim() || !draft.shortDesc.trim()) return;
    const lines = linesText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const item: ManagedDownloadDoc = {
      ...draft,
      id:
        editIdx >= 0 && downloads[editIdx]
          ? downloads[editIdx].id
          : `doc-${Date.now()}`,
      title: draft.title.trim(),
      tinyMeta: draft.tinyMeta.trim() || draft.updatedLabel,
      shortDesc: draft.shortDesc.trim(),
      fileName:
        draft.fileName.trim() ||
        `PSM-${draft.title
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')}.pdf`,
      sections: [
        {
          heading: draft.sections[0]?.heading || 'Official Details',
          lines: lines.length > 0 ? lines : [draft.shortDesc.trim()],
        },
      ],
    };

    const next =
      editIdx >= 0
        ? downloads.map((d, i) => (i === editIdx ? item : d))
        : [item, ...downloads];
    await onSaveDownloads(next);
    clearForm();
  };

  const handleDeleteDoc = async (idx: number) => {
    const next = downloads.filter((_, i) => i !== idx);
    await onSaveDownloads(next);
    if (editIdx === idx) clearForm();
  };

  const handleExportSubscribersCsv = () => {
    const rows = [
      ['Subscribed At', 'Email', 'Source'],
      ...subscribers.map((s) => [s.subscribedAt, s.email, s.source]),
    ];
    const csv = rows
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `psm-newsletter-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-surface-container border border-outline w-fit">
        <button
          type="button"
          onClick={() => setSubTab('downloads')}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg font-label text-xs font-semibold cursor-pointer ${
            subTab === 'downloads'
              ? 'bg-primary text-white shadow-sm'
              : 'text-on-surface-variant hover:text-primary'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Downloads Center ({downloads.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('subscribers')}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg font-label text-xs font-semibold cursor-pointer ${
            subTab === 'subscribers'
              ? 'bg-primary text-white shadow-sm'
              : 'text-on-surface-variant hover:text-primary'
          }`}
        >
          <Mail className="w-3.5 h-3.5" />
          <span>Newsletter Subscribers ({subscribers.length})</span>
        </button>
      </div>

      {subTab === 'downloads' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 bg-surface-container border border-outline rounded-2xl p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between border-b border-outline pb-3">
              <h2 className="font-display text-lg font-black uppercase text-on-surface">
                {editIdx >= 0 ? 'Edit Document' : 'Add Downloadable Document'}
              </h2>
              {editIdx >= 0 && (
                <button
                  type="button"
                  onClick={clearForm}
                  className="font-label text-xs text-primary font-semibold cursor-pointer"
                >
                  + Add New
                </button>
              )}
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                Document Title *
              </span>
              <input
                type="text"
                required
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="e.g., Admission Form 2026–27"
                className="px-3.5 py-2 rounded-lg border border-outline bg-surface font-body text-sm text-on-surface"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Category
                </span>
                <select
                  value={draft.category}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      category: e.target.value as ManagedDownloadDoc['category'],
                    })
                  }
                  className="px-3 py-2 rounded-lg border border-outline bg-surface font-body text-sm text-on-surface"
                >
                  <option value="Admissions">Admissions</option>
                  <option value="School Info">School Info</option>
                  <option value="Scholarships">Scholarships</option>
                  <option value="Exams & Fees">Exams &amp; Fees</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Tag / Subtitle
                </span>
                <input
                  type="text"
                  value={draft.tinyMeta}
                  onChange={(e) => setDraft({ ...draft, tinyMeta: e.target.value })}
                  placeholder="e.g., Official PDF form"
                  className="px-3 py-2 rounded-lg border border-outline bg-surface font-body text-sm text-on-surface"
                />
              </label>
            </div>

            {/* Real PDF File Uploader & Attachment Box */}
            <div className="rounded-xl border border-outline bg-surface p-3.5 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-[11px] uppercase tracking-wide text-on-surface-variant font-semibold whitespace-nowrap">
                  PDF File (Max 10 MB)
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <input
                    ref={pdfInputRef}
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={handlePdfFileSelect}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadingPdf}
                    onClick={() => pdfInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-white font-label text-xs font-semibold hover:bg-[#163B6B] cursor-pointer disabled:opacity-60"
                  >
                    {uploadingPdf ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>{uploadingPdf ? 'Uploading…' : 'Upload PDF'}</span>
                  </button>
                  {uploadedDocuments.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowLibrary((v) => !v)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-outline bg-surface-container text-primary font-label text-xs font-semibold cursor-pointer"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      <span>Library ({uploadedDocuments.length})</span>
                    </button>
                  )}
                </div>
              </div>

              {draft.pdfUrl ? (
                <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-accent/[0.08] border border-accent/30 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-4 h-4 text-accent shrink-0" />
                    <span className="font-label font-semibold text-on-surface truncate">
                      {draft.fileName || 'Attached PDF'}
                    </span>
                    {draft.pdfSizeBytes && (
                      <span className="font-label text-[11px] text-accent tabular-nums shrink-0">
                        {formatFileSize(draft.pdfSizeBytes)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <a
                      href={draft.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Open attached PDF"
                      className="p-1 rounded hover:bg-white text-primary"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      aria-label="Remove attached PDF"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          pdfUrl: undefined,
                          pdfSizeBytes: undefined,
                        }))
                      }
                      className="p-1 rounded hover:bg-white text-[#B3261E] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <p className="font-body text-xs text-on-surface-variant">
                  Upload an actual school PDF (admission form, prospectus, fee structure, date sheet), or leave blank to auto-generate an A4 PDF from the bullets below.
                </p>
              )}

              {pdfError && (
                <p className="font-body text-xs text-[#B3261E] font-medium">{pdfError}</p>
              )}

              {showLibrary && uploadedDocuments.length > 0 && (
                <div className="pt-2 border-t border-outline/80 flex flex-col gap-1.5 max-h-44 overflow-y-auto">
                  {uploadedDocuments.map((doc) => (
                    <div
                      key={doc.filename}
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border border-outline bg-surface-container text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setDraft((prev) => ({
                            ...prev,
                            pdfUrl: doc.url,
                            pdfSizeBytes: doc.sizeBytes,
                            fileName: `${doc.label.replace(/[^a-zA-Z0-9._-]+/g, '-')}.pdf`,
                          }));
                          setShowLibrary(false);
                        }}
                        className="min-w-0 flex-1 text-left flex items-center gap-2 hover:text-primary cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5 text-rose-700 shrink-0" />
                        <span className="truncate font-medium">{doc.label}</span>
                        <span className="text-[11px] text-on-surface-variant tabular-nums shrink-0">
                          {formatFileSize(doc.sizeBytes)}
                        </span>
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete uploaded PDF ${doc.label}`}
                        onClick={() => onDeleteDocument(doc.filename)}
                        className="p-1 text-[#B3261E] hover:bg-[#B3261E]/10 rounded cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                Summary *
              </span>
              <input
                type="text"
                required
                value={draft.shortDesc}
                onChange={(e) => setDraft({ ...draft, shortDesc: e.target.value })}
                placeholder="Brief summary shown in PDF preview modal"
                className="px-3.5 py-2 rounded-lg border border-outline bg-surface font-body text-sm text-on-surface"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                Notes / Fallback Bullet Lines (one per line)
              </span>
              <textarea
                rows={3}
                value={linesText}
                onChange={(e) => setLinesText(e.target.value)}
                placeholder={'Line 1: Reporting time 8:00 AM\nLine 2: Submit form at Admin Office'}
                className="px-3.5 py-2 rounded-lg border border-outline bg-surface font-body text-sm text-on-surface"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Office Label
                </span>
                <input
                  type="text"
                  value={draft.officeLabel}
                  onChange={(e) => setDraft({ ...draft, officeLabel: e.target.value })}
                  className="px-3 py-2 rounded-lg border border-outline bg-surface font-body text-xs text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] uppercase text-on-surface-variant font-semibold">
                  Office Phone
                </span>
                <input
                  type="text"
                  value={draft.officePhone}
                  onChange={(e) => setDraft({ ...draft, officePhone: e.target.value })}
                  className="px-3 py-2 rounded-lg border border-outline bg-surface font-body text-xs text-on-surface"
                />
              </label>
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary text-white py-2.5 px-5 font-label text-xs uppercase tracking-wider font-bold hover:bg-[#163B6B] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{editIdx >= 0 ? 'Update Document' : 'Publish to Downloads'}</span>
            </button>
          </form>

          <div className="lg:col-span-7 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold uppercase text-on-surface">
                Live Download Documents ({downloads.length})
              </h3>
              <button
                type="button"
                onClick={onResetDownloads}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-outline bg-surface-container text-xs font-label font-semibold text-on-surface-variant hover:text-primary cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore Defaults</span>
              </button>
            </div>

            {downloads.map((doc, idx) => (
              <div
                key={`${doc.id}-${idx}`}
                className="bg-surface-container border border-outline rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-label">
                    <span className="uppercase tracking-wider text-accent font-bold">
                      {doc.category} · {doc.updatedLabel}
                    </span>
                    {doc.pdfUrl && (
                      <span className="text-rose-700 font-semibold tabular-nums">
                        · Uploaded PDF{doc.pdfSizeBytes ? ` (${formatFileSize(doc.pdfSizeBytes)})` : ''}
                      </span>
                    )}
                  </div>
                  <h4 className="font-display text-base font-extrabold text-on-surface">
                    {doc.title}
                  </h4>
                  <p className="font-body text-xs text-on-surface-variant truncate">
                    {doc.shortDesc}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {doc.pdfUrl && (
                    <a
                      href={doc.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`View uploaded PDF for ${doc.title}`}
                      className="p-2 rounded-lg border border-outline bg-surface text-primary hover:border-primary"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleEdit(doc, idx)}
                    className="px-3 py-1.5 rounded-lg border border-outline bg-surface text-xs font-label font-semibold text-on-surface hover:border-primary cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteDoc(idx)}
                    aria-label={`Delete ${doc.title}`}
                    className="p-2 rounded-lg border border-outline bg-surface text-[#B3261E] hover:bg-[#B3261E]/10 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'subscribers' && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-black uppercase text-on-surface">
                Newsletter Subscribers ({subscribers.length})
              </h2>
              <p className="font-body text-xs text-on-surface-variant">
                Parent and alumni emails collected from the website footer subscription bar.
              </p>
            </div>
            {subscribers.length > 0 && (
              <button
                type="button"
                onClick={handleExportSubscribersCsv}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-outline bg-surface-container text-xs font-label font-semibold text-primary hover:border-primary cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
            )}
          </div>

          {subscribers.length === 0 ? (
            <div className="bg-surface-container border border-outline rounded-[22px] p-10 text-center font-body text-sm text-on-surface-variant">
              No subscribers yet. Visitors who subscribe via the footer newsletter form appear here.
            </div>
          ) : (
            <div className="bg-surface-container border border-outline rounded-[22px] overflow-hidden divide-y divide-outline/70">
              {subscribers.map((sub) => (
                <div
                  key={sub.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-display text-sm font-bold text-on-surface">{sub.email}</p>
                    <p className="font-body text-xs text-on-surface-variant">
                      Subscribed {new Date(sub.subscribedAt).toLocaleString()} · Source: {sub.source}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteSubscriber(sub.id)}
                    aria-label={`Remove ${sub.email}`}
                    className="self-start sm:self-center p-2 rounded-full border border-outline bg-surface text-[#B3261E] hover:bg-[#B3261E]/10 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
