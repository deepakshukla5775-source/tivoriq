import { AlertTriangle, RotateCcw, Save, X } from 'lucide-react';
import type { PrecisionMode } from '../types/stopwatch';
import { formatTime } from '../utils/time';

interface ResetConfirmModalProps {
  open: boolean;
  elapsedMs: number;
  lapCount: number;
  precision: PrecisionMode;
  onSaveAndReset: () => void;
  onResetWithoutSaving: () => void;
  onCancel: () => void;
}

export function ResetConfirmModal({
  open,
  elapsedMs,
  lapCount,
  precision,
  onSaveAndReset,
  onResetWithoutSaving,
  onCancel,
}: ResetConfirmModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tivoriq-reset-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="animate-modal-in tivoriq-panel w-full max-w-[440px] rounded-3xl p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 dark:text-amber-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="tivoriq-reset-title"
                className="font-display text-lg font-semibold text-slate-900 dark:text-white"
              >
                Reset Stopwatch?
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono-num">
                {formatTime(elapsedMs, precision)} · {lapCount}{' '}
                {lapCount === 1 ? 'lap' : 'laps'} recorded
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel reset"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Resetting will clear the current timer and recorded laps. You can save this run to
          Session History first so you never lose your progress.
        </p>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onSaveAndReset}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-500 px-4 py-3 text-sm font-semibold text-white transition-colors cursor-pointer shadow-[0_6px_18px_rgba(2,132,199,0.35)]"
          >
            <Save className="h-4 w-4" />
            <span>Save Session &amp; Reset</span>
          </button>

          <button
            type="button"
            onClick={onResetWithoutSaving}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset Without Saving</span>
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
