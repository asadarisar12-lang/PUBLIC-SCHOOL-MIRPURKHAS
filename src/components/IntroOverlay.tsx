import { PSM_IMAGES } from '../data/psmData';
import { ResilientImage } from './ResilientImage';

interface IntroOverlayProps {
  visible: boolean;
}

export function IntroOverlay({ visible }: IntroOverlayProps) {
  if (!visible) return null;

  return (
    <div
      className="psm-intro-overlay fixed inset-0 z-50 bg-surface flex flex-col items-center justify-center gap-4"
      aria-hidden="true"
    >
      <div className="psm-intro-crest w-24 h-24 rounded-full bg-surface-container border border-outline shadow-[0_12px_36px_rgba(13,13,13,0.1)] p-2 flex items-center justify-center">
        <ResilientImage
          src={PSM_IMAGES.logo}
          alt="PSM Official Crest"
          className="w-full h-full object-contain rounded-full"
        />
      </div>
      <span className="font-label text-label-sm uppercase text-on-surface-variant">
        PSM MIRPURKHAS • EST. 1980
      </span>
    </div>
  );
}
