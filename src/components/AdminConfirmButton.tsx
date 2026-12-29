import { useEffect, useState } from 'react';
import { Check, Trash2, X } from 'lucide-react';

interface AdminConfirmDeleteProps {
  ariaLabel: string;
  onConfirm: () => void | Promise<void>;
  confirmLabel?: string;
}

/**
 * Inline two-step delete button that prevents accidental single-click removal
 * without blocking the browser with native window.confirm dialogs.
 */
export function AdminConfirmDelete({
  ariaLabel,
  onConfirm,
  confirmLabel = 'Remove?',
}: AdminConfirmDeleteProps) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const timer = window.setTimeout(() => setArmed(false), 4000);
    return () => window.clearTimeout(timer);
  }, [armed]);

  if (armed) {
    return (
      <div className="inline-flex items-center gap-1 rounded-lg border border-[#B3261E]/40 bg-[#B3261E]/[0.06] px-2 py-1">
        <span className="font-label text-[11px] font-semibold text-[#B3261E] whitespace-nowrap">
          {confirmLabel}
        </span>
        <button
          type="button"
          onClick={() => {
            setArmed(false);
            void onConfirm();
          }}
          aria-label={`Confirm ${ariaLabel.toLowerCase()}`}
          className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[#B3261E] text-white hover:bg-[#991B1B] cursor-pointer transition-colors"
        >
          <Check className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setArmed(false)}
          aria-label="Cancel delete"
          className="inline-flex items-center justify-center w-6 h-6 rounded-md border border-outline bg-surface text-on-surface-variant hover:text-on-surface cursor-pointer transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setArmed(true)}
      aria-label={ariaLabel}
      className="p-2 rounded-lg border border-outline bg-surface text-[#B3261E] hover:bg-[#B3261E]/10 hover:border-[#B3261E]/40 cursor-pointer transition-colors shrink-0"
    >
      <Trash2 className="w-3.5 h-3.5" />
    </button>
  );
}
