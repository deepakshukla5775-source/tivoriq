import { useEffect, useState } from 'react';
import {
  BarChart3,
  Calendar,
  History,
  Maximize2,
  Minimize2,
  Moon,
  Settings,
  Sun,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { ClockFormat, ThemeMode } from '../types/stopwatch';
import { TivoriqLogo } from './TivoriqLogo';

interface HeaderProps {
  theme: ThemeMode;
  clockFormat: ClockFormat;
  soundEnabled: boolean;
  isFullscreen: boolean;
  activeDialog: 'none' | 'settings' | 'sessions' | 'analytics';
  sessionCount: number;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onToggleFullscreen: () => void;
  onOpenSettings: () => void;
  onOpenSessions: () => void;
  onOpenAnalytics: () => void;
  onSelectStopwatch: () => void;
}

export function Header({
  theme,
  clockFormat,
  soundEnabled,
  isFullscreen,
  activeDialog,
  sessionCount,
  onToggleTheme,
  onToggleSound,
  onToggleFullscreen,
  onOpenSettings,
  onOpenSessions,
  onOpenAnalytics,
  onSelectStopwatch,
}: HeaderProps) {
  const isDark = theme === 'dark';
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const formattedTime = now.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: clockFormat === '12h',
  });

  const formattedDate = now.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const navBtnClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs xl:text-sm font-medium transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
      active
        ? isDark
          ? 'tivoriq-panel tivoriq-panel-active text-white'
          : 'bg-sky-600 text-white border border-sky-500 shadow-[0_6px_18px_rgba(2,132,199,0.32)]'
        : isDark
          ? 'tivoriq-panel text-slate-200 hover:text-white hover:border-sky-400/50'
          : 'tivoriq-panel text-slate-700 hover:text-slate-950'
    }`;

  return (
    <header className="relative z-30 w-full px-3 sm:px-5 lg:px-7 pt-3 sm:pt-4 pb-2">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 sm:gap-3">
        {/* Left: Brand Logo */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectStopwatch();
          }}
          className="flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-xl"
          aria-label="TIVORIQ Home"
        >
          <span className="hidden sm:inline-flex">
            <TivoriqLogo theme={theme} />
          </span>
          <span className="inline-flex sm:hidden">
            <TivoriqLogo theme={theme} compact />
          </span>
        </a>

        {/* Center: Primary View Switcher (Desktop) */}
        <nav
          aria-label="Main navigation"
          className="hidden lg:flex items-center gap-2 shrink-0"
        >
          <button
            type="button"
            onClick={onSelectStopwatch}
            className={navBtnClass(activeDialog === 'none')}
          >
            <Timer className={`h-4 w-4 ${activeDialog === 'none' ? 'text-sky-100' : 'text-sky-600 dark:text-sky-300'}`} />
            <span>Stopwatch</span>
          </button>

          <button
            type="button"
            onClick={onOpenSessions}
            className={navBtnClass(activeDialog === 'sessions')}
          >
            <History className={`h-4 w-4 ${activeDialog === 'sessions' ? 'text-sky-100' : 'text-sky-600 dark:text-sky-300'}`} />
            <span>Sessions{sessionCount > 0 ? ` (${sessionCount})` : ''}</span>
          </button>

          <button
            type="button"
            onClick={onOpenAnalytics}
            className={navBtnClass(activeDialog === 'analytics')}
          >
            <BarChart3 className={`h-4 w-4 ${activeDialog === 'analytics' ? 'text-sky-100' : 'text-sky-600 dark:text-sky-300'}`} />
            <span>Charts</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className={navBtnClass(activeDialog === 'settings')}
          >
            <Settings className={`h-4 w-4 ${activeDialog === 'settings' ? 'text-sky-100' : 'text-sky-600 dark:text-sky-300'}`} />
            <span>Settings</span>
          </button>
        </nav>

        {/* Right: Utility Controls + Live Clock */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Theme switch pill */}
          <button
            type="button"
            onClick={onToggleTheme}
            role="switch"
            aria-checked={isDark}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Switch to Light Mode (T)' : 'Switch to Dark Mode (T)'}
            className="tivoriq-panel inline-flex h-10 sm:h-11 items-center gap-1.5 sm:gap-2 rounded-full px-2.5 sm:px-3 transition-all duration-200 hover:border-sky-400/60 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <Sun
              className={`h-4 w-4 transition-colors ${
                !isDark ? 'text-amber-500' : 'text-amber-300/65'
              }`}
            />
            <span
              className={`relative hidden sm:inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                isDark ? 'bg-sky-500/85' : 'bg-slate-300'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform duration-200 ${
                  isDark ? 'translate-x-[18px]' : 'translate-x-1'
                }`}
              />
            </span>
            <Moon
              className={`h-4 w-4 transition-colors ${
                isDark ? 'text-sky-200' : 'text-slate-400'
              }`}
            />
          </button>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            title={soundEnabled ? 'Sound ON (S)' : 'Sound OFF (S)'}
            className={`tivoriq-panel inline-flex h-10 sm:h-11 min-w-[40px] items-center justify-center gap-1.5 rounded-full px-2.5 sm:px-3 text-xs sm:text-sm font-semibold transition-all duration-200 hover:border-sky-400/60 cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
              soundEnabled
                ? isDark
                  ? 'text-emerald-400'
                  : 'text-emerald-600'
                : isDark
                  ? 'text-slate-400'
                  : 'text-slate-500'
            }`}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            <span className="hidden xl:inline font-display tracking-wider">
              {soundEnabled ? 'ON' : 'OFF'}
            </span>
          </button>

          {/* Fullscreen Toggle */}
          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            title={isFullscreen ? 'Exit Fullscreen (F)' : 'Enter Fullscreen (F)'}
            className="tivoriq-panel hidden sm:inline-flex h-11 w-11 items-center justify-center rounded-full text-slate-700 dark:text-slate-200 transition-all duration-200 hover:text-sky-600 dark:hover:text-sky-300 hover:border-sky-400/60 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>

          {/* Mobile Settings Icon */}
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open settings"
            className="tivoriq-panel inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-full text-slate-700 dark:text-slate-200 transition-all duration-200 hover:border-sky-400/60 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <Settings className="h-4 w-4" />
          </button>

          {/* Live Digital Clock & Date (Desktop / Tablet) */}
          <div className="tivoriq-panel hidden md:flex flex-col items-end justify-center rounded-2xl px-3.5 py-1.5 leading-tight shrink-0">
            <span className="font-mono-num text-[0.92rem] xl:text-[1.02rem] font-semibold text-slate-900 dark:text-white whitespace-nowrap">
              {formattedTime}
            </span>
            <span className="inline-flex items-center gap-1 text-[0.66rem] text-slate-600 dark:text-sky-200/75 whitespace-nowrap">
              <span>{formattedDate}</span>
              <Calendar className="h-3 w-3 opacity-80" />
            </span>
          </div>
        </div>
      </div>

      {/* Subtle hairline divider */}
      <div
        className={`mx-auto mt-2.5 h-px max-w-[1440px] ${
          isDark
            ? 'bg-gradient-to-r from-transparent via-sky-400/35 to-transparent'
            : 'bg-gradient-to-r from-transparent via-sky-500/25 to-transparent'
        }`}
        aria-hidden="true"
      />
    </header>
  );
}
