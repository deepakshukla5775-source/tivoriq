import { Flag, Pause, Play, RotateCcw } from 'lucide-react';
import type { ThemeMode } from '../types/stopwatch';

interface ControlBarProps {
  theme: ThemeMode;
  isRunning: boolean;
  hasElapsed: boolean;
  showKeyboardHints: boolean;
  onStartOrResume: () => void;
  onPause: () => void;
  onLap: () => void;
  onReset: () => void;
}

export function ControlBar({
  theme,
  isRunning,
  hasElapsed,
  showKeyboardHints,
  onStartOrResume,
  onPause,
  onLap,
  onReset,
}: ControlBarProps) {
  const isDark = theme === 'dark';
  const secondaryClass = isDark
    ? 'btn-metallic-dark text-white'
    : 'btn-metallic-light text-slate-800';

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <div className="flex items-center justify-center gap-2.5 sm:gap-4 w-full max-w-[520px]">
        {/* START / RESUME */}
        <button
          type="button"
          onClick={onStartOrResume}
          disabled={isRunning}
          aria-label={hasElapsed && !isRunning ? 'Resume stopwatch' : 'Start stopwatch'}
          className={`flex-1 max-w-[132px] h-[68px] sm:h-[78px] rounded-full flex flex-col items-center justify-center gap-1 transition-all duration-150 cursor-pointer active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
            isRunning
              ? `${secondaryClass} opacity-45 cursor-not-allowed`
              : 'btn-primary-electric text-white'
          }`}
        >
          <Play className="h-5 w-5 sm:h-6 sm:w-6 fill-current ml-0.5" />
          <span className="font-display text-[0.72rem] sm:text-[0.8rem] font-semibold tracking-wider whitespace-nowrap">
            {hasElapsed && !isRunning ? 'Resume' : 'Start'}
          </span>
        </button>

        {/* PAUSE */}
        <button
          type="button"
          onClick={onPause}
          disabled={!isRunning}
          aria-label="Pause stopwatch"
          className={`flex-1 max-w-[116px] h-[68px] sm:h-[78px] rounded-full flex flex-col items-center justify-center gap-1 transition-all duration-150 cursor-pointer active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
            isRunning
              ? isDark
                ? 'btn-primary-electric text-white'
                : 'bg-sky-600 text-white border-2 border-sky-400 shadow-[0_8px_22px_rgba(2,132,199,0.45)]'
              : `${secondaryClass} opacity-55 cursor-not-allowed`
          }`}
        >
          <Pause className="h-5 w-5 sm:h-6 sm:w-6 fill-current" />
          <span className="font-display text-[0.72rem] sm:text-[0.8rem] font-semibold tracking-wider whitespace-nowrap">
            Pause
          </span>
        </button>

        {/* LAP */}
        <button
          type="button"
          onClick={onLap}
          disabled={!hasElapsed && !isRunning}
          aria-label="Record lap"
          className={`flex-1 max-w-[116px] h-[68px] sm:h-[78px] rounded-full flex flex-col items-center justify-center gap-1 transition-all duration-150 cursor-pointer active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${secondaryClass} ${
            !hasElapsed && !isRunning ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          <Flag className="h-5 w-5 sm:h-5.5 sm:w-5.5 fill-current" />
          <span className="font-display text-[0.72rem] sm:text-[0.8rem] font-semibold tracking-wider whitespace-nowrap">
            Lap
          </span>
        </button>

        {/* RESET */}
        <button
          type="button"
          onClick={onReset}
          disabled={!hasElapsed && !isRunning}
          aria-label="Reset stopwatch"
          className={`flex-1 max-w-[116px] h-[68px] sm:h-[78px] rounded-full flex flex-col items-center justify-center gap-1 transition-all duration-150 cursor-pointer active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 btn-reset-crimson text-white ${
            !hasElapsed && !isRunning ? 'opacity-55 cursor-not-allowed saturate-75' : ''
          }`}
        >
          <RotateCcw className="h-5 w-5 sm:h-5.5 sm:w-5.5" />
          <span className="font-display text-[0.72rem] sm:text-[0.8rem] font-semibold tracking-wider whitespace-nowrap">
            Reset
          </span>
        </button>
      </div>

      {/* Subtle desktop keyboard shortcut legend */}
      {showKeyboardHints && (
        <div
          className={`hidden lg:flex items-center gap-4 text-[0.72rem] ${
            isDark ? 'text-sky-200/60' : 'text-slate-500'
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            <kbd className="rounded border border-current/25 px-1.5 py-0.5 font-mono-num text-[0.65rem]">
              Space
            </kbd>
            <span>Start / Pause</span>
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="rounded border border-current/25 px-1.5 py-0.5 font-mono-num text-[0.65rem]">
              L
            </kbd>
            <span>Lap</span>
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="rounded border border-current/25 px-1.5 py-0.5 font-mono-num text-[0.65rem]">
              R
            </kbd>
            <span>Reset</span>
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="rounded border border-current/25 px-1.5 py-0.5 font-mono-num text-[0.65rem]">
              M
            </kbd>
            <span>Mode</span>
          </span>
        </div>
      )}
    </div>
  );
}
