import type { LapRecord, LapStats, ThemeMode } from '../types/stopwatch';

interface LapMiniChartProps {
  laps: LapRecord[];
  stats: LapStats;
  theme: ThemeMode;
}

export function LapMiniChart({ laps, stats, theme }: LapMiniChartProps) {
  if (laps.length === 0) return null;

  const isDark = theme === 'dark';
  // Chronological order (oldest -> newest) for intuitive left-to-right trend, cap at latest 16 bars
  const chronological = [...laps].sort((a, b) => a.lapNumber - b.lapNumber).slice(-16);
  const maxMs = Math.max(...chronological.map((l) => l.lapDurationMs), 1);
  const avgY = stats.averageLapMs !== null ? 44 - (stats.averageLapMs / maxMs) * 38 : null;

  return (
    <div className="mt-3 pt-3 border-t border-slate-200 dark:border-sky-400/15">
      <div className="flex items-center justify-between text-[0.7rem] mb-1.5">
        <span className="text-slate-500 dark:text-slate-400 font-medium">
          Lap Pace Trend
        </span>
        <span className="font-mono-num text-sky-600 dark:text-sky-300">
          Last {chronological.length}
        </span>
      </div>
      <svg
        viewBox="0 0 220 48"
        className="w-full h-12 overflow-visible"
        role="img"
        aria-label="Lap pace bar chart"
      >
        {avgY !== null && chronological.length >= 2 && (
          <line
            x1="0"
            y1={avgY}
            x2="220"
            y2={avgY}
            stroke={isDark ? 'rgba(56,189,248,0.6)' : 'rgba(2,132,199,0.55)'}
            strokeWidth="1"
            strokeDasharray="3 3"
          />
        )}
        {chronological.map((lap, idx) => {
          const barW = Math.max(5, Math.min(18, 200 / chronological.length - 3));
          const totalGap = 220 / chronological.length;
          const x = idx * totalGap + (totalGap - barW) / 2;
          const h = Math.max(4, (lap.lapDurationMs / maxMs) * 38);
          const y = 44 - h;
          const isFastest = laps.length >= 2 && stats.fastestLap?.id === lap.id;
          const isSlowest = laps.length >= 2 && stats.slowestLap?.id === lap.id;
          const fill = isFastest
            ? '#10b981'
            : isSlowest
              ? '#f59e0b'
              : isDark
                ? '#38bdf8'
                : '#0284c7';

          return (
            <rect
              key={lap.id}
              x={x}
              y={y}
              width={barW}
              height={h}
              rx="2"
              fill={fill}
              opacity={isFastest || isSlowest ? '0.95' : '0.78'}
            >
              <title>{`Lap #${lap.lapNumber}: ${(lap.lapDurationMs / 1000).toFixed(2)}s`}</title>
            </rect>
          );
        })}
      </svg>
    </div>
  );
}
