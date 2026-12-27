import { Check, Copy, Download, Flag, Flame, Hourglass, Trash2, Trophy, Zap } from 'lucide-react';
import type { LapRecord, LapStats, PrecisionMode, ThemeMode } from '../types/stopwatch';
import { formatDiff, formatTime } from '../utils/time';

interface LapHistoryPanelProps {
  laps: LapRecord[];
  stats: LapStats;
  precision: PrecisionMode;
  theme: ThemeMode;
  copied: boolean;
  confirmingClear: boolean;
  onRequestClear: () => void;
  onCancelClear: () => void;
  onConfirmClear: () => void;
  onExportCsv: () => void;
  onCopyAll: () => void;
}

export function LapHistoryPanel({
  laps,
  stats,
  precision,
  theme,
  copied,
  confirmingClear,
  onRequestClear,
  onCancelClear,
  onConfirmClear,
  onExportCsv,
  onCopyAll,
}: LapHistoryPanelProps) {
  const isDark = theme === 'dark';
  const showExtremeBadges = laps.length >= 2;

  return (
    <aside id="lap-history-panel" className="flex flex-col gap-3.5 w-full h-full">
      {/* Main Lap History Card */}
      <div className="tivoriq-panel rounded-2xl p-4 sm:p-5 flex flex-col flex-1 min-h-[340px] lg:max-h-[560px]">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-sky-400/15">
          <div className="flex items-center gap-2.5 min-w-0">
            <Flag className="h-5 w-5 text-sky-500 dark:text-slate-100 shrink-0" />
            <h2 className="font-display text-[1.1rem] font-semibold tracking-wide text-slate-900 dark:text-white truncate">
              Lap History
            </h2>
          </div>

          {!confirmingClear ? (
            <button
              type="button"
              onClick={onRequestClear}
              disabled={laps.length === 0}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                laps.length === 0
                  ? 'opacity-40 cursor-not-allowed border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                  : isDark
                    ? 'border-sky-300/25 bg-slate-900/60 text-slate-200 hover:border-rose-400/60 hover:text-rose-300'
                    : 'border-slate-300 bg-white text-slate-700 hover:border-rose-400 hover:text-rose-600'
              }`}
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear All</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onConfirmClear}
                className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-500 transition-colors cursor-pointer whitespace-nowrap"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={onCancelClear}
                className="rounded-lg border border-slate-300 dark:border-slate-600 px-2 py-1 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {/* Table Column Headers */}
        <div className="grid grid-cols-[54px_1fr_1fr_62px] gap-2 px-1 py-2.5 text-[0.72rem] font-medium text-slate-500 dark:text-sky-200/75 border-b border-slate-200/80 dark:border-sky-400/12">
          <span>#</span>
          <span>Lap Time</span>
          <span>Total Time</span>
          <span className="text-right">Diff.</span>
        </div>

        {/* Scrollable Records */}
        <div className="tivoriq-scroll flex-1 overflow-y-auto min-h-[160px] pr-1">
          {laps.length === 0 ? (
            <div className="flex h-full min-h-[180px] flex-col items-center justify-center text-center px-4 py-8">
              <div
                className={`mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border ${
                  isDark
                    ? 'border-sky-400/20 bg-sky-500/8 text-sky-400/80'
                    : 'border-sky-200 bg-sky-50 text-sky-500'
                }`}
              >
                <Flag className="h-5 w-5" />
              </div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                No laps recorded yet
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-[220px]">
                Start the stopwatch and press Lap to track splits, diffs, and fastest pace.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200/70 dark:divide-sky-400/10">
              {laps.map((lap) => {
                const isFastest = showExtremeBadges && stats.fastestLap?.id === lap.id;
                const isSlowest = showExtremeBadges && stats.slowestLap?.id === lap.id;
                const diffColor =
                  lap.diffFromPrevMs === null
                    ? 'text-slate-400 dark:text-slate-500'
                    : lap.diffFromPrevMs < 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : lap.diffFromPrevMs > 0
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-slate-500 dark:text-slate-400';

                return (
                  <li
                    key={lap.id}
                    className={`animate-lap-in grid grid-cols-[54px_1fr_1fr_62px] items-center gap-2 px-1 py-2.5 text-[0.78rem] sm:text-[0.82rem] font-mono-num transition-colors ${
                      isFastest
                        ? isDark
                          ? 'bg-emerald-500/8'
                          : 'bg-emerald-50/80'
                        : isSlowest
                          ? isDark
                            ? 'bg-amber-500/8'
                            : 'bg-amber-50/80'
                          : ''
                    }`}
                  >
                    <span className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100">
                      <span>{String(lap.lapNumber).padStart(2, '0')}</span>
                      {isFastest && (
                        <Trophy
                          className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400 shrink-0"
                          aria-label="Fastest lap"
                        />
                      )}
                      {isSlowest && (
                        <Hourglass
                          className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400 shrink-0"
                          aria-label="Slowest lap"
                        />
                      )}
                    </span>

                    <span
                      className={`font-medium truncate ${
                        isFastest
                          ? 'text-emerald-600 dark:text-emerald-300'
                          : isSlowest
                            ? 'text-amber-600 dark:text-amber-300'
                            : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {formatTime(lap.lapDurationMs, precision)}
                    </span>

                    <span className="text-slate-600 dark:text-sky-100/80 truncate">
                      {formatTime(lap.totalElapsedMs, precision)}
                    </span>

                    <span className={`text-right font-medium ${diffColor}`}>
                      {formatDiff(lap.diffFromPrevMs, precision)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Bottom Fastest / Slowest Highlight Summary */}
        <div className="mt-3 pt-3 border-t border-slate-200 dark:border-sky-400/15 grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1 min-w-0">
            <span className="inline-flex items-center gap-1.5 text-[0.72rem] font-medium text-emerald-600 dark:text-emerald-400">
              <Zap className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Fastest Lap</span>
            </span>
            <span className="font-mono-num text-[0.9rem] sm:text-[0.95rem] font-semibold text-emerald-600 dark:text-emerald-400 truncate">
              {stats.fastestLap
                ? formatTime(stats.fastestLap.lapDurationMs, precision)
                : formatTime(0, precision)}
            </span>
          </div>

          <div className="flex flex-col gap-1 min-w-0 pl-3 border-l border-slate-200 dark:border-sky-400/15">
            <span className="inline-flex items-center gap-1.5 text-[0.72rem] font-medium text-amber-600 dark:text-amber-400">
              <Flame className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Slowest Lap</span>
            </span>
            <span className="font-mono-num text-[0.9rem] sm:text-[0.95rem] font-semibold text-amber-600 dark:text-amber-400 truncate">
              {stats.slowestLap
                ? formatTime(stats.slowestLap.lapDurationMs, precision)
                : formatTime(0, precision)}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Action Buttons: Export CSV & Copy All */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onExportCsv}
          disabled={laps.length === 0}
          className={`tivoriq-panel inline-flex h-12 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium transition-all duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
            laps.length === 0
              ? 'opacity-45 cursor-not-allowed text-slate-500 dark:text-slate-400'
              : isDark
                ? 'text-white hover:border-sky-400/70 hover:bg-sky-500/15'
                : 'text-slate-800 hover:border-sky-500 hover:bg-sky-50'
          }`}
        >
          <Download className="h-4 w-4 text-sky-500 dark:text-sky-300" />
          <span>Export CSV</span>
        </button>

        <button
          type="button"
          onClick={onCopyAll}
          disabled={laps.length === 0}
          className={`tivoriq-panel inline-flex h-12 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium transition-all duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
            laps.length === 0
              ? 'opacity-45 cursor-not-allowed text-slate-500 dark:text-slate-400'
              : copied
                ? 'border-emerald-400 text-emerald-600 dark:text-emerald-300'
                : isDark
                  ? 'text-white hover:border-sky-400/70 hover:bg-sky-500/15'
                  : 'text-slate-800 hover:border-sky-500 hover:bg-sky-50'
          }`}
        >
          {copied ? (
            <>
              <Check className="h-4 w-4" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 text-sky-500 dark:text-sky-300" />
              <span>Copy All</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
