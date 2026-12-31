import { ChangeEvent, useRef, useState } from 'react';
import { Image as ImageIcon, Loader2, Trash2, Upload } from 'lucide-react';
import { PSM_CAMPUS_PHOTOS, PSM_IMAGES } from '../data/psmData';
import type { UploadedMediaRecord } from '../utils/adminAuthHelpers';
import { ResilientImage } from './ResilientImage';

export const BUILTIN_CAMPUS_MEDIA: { id: string; label: string; src: string }[] = [
  { id: 'principal', label: 'Principal Portrait', src: PSM_CAMPUS_PHOTOS.principal },
  { id: 'maingate', label: 'PSM Main Gate', src: PSM_IMAGES.maingate },
  { id: 'academic1', label: 'Academic Block 1', src: PSM_IMAGES.academic1 },
  { id: 'academic2', label: 'Academic Block 2', src: PSM_IMAGES.academic2 },
  { id: 'hostel', label: 'Campus Awards & Courtyard', src: PSM_CAMPUS_PHOTOS.hostel },
  { id: 'library', label: 'Seminar & Study Hall', src: PSM_CAMPUS_PHOTOS.library },
  { id: 'roboticsLab', label: 'Xcubator Innovation Lab', src: PSM_CAMPUS_PHOTOS.roboticsLab },
  { id: 'incubation', label: 'AI Project Workshop', src: PSM_IMAGES.incubation },
  { id: 'sportsGround', label: 'Sports Division Team', src: PSM_CAMPUS_PHOTOS.sportsGround },
  { id: 'studentCouncil', label: 'Student Council', src: PSM_CAMPUS_PHOTOS.studentCouncil },
  { id: 'educationalTour', label: 'Industrial Study Tour', src: PSM_CAMPUS_PHOTOS.educationalTour },
  { id: 'olympiad', label: 'Huawei ICT Competition', src: PSM_CAMPUS_PHOTOS.olympiad },
  { id: 'annualEvents', label: 'STEAM Exhibition', src: PSM_CAMPUS_PHOTOS.annualEvents },
  { id: 'healthWellbeing', label: 'Fitness & Martial Arts', src: PSM_CAMPUS_PHOTOS.healthWellbeing },
  { id: 'schoolHouses', label: 'Parkarian House Jerseys', src: PSM_CAMPUS_PHOTOS.schoolHouses },
  { id: 'admissions', label: 'Student Mentoring', src: PSM_IMAGES.admissions },
  { id: 'schoolActivity', label: 'Faculty Collaboration', src: PSM_IMAGES.schoolActivity },
  { id: 'logo', label: 'Official PSM Crest', src: PSM_IMAGES.logo },
];

interface AdminImagePickerProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  uploadedMedia: UploadedMediaRecord[];
  onUploadFile: (file: File, label: string) => Promise<string | null>;
  onDeleteUploaded?: (filename: string) => Promise<void>;
}

export function AdminImagePicker({
  label,
  value,
  onChange,
  uploadedMedia,
  onUploadFile,
  onDeleteUploaded,
}: AdminImagePickerProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const url = await onUploadFile(file, label);
      if (url) {
        onChange(url);
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-outline bg-surface p-3.5 flex flex-col gap-3">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div
          className="w-20 h-16 rounded-xl overflow-hidden border border-outline shrink-0 flex items-center justify-center"
          style={{
            backgroundColor: '#F1F5F9',
            backgroundImage:
              'linear-gradient(45deg, #E2E8F0 25%, transparent 25%), linear-gradient(-45deg, #E2E8F0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #E2E8F0 75%), linear-gradient(-45deg, transparent 75%, #E2E8F0 75%)',
            backgroundSize: '12px 12px',
            backgroundPosition: '0 0, 0 6px, 6px -6px, -6px 0px',
          }}
        >
          {value ? (
            <ResilientImage src={value} alt={label} className="w-full h-full object-cover object-top" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-on-surface-variant">
              <ImageIcon className="w-5 h-5" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0 flex flex-col gap-1.5">
          <span className="font-label text-[10.5px] uppercase tracking-wider text-on-surface-variant font-bold">
            {label}
          </span>
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/uploads/... or https://..."
            className="w-full px-3 py-1.5 rounded-xl border border-outline bg-surface-container font-body text-xs text-on-surface focus:outline-none focus:border-primary"
          />
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-primary text-white font-label text-[11px] font-semibold hover:bg-[#163B6B] cursor-pointer disabled:opacity-60"
          >
            {uploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            <span>{uploading ? 'Uploading' : 'Upload'}</span>
          </button>

          <button
            type="button"
            onClick={() => setLibraryOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border font-label text-[11px] font-semibold cursor-pointer ${
              libraryOpen
                ? 'bg-accent text-white border-accent'
                : 'bg-surface-container text-primary border-outline hover:border-primary'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Gallery</span>
          </button>
        </div>
      </div>

      {uploadError && (
        <p className="font-body text-xs text-[#B3261E] font-medium">{uploadError}</p>
      )}

      {libraryOpen && (
        <div className="pt-2 border-t border-outline/80 flex flex-col gap-3">
          {uploadedMedia.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <span className="font-label text-[10px] uppercase tracking-wider text-accent font-bold">
                Uploaded Photos ({uploadedMedia.length})
              </span>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {uploadedMedia.map((item) => {
                  const selected = value === item.url;
                  return (
                    <div
                      key={item.filename}
                      className={`relative group rounded-xl overflow-hidden border ${
                        selected ? 'border-accent ring-2 ring-accent/40' : 'border-outline'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onChange(item.url);
                          setLibraryOpen(false);
                        }}
                        className="block w-full h-14 overflow-hidden bg-surface-variant cursor-pointer"
                        title={item.label}
                      >
                        <img src={item.url} alt={item.label} className="w-full h-full object-cover" />
                      </button>
                      {onDeleteUploaded && (
                        <button
                          type="button"
                          onClick={() => onDeleteUploaded(item.filename)}
                          aria-label={`Delete uploaded photo ${item.label}`}
                          className="absolute top-1 right-1 p-1 rounded-full bg-black/70 text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <span className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant font-bold">
              Built-in Campus Assets
            </span>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {BUILTIN_CAMPUS_MEDIA.map((asset) => {
                const selected = value === asset.src;
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => {
                      onChange(asset.src);
                      setLibraryOpen(false);
                    }}
                    className={`rounded-xl overflow-hidden border text-left cursor-pointer transition-all ${
                      selected
                        ? 'border-primary ring-2 ring-primary/35'
                        : 'border-outline hover:border-primary/60'
                    }`}
                  >
                    <div className="h-12 w-full bg-surface-variant overflow-hidden">
                      <img src={asset.src} alt={asset.label} className="w-full h-full object-cover" />
                    </div>
                    <span className="block px-1.5 py-1 font-label text-[9.5px] font-semibold text-on-surface truncate">
                      {asset.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
