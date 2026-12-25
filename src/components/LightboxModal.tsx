import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { ResilientImage } from './ResilientImage';

export interface LightboxItem {
  src: string;
  caption: string;
}

interface LightboxModalProps {
  isOpen: boolean;
  items: LightboxItem[];
  currentIndex: number;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
}

export function LightboxModal({
  isOpen,
  items,
  currentIndex,
  onChangeIndex,
  onClose,
}: LightboxModalProps) {
  const hasMultiple = items.length > 1;
  const activeItem = items[currentIndex];

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (hasMultiple && e.key === 'ArrowLeft') {
        onChangeIndex((currentIndex - 1 + items.length) % items.length);
      } else if (hasMultiple && e.key === 'ArrowRight') {
        onChangeIndex((currentIndex + 1) % items.length);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, hasMultiple, currentIndex, items.length, onChangeIndex, onClose]);

  if (!isOpen || !activeItem) return null;

  const handlePrev = () => {
    onChangeIndex((currentIndex - 1 + items.length) % items.length);
  };

  const handleNext = () => {
    onChangeIndex((currentIndex + 1) % items.length);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Image viewer"
      className="fixed inset-0 z-[70] bg-[#091A32]/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-5xl flex flex-col items-center gap-4">
        <div className="w-full flex items-center justify-between gap-4 text-white">
          <div className="flex items-center gap-3 min-w-0">
            {hasMultiple && (
              <span className="font-label text-label-sm uppercase tracking-wider text-white/75 shrink-0">
                {currentIndex + 1} / {items.length}
              </span>
            )}
            <p className="font-body text-sm sm:text-base text-white/95 truncate">
              {activeItem.caption}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close image viewer"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative w-full flex items-center justify-center">
          {hasMultiple && (
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous image"
              className="absolute left-2 sm:left-4 z-10 inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#091A32]/75 hover:bg-[#091A32] border border-white/25 text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          <div className="w-full max-h-[75vh] overflow-hidden rounded-2xl bg-[#0F294A] border border-white/15 shadow-2xl flex items-center justify-center">
            <ResilientImage
              src={activeItem.src}
              alt={activeItem.caption}
              className="max-w-full max-h-[75vh] w-auto h-auto object-contain"
            />
          </div>

          {hasMultiple && (
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next image"
              className="absolute right-2 sm:right-4 z-10 inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#091A32]/75 hover:bg-[#091A32] border border-white/25 text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
