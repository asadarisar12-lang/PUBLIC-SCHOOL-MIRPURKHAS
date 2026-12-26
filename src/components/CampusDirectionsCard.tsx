import { Clock, ExternalLink, MapPin, Navigation, Phone } from 'lucide-react';
import { CAMPUS_DIRECTIONS } from '../data/psmHeritageData';

interface CampusDirectionsCardProps {
  compact?: boolean;
}

export function CampusDirectionsCard({ compact = false }: CampusDirectionsCardProps) {
  return (
    <div
      className={`rounded-[24px] border border-outline bg-surface-container overflow-hidden ${
        compact ? 'p-4 sm:p-5' : 'p-6 sm:p-8'
      }`}
    >
      <div className={`grid grid-cols-1 ${compact ? 'gap-4' : 'lg:grid-cols-12 gap-6 lg:gap-8 items-center'}`}>
        <div className={`${compact ? '' : 'lg:col-span-7'} flex flex-col gap-3`}>
          <div className="flex items-center gap-2 text-accent">
            <MapPin className="w-4 h-4 shrink-0" />
            <span className="font-label text-[10.5px] uppercase tracking-[1px] font-bold">
              Campus Location &amp; Directions
            </span>
          </div>
          <h3
            className={`font-display font-black uppercase text-on-surface leading-tight ${
              compact ? 'text-lg' : 'text-2xl sm:text-[30px]'
            }`}
          >
            {CAMPUS_DIRECTIONS.name}
          </h3>
          <p className="font-body text-sm text-on-surface-variant leading-relaxed">
            {CAMPUS_DIRECTIONS.address}
          </p>

          <ul className="flex flex-col gap-1.5 pt-1">
            {CAMPUS_DIRECTIONS.landmarks.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 font-body text-xs sm:text-[13px] text-on-surface-variant"
              >
                <Navigation className="w-3.5 h-3.5 text-[#0E7C47] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href={CAMPUS_DIRECTIONS.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="psm-cta-shine inline-flex items-center gap-2 bg-primary text-white rounded-full pl-5 pr-4 py-2 font-label text-xs font-semibold hover:bg-[#163B6B] transition-colors"
            >
              <Navigation className="w-3.5 h-3.5 text-[#86EFAC]" />
              <span>Open Directions</span>
              <ExternalLink className="w-3 h-3 opacity-80" />
            </a>
            <a
              href={`tel:${CAMPUS_DIRECTIONS.phone.replace(/[^\d+]/g, '')}`}
              className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-primary hover:text-accent transition-colors tabular-nums"
            >
              <Phone className="w-3.5 h-3.5 text-[#0E7C47]" />
              <span>{CAMPUS_DIRECTIONS.phone}</span>
            </a>
          </div>
        </div>

        <div
          className={`${compact ? '' : 'lg:col-span-5'} bg-primary text-white rounded-[20px] p-5 flex flex-col gap-3`}
        >
          <div className="flex items-center gap-2 text-[#86EFAC]">
            <Clock className="w-4 h-4 shrink-0" />
            <span className="font-label text-[10.5px] uppercase tracking-[0.9px] font-bold">
              Visiting Hours
            </span>
          </div>
          <p className="font-display text-lg font-extrabold leading-snug">
            {CAMPUS_DIRECTIONS.hours}
          </p>
          <div className="h-px bg-white/15" />
          <div className="grid grid-cols-2 gap-3 text-xs font-body">
            <div>
              <span className="text-white/65 block">Principal&apos;s Office</span>
              <a
                href={`tel:${CAMPUS_DIRECTIONS.phone.replace(/[^\d+]/g, '')}`}
                className="font-semibold text-white hover:text-[#86EFAC] tabular-nums"
              >
                {CAMPUS_DIRECTIONS.phone}
              </a>
            </div>
            <div>
              <span className="text-white/65 block">Admissions Desk</span>
              <a
                href={`tel:${CAMPUS_DIRECTIONS.admissionsPhone.replace(/[^\d+]/g, '')}`}
                className="font-semibold text-white hover:text-[#86EFAC] tabular-nums"
              >
                {CAMPUS_DIRECTIONS.admissionsPhone}
              </a>
            </div>
          </div>
          <p className="text-[11px] font-body text-white/75 pt-1">
            Mirpurkhas Division, Sindh · Est. 1980
          </p>
        </div>
      </div>
    </div>
  );
}
