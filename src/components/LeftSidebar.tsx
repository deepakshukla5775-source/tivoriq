import { BarChart3, Clock, Flag, History, Hourglass, Sigma, Trophy } from 'lucide-react';
import type {
  DialMode,
  LapRecord,
  LapStats,
  PrecisionMode,
  ThemeMode,
} from '../types/stopwatch';
import { formatTime } from '../utils/time';
import { LapMiniChart } from './LapMiniChart';

interface LeftSidebarProps {
  mode: DialMode;
  theme: ThemeMode;
  precision: PrecisionMode;
  totalElapsedMs: number;
  laps: LapRecord[];
  stats: LapStats;
  sessionCount: number;
  onSelectMode: (mode: DialMode) => void;
  onFocusLapHistory: () => void;
  onOpenAnalytics: () => void;
  onOpenSessions: () => void;
}

export function LeftSidebar({
  mode,
  theme,
  precision,
  totalElapsedMs,
  laps,
  stats,
  sessionCount,
  onSelectMode,
  onFocusLapHistory,
  onOpenAnalytics,
  onOpenSessions,
}: LeftSidebarProps) {
  const isDark = theme === 'dark';

  return (
    <aside className="flex flex-col gap-4 w-full">
      {/* Mode Navigation Cards */}
      <div className="tivoriq-panel rounded-2xl p-3 flex flex-col gap-2.5">
        {/* Digital Mode */}
        <button
          type="button"
          onClick={() => onSelectMode('digital')}
          aria-pressed={mode === 'digital'}
          className={`group flex items-center gap-3.5 rounded-xl px-4 py-3.5 text-left transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
            mode === 'digital'
              ? isDark
                ? 'bg-sky-500/18 border border-sky-400/90 shadow-[0_0_24px_-4px_rgba(14,165,233,0.65),inset_0_0_18px_-6px_rgba(56,189,248,0.45)]'
                : 'bg-sky-600 text-white border border-sky-500 shadow-[0_8px_22px_-6px_rgba(2,132,199,0.45)]'
              : isDark
                ? 'bg-slate-900/55 border border-sky-400/15 hover:border-sky-400/45 hover:bg-sky-500/10'
                : 'bg-slate-100/80 border border-slate-200 hover:border-sky-400/55 hover:bg-sky-50'
          }`}
        >
          <div
            className={`flex h-11 w-14 shrink-0 items-center justify-center rounded-lg border font-mono-num text-[0.72rem] font-bold tracking-tight transition-all ${
              mode === 'digital'
                ? isDark
                  ? 'border-sky-300/80 bg-sky-950/80 text-sky-200 shadow-[0_0_14px_rgba(56,189,248,0.45)]'
                  : 'border-white/50 bg-sky-700 text-white'
                : isDark
                  ? 'border-slate-600/60 bg-slate-950/60 text-slate-300 group-hover:border-sky-400/50'
                  : 'border-slate-300 bg-white text-slate-700'
            }`}
          >
            00:00
          </div>
          <div className="flex flex-col leading-tight">
            <span
              className={`font-display text-[0.98rem] font-semibold tracking-wide ${
                mode === 'digital'
                  ? 'text-white'
                  : isDark
                    ? 'text-slate-100'
                    : 'text-slate-900'
              }`}
            >
              Digital
            </span>
            <span
              className={`text-xs mt-0.5 ${
                mode === 'digital'
                  ? isDark
                    ? 'text-sky-200'
                    : 'text-sky-100'
                  : isDark
                    ? 'text-slate-400'
                    : 'text-slate-500'
              }`}
            >
              Mode
            </span>
          </div>
        </button>

        {/* Analog Mode */}
        <button
          type="button"
          onClick={() => onSelectMode('analog')}
          aria-pressed={mode === 'analog'}
          className={`group flex items-center gap-3.5 rounded-xl px-4 py-3.5 text-left transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
            mode === 'analog'
              ? isDark
                ? 'bg-sky-500/18 border border-sky-400/90 shadow-[0_0_24px_-4px_rgba(14,165,233,0.65),inset_0_0_18px_-6px_rgba(56,189,248,0.45)]'
                : 'bg-sky-600 text-white border border-sky-500 shadow-[0_8px_22px_-6px_rgba(2,132,199,0.45)]'
              : isDark
                ? 'bg-slate-900/55 border border-sky-400/15 hover:border-sky-400/45 hover:bg-sky-500/10'
                : 'bg-slate-100/80 border border-slate-200 hover:border-sky-400/55 hover:bg-sky-50'
          }`}
        >
          <div
            className={`flex h-11 w-14 shrink-0 items-center justify-center rounded-lg border transition-all ${
              mode === 'analog'
                ? isDark
                  ? 'border-sky-300/80 bg-sky-950/80 text-sky-200 shadow-[0_0_14px_rgba(56,189,248,0.45)]'
                  : 'border-white/50 bg-sky-700 text-white'
                : isDark
                  ? 'border-slate-600/60 bg-slate-950/60 text-slate-300 group-hover:border-sky-400/50'
                  : 'border-slate-300 bg-white text-slate-700'
            }`}
          >
            <svg width="30" height="30" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <circle cx="18" cy="18" r="14" stroke="currentColor" strokeWidth="2" opacity="0.85" />
              <line x1="18" y1="6.5" x2="18" y2="9.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="18" y1="26.5" x2="18" y2="29.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="6.5" y1="18" x2="9.5" y2="18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="26.5" y1="18" x2="29.5" y2="18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="18" y1="18" x2="24" y2="12" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
              <line x1="18" y1="18" x2="14" y2="13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <circle cx="18" cy="18" r="2" fill="currentColor" />
            </svg>
          </div>
          <div className="flex flex-col leading-tight">
            <span
              className={`font-display text-[0.98rem] font-semibold tracking-wide ${
                mode === 'analog'
                  ? 'text-white'
                  : isDark
                    ? 'text-slate-100'
                    : 'text-slate-900'
              }`}
            >
              Analog
            </span>
            <span
              className={`text-xs mt-0.5 ${
                mode === 'analog'
                  ? isDark
                    ? 'text-sky-200'
                    : 'text-sky-100'
                  : isDark
                    ? 'text-slate-400'
                    : 'text-slate-500'
              }`}
            >
              Mode
            </span>
          </div>
        </button>

        {/* Quick Links */}
        <div className="grid grid-cols-2 gap-1.5 pt-0.5">
          <button
            type="button"
            onClick={onFocusLapHistory}
            className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
              isDark
                ? 'text-sky-200/85 hover:text-white hover:bg-sky-500/10'
                : 'text-slate-600 hover:text-sky-700 hover:bg-sky-50'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Flag className="h-3.5 w-3.5 text-sky-400" />
              <span>Laps</span>
            </span>
            <span className="font-mono-num text-[0.72rem] opacity-80">{stats.totalLaps}</span>
          </button>

          <button
            type="button"
            onClick={onOpenSessions}
            className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
              isDark
                ? 'text-sky-200/85 hover:text-white hover:bg-sky-500/10'
                : 'text-slate-600 hover:text-sky-700 hover:bg-sky-50'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <History className="h-3.5 w-3.5 text-sky-400" />
              <span>Saved</span>
            </span>
            <span className="font-mono-num text-[0.72rem] opacity-80">{sessionCount}</span>
          </button>
        </div>
      </div>

      {/* Statistics Card */}
      <div className="tivoriq-panel rounded-2xl p-4 sm:p-5 flex flex-col">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-sky-400/15">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-sky-500 dark:text-sky-400" />
            <h2 className="font-display text-[1.05rem] font-semibold tracking-wide text-sky-600 dark:text-sky-300">
              Statistics
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenAnalytics}
            className="text-[0.72rem] font-medium text-sky-600 dark:text-sky-300 hover:underline cursor-pointer whitespace-nowrap"
          >
            Charts
          </button>
        </div>

        <ul className="divide-y divide-slate-200/80 dark:divide-sky-400/10">
          {/* Total Time */}
          <li className="flex items-center gap-3.5 py-2.5">
            <div className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl bg-sky-500/12 dark:bg-sky-500/15 text-sky-600 dark:text-sky-400">
              <Clock className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex flex-col">
              <span className="text-[0.72rem] text-slate-500 dark:text-slate-400">
                Total Time
              </span>
              <span className="font-mono-num text-[0.95rem] font-semibold text-slate-900 dark:text-white truncate">
                {formatTime(totalElapsedMs, precision)}
              </span>
            </div>
          </li>

          {/* Total Laps */}
          <li className="flex items-center gap-3.5 py-2.5">
            <div className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl bg-violet-500/12 dark:bg-violet-500/15 text-violet-600 dark:text-violet-400">
              <Flag className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex flex-col">
              <span className="text-[0.72rem] text-slate-500 dark:text-slate-400">
                Total Laps
              </span>
              <span className="font-mono-num text-[0.98rem] font-semibold text-slate-900 dark:text-white">
                {stats.totalLaps}
              </span>
            </div>
          </li>

          {/* Fastest Lap */}
          <li className="flex items-center gap-3.5 py-2.5">
            <div className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl bg-emerald-500/12 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <Trophy className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex flex-col">
              <span className="text-[0.72rem] text-slate-500 dark:text-slate-400">
                Fastest Lap
              </span>
              <span className="font-mono-num text-[0.95rem] font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                {stats.fastestLap
                  ? formatTime(stats.fastestLap.lapDurationMs, precision)
                  : formatTime(0, precision)}
              </span>
            </div>
          </li>

          {/* Slowest Lap */}
          <li className="flex items-center gap-3.5 py-2.5">
            <div className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl bg-amber-500/12 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <Hourglass className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex flex-col">
              <span className="text-[0.72rem] text-slate-500 dark:text-slate-400">
                Slowest Lap
              </span>
              <span className="font-mono-num text-[0.95rem] font-semibold text-amber-600 dark:text-amber-400 truncate">
                {stats.slowestLap
                  ? formatTime(stats.slowestLap.lapDurationMs, precision)
                  : formatTime(0, precision)}
              </span>
            </div>
          </li>

          {/* Average Lap */}
          <li className="flex items-center gap-3.5 pt-2.5">
            <div className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl bg-slate-500/12 dark:bg-sky-300/10 text-slate-700 dark:text-slate-200">
              <Sigma className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex flex-col">
              <span className="text-[0.72rem] text-slate-500 dark:text-slate-400">
                Average Lap
              </span>
              <span className="font-mono-num text-[0.95rem] font-semibold text-slate-900 dark:text-white truncate">
                {stats.averageLapMs !== null
                  ? formatTime(stats.averageLapMs, precision)
                  : formatTime(0, precision)}
              </span>
            </div>
          </li>
        </ul>

        {/* Live Compact Pace Bar Chart */}
        <LapMiniChart laps={laps} stats={stats} theme={theme} />
      </div>
    </aside>
  );
}
