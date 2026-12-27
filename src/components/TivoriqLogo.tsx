import type { ThemeMode } from '../types/stopwatch';

interface TivoriqLogoProps {
  theme: ThemeMode;
  compact?: boolean;
}

export function TivoriqLogo({ theme, compact = false }: TivoriqLogoProps) {
  const isDark = theme === 'dark';

  return (
    <div className="flex items-center gap-2.5 sm:gap-3.5 select-none shrink-0">
      {/* Custom TIVORIQ metallic stopwatch emblem */}
      <div className="relative flex items-center justify-center shrink-0">
        <svg
          width={compact ? 38 : 48}
          height={compact ? 42 : 52}
          viewBox="0 0 64 70"
          fill="none"
          aria-hidden="true"
          className={isDark ? 'drop-shadow-[0_0_12px_rgba(56,189,248,0.65)]' : 'drop-shadow-[0_4px_10px_rgba(2,132,199,0.28)]'}
        >
          <defs>
            <linearGradient id="logoBezel" x1="10" y1="14" x2="54" y2="62" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={isDark ? '#e0f2fe' : '#f8fafc'} />
              <stop offset="35%" stopColor={isDark ? '#38bdf8' : '#0ea5e9'} />
              <stop offset="70%" stopColor={isDark ? '#0284c7' : '#0369a1'} />
              <stop offset="100%" stopColor={isDark ? '#7dd3fc' : '#38bdf8'} />
            </linearGradient>
            <linearGradient id="logoCap" x1="24" y1="4" x2="40" y2="14" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="50%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#e2e8f0" />
            </linearGradient>
            <radialGradient id="logoFace" cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor={isDark ? '#0f2547' : '#ffffff'} />
              <stop offset="100%" stopColor={isDark ? '#040a18' : '#dbeafe'} />
            </radialGradient>
          </defs>

          {/* Left & Right side pushers */}
          <rect x="9" y="13" width="7" height="5" rx="1.5" transform="rotate(-38 9 13)" fill="url(#logoCap)" />
          <rect x="49.5" y="9.5" width="7" height="5" rx="1.5" transform="rotate(38 49.5 9.5)" fill="url(#logoCap)" />

          {/* Top start/pause pusher */}
          <rect x="28" y="8" width="8" height="6" rx="1.5" fill="url(#logoCap)" />
          <rect x="24.5" y="3.5" width="15" height="5" rx="2" fill="url(#logoCap)" />

          {/* Outer luminous bezel */}
          <circle cx="32" cy="39" r="24.5" fill="url(#logoFace)" stroke="url(#logoBezel)" strokeWidth="3.5" />
          {/* Precision active sweep arc */}
          <path
            d="M 32 18.5 A 20.5 20.5 0 0 1 51.5 32.5"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="32" cy="39" r="20.5" stroke={isDark ? 'rgba(56,189,248,0.32)' : 'rgba(2,132,199,0.28)'} strokeWidth="1" />

          {/* Cardinal precision ticks */}
          <line x1="32" y1="21" x2="32" y2="25" stroke={isDark ? '#e0f2fe' : '#0f172a'} strokeWidth="2" strokeLinecap="round" />
          <line x1="32" y1="53" x2="32" y2="57" stroke={isDark ? '#7dd3fc' : '#0284c7'} strokeWidth="1.6" strokeLinecap="round" />
          <line x1="14" y1="39" x2="18" y2="39" stroke={isDark ? '#7dd3fc' : '#0284c7'} strokeWidth="1.6" strokeLinecap="round" />
          <line x1="46" y1="39" x2="50" y2="39" stroke={isDark ? '#7dd3fc' : '#0284c7'} strokeWidth="1.6" strokeLinecap="round" />

          {/* Sleek stopwatch sweep needle & split marker */}
          <line x1="32" y1="39" x2="43.5" y2="28" stroke="#38bdf8" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="32" y1="39" x2="25" y2="46.5" stroke="#f43f5e" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="32" cy="39" r="3" fill={isDark ? '#f8fafc' : '#0f172a'} stroke="#38bdf8" strokeWidth="1.4" />
        </svg>
      </div>

      {/* Wordmark + Tagline */}
      <div className="flex flex-col leading-none">
        <div
          className={`font-display font-bold italic tracking-[0.12em] whitespace-nowrap ${
            compact ? 'text-[1.25rem]' : 'text-[1.75rem] xl:text-[2rem]'
          } ${isDark ? 'tivoriq-wordmark-dark' : 'tivoriq-wordmark-light'}`}
        >
          TIVO
          <span className={isDark ? 'text-sky-400 drop-shadow-[0_0_12px_rgba(56,189,248,0.8)]' : 'text-sky-600'}>
            RIQ
          </span>
        </div>
        {!compact && (
          <span
            className={`mt-1 text-[0.65rem] xl:text-[0.7rem] font-medium tracking-[0.2em] whitespace-nowrap ${
              isDark ? 'text-sky-200/80' : 'text-slate-600'
            }`}
          >
            PRECISION • TIME • PERFECTION
          </span>
        )}
      </div>
    </div>
  );
}
