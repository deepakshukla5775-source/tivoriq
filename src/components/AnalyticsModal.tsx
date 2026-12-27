import { useMemo, useState } from 'react';
import { BarChart3, Clock, History, Hourglass, Sigma, Trophy, X } from 'lucide-react';
import type {
  LapRecord,
  LapStats,
  PrecisionMode,
  StopwatchSession,
  ThemeMode,
} from '../types/stopwatch';
import { formatTime } from '../utils/time';

interface AnalyticsModalProps {
  open: boolean;
  theme: ThemeMode;
  precision: PrecisionMode;
  totalElapsedMs: number;
  laps: LapRecord[];
  stats: LapStats;
  sessions: StopwatchSession[];
  onClose: () => void;
}

export function AnalyticsModal({
  open,
  theme,
  precision,
  totalElapsedMs,
  laps,
  stats,
  sessions,
  onClose,
}: AnalyticsModalProps) {
  const [hoveredLapId, setHoveredLapId] = useState<string | null>(null);
  const [hoveredSessionId, setHoveredSessionId] = useState<string | null>(null);

  const chronologicalLaps = useMemo(
    () => [...laps].sort((a, b) => a.lapNumber - b.lapNumber),
    [laps]
  );

  const totalSavedTimeMs = useMemo(
    () => sessions.reduce((acc, s) => acc + s.totalElapsedMs, 0),
    [sessions]
  );

  if (!open) return null;

  const isDark = theme === 'dark';

  // Bar chart dimensions
  const chartW = 560;
  const chartH = 190;
  const padL = 46;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;
  const maxLapMs = Math.max(...chronologicalLaps.map((l) => l.lapDurationMs), 1000);
  const avgLineY =
    stats.averageLapMs !== null
      ? padT + innerH - (stats.averageLapMs / maxLapMs) * innerH
      : null;

  const hoveredLap = chronologicalLaps.find((l) => l.id === hoveredLapId) ?? null;

  // Trend line path
  const trendPoints = chronologicalLaps.map((lap, idx) => {
    const x =
      chronologicalLaps.length === 1
        ? padL + innerW / 2
        : padL + (idx / (chronologicalLaps.length - 1)) * innerW;
    const y = padT + innerH - (lap.lapDurationMs / maxLapMs) * innerH;
    return { x, y, lap };
  });
  const trendPath = trendPoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const trendAreaPath =
    trendPoints.length > 1
      ? `${trendPath} L ${trendPoints[trendPoints.length - 1].x.toFixed(1)} ${(padT + innerH).toFixed(1)} L ${trendPoints[0].x.toFixed(1)} ${(padT + innerH).toFixed(1)} Z`
      : '';

  // Session comparison chart
  const recentSessions = [...sessions].slice(0, 10).reverse();
  const maxSessionMs = Math.max(...recentSessions.map((s) => s.totalElapsedMs), 1000);
  const hoveredSession = recentSessions.find((s) => s.id === hoveredSessionId) ?? null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tivoriq-analytics-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-in tivoriq-panel w-full max-w-[820px] max-h-[90vh] flex flex-col rounded-3xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-sky-400/15">
          <div className="flex items-center gap-2.5">
            <BarChart3 className="h-5 w-5 text-sky-500 dark:text-sky-400" />
            <h2
              id="tivoriq-analytics-title"
              className="font-display text-lg sm:text-xl font-semibold tracking-wide text-slate-900 dark:text-white"
            >
              Statistics & Analytics
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close analytics"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-sky-500/15 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="tivoriq-scroll flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-6">
          {/* KPI Summary Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="rounded-2xl border border-slate-200 dark:border-sky-400/15 bg-slate-100/70 dark:bg-slate-900/50 p-3">
              <div className="flex items-center gap-1.5 text-[0.7rem] text-slate-500 dark:text-slate-400 mb-1">
                <Clock className="h-3.5 w-3.5 text-sky-500" />
                <span>Elapsed</span>
              </div>
              <div className="font-mono-num text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate">
                {formatTime(totalElapsedMs, precision)}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-sky-400/15 bg-slate-100/70 dark:bg-slate-900/50 p-3">
              <div className="flex items-center gap-1.5 text-[0.7rem] text-slate-500 dark:text-slate-400 mb-1">
                <BarChart3 className="h-3.5 w-3.5 text-violet-500" />
                <span>Total Laps</span>
              </div>
              <div className="font-mono-num text-sm font-semibold text-slate-900 dark:text-white">
                {stats.totalLaps}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-sky-400/15 bg-slate-100/70 dark:bg-slate-900/50 p-3">
              <div className="flex items-center gap-1.5 text-[0.7rem] text-emerald-600 dark:text-emerald-400 mb-1">
                <Trophy className="h-3.5 w-3.5" />
                <span>Fastest</span>
              </div>
              <div className="font-mono-num text-xs sm:text-sm font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                {stats.fastestLap ? formatTime(stats.fastestLap.lapDurationMs, precision) : '—'}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-sky-400/15 bg-slate-100/70 dark:bg-slate-900/50 p-3">
              <div className="flex items-center gap-1.5 text-[0.7rem] text-amber-600 dark:text-amber-400 mb-1">
                <Hourglass className="h-3.5 w-3.5" />
                <span>Slowest</span>
              </div>
              <div className="font-mono-num text-xs sm:text-sm font-semibold text-amber-600 dark:text-amber-400 truncate">
                {stats.slowestLap ? formatTime(stats.slowestLap.lapDurationMs, precision) : '—'}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-sky-400/15 bg-slate-100/70 dark:bg-slate-900/50 p-3">
              <div className="flex items-center gap-1.5 text-[0.7rem] text-sky-600 dark:text-sky-400 mb-1">
                <Sigma className="h-3.5 w-3.5" />
                <span>Average</span>
              </div>
              <div className="font-mono-num text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate">
                {stats.averageLapMs !== null ? formatTime(stats.averageLapMs, precision) : '—'}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-sky-400/15 bg-slate-100/70 dark:bg-slate-900/50 p-3">
              <div className="flex items-center gap-1.5 text-[0.7rem] text-slate-500 dark:text-slate-400 mb-1">
                <History className="h-3.5 w-3.5 text-sky-500" />
                <span>Sessions</span>
              </div>
              <div className="font-mono-num text-sm font-semibold text-slate-900 dark:text-white">
                {sessions.length}
              </div>
            </div>
          </div>

          {/* Lap Duration Bar Chart */}
          <section className="rounded-2xl border border-slate-200 dark:border-sky-400/15 bg-slate-50/70 dark:bg-slate-950/45 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Lap Duration Comparison
              </h3>
              <div className="text-xs font-mono-num text-sky-600 dark:text-sky-300">
                {hoveredLap
                  ? `Lap #${hoveredLap.lapNumber}: ${formatTime(hoveredLap.lapDurationMs, precision)}`
                  : 'Hover or tap bars for exact split'}
              </div>
            </div>

            {chronologicalLaps.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                Record at least one lap to visualize individual lap durations.
              </div>
            ) : (
              <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-auto overflow-visible">
                {/* Horizontal gridlines */}
                {[0, 0.5, 1].map((ratio) => {
                  const y = padT + innerH * (1 - ratio);
                  return (
                    <g key={ratio}>
                      <line
                        x1={padL}
                        y1={y}
                        x2={chartW - padR}
                        y2={y}
                        stroke={isDark ? 'rgba(148,163,184,0.16)' : 'rgba(15,23,42,0.1)'}
                        strokeWidth="1"
                      />
                      <text
                        x={padL - 8}
                        y={y + 3}
                        textAnchor="end"
                        fontSize="10"
                        className="font-mono-num"
                        fill={isDark ? '#94a3b8' : '#64748b'}
                      >
                        {((maxLapMs * ratio) / 1000).toFixed(1)}s
                      </text>
                    </g>
                  );
                })}

                {/* Average dashed line */}
                {avgLineY !== null && chronologicalLaps.length >= 2 && (
                  <line
                    x1={padL}
                    y1={avgLineY}
                    x2={chartW - padR}
                    y2={avgLineY}
                    stroke="#38bdf8"
                    strokeWidth="1.5"
                    strokeDasharray="5 4"
                  />
                )}

                {/* Bars */}
                {chronologicalLaps.map((lap, idx) => {
                  const slotW = innerW / chronologicalLaps.length;
                  const barW = Math.max(6, Math.min(34, slotW * 0.68));
                  const x = padL + idx * slotW + (slotW - barW) / 2;
                  const h = Math.max(4, (lap.lapDurationMs / maxLapMs) * innerH);
                  const y = padT + innerH - h;
                  const isFastest = laps.length >= 2 && stats.fastestLap?.id === lap.id;
                  const isSlowest = laps.length >= 2 && stats.slowestLap?.id === lap.id;
                  const fill = isFastest
                    ? '#10b981'
                    : isSlowest
                      ? '#f59e0b'
                      : isDark
                        ? '#38bdf8'
                        : '#0284c7';
                  const isHovered = hoveredLapId === lap.id;

                  return (
                    <g
                      key={lap.id}
                      onMouseEnter={() => setHoveredLapId(lap.id)}
                      onMouseLeave={() => setHoveredLapId(null)}
                      onClick={() => setHoveredLapId(lap.id)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={x}
                        y={y}
                        width={barW}
                        height={h}
                        rx="4"
                        fill={fill}
                        opacity={isHovered ? 1 : 0.85}
                      />
                      {chronologicalLaps.length <= 18 && (
                        <text
                          x={x + barW / 2}
                          y={chartH - 10}
                          textAnchor="middle"
                          fontSize="10"
                          className="font-mono-num"
                          fill={isDark ? '#cbd5e1' : '#475569'}
                        >
                          {lap.lapNumber}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            )}

            <div className="mt-2 flex flex-wrap items-center gap-4 text-[0.72rem] text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
                <span>Fastest</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" />
                <span>Slowest</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-sky-400" />
                <span>Standard Lap</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 border-t-2 border-dashed border-sky-400" />
                <span>Average</span>
              </span>
            </div>
          </section>

          {/* Pace Trend Line Chart */}
          {chronologicalLaps.length >= 2 && (
            <section className="rounded-2xl border border-slate-200 dark:border-sky-400/15 bg-slate-50/70 dark:bg-slate-950/45 p-4">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-3">
                Lap Pace Trend Curve
              </h3>
              <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-auto overflow-visible">
                <defs>
                  <linearGradient id="paceArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity={isDark ? '0.35' : '0.22'} />
                    <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[0, 0.5, 1].map((ratio) => {
                  const y = padT + innerH * (1 - ratio);
                  return (
                    <g key={ratio}>
                      <line
                        x1={padL}
                        y1={y}
                        x2={chartW - padR}
                        y2={y}
                        stroke={isDark ? 'rgba(148,163,184,0.16)' : 'rgba(15,23,42,0.1)'}
                        strokeWidth="1"
                      />
                      <text
                        x={padL - 8}
                        y={y + 3}
                        textAnchor="end"
                        fontSize="10"
                        className="font-mono-num"
                        fill={isDark ? '#94a3b8' : '#64748b'}
                      >
                        {((maxLapMs * ratio) / 1000).toFixed(1)}s
                      </text>
                    </g>
                  );
                })}
                {trendAreaPath && <path d={trendAreaPath} fill="url(#paceArea)" />}
                <path
                  d={trendPath}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {trendPoints.map((p) => {
                  const isFastest = stats.fastestLap?.id === p.lap.id;
                  const isSlowest = stats.slowestLap?.id === p.lap.id;
                  return (
                    <circle
                      key={p.lap.id}
                      cx={p.x}
                      cy={p.y}
                      r={isFastest || isSlowest ? 5 : 3.5}
                      fill={isFastest ? '#10b981' : isSlowest ? '#f59e0b' : '#ffffff'}
                      stroke={isFastest ? '#064e3b' : isSlowest ? '#78350f' : '#0284c7'}
                      strokeWidth="1.6"
                    >
                      <title>{`Lap #${p.lap.lapNumber}: ${formatTime(p.lap.lapDurationMs, precision)}`}</title>
                    </circle>
                  );
                })}
              </svg>
            </section>
          )}

          {/* Saved Session History Comparison */}
          <section className="rounded-2xl border border-slate-200 dark:border-sky-400/15 bg-slate-50/70 dark:bg-slate-950/45 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                  Saved Sessions Overview
                </h3>
                <p className="text-[0.72rem] text-slate-500 dark:text-slate-400">
                  Cumulative saved time: <span className="font-mono-num">{formatTime(totalSavedTimeMs, precision)}</span>
                </p>
              </div>
              <div className="text-xs font-mono-num text-sky-600 dark:text-sky-300">
                {hoveredSession
                  ? `${hoveredSession.name}: ${formatTime(hoveredSession.totalElapsedMs, precision)}`
                  : `${sessions.length} saved`}
              </div>
            </div>

            {recentSessions.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                No saved sessions yet. Use “Save Session” or “Save &amp; Reset” to track progress over time.
              </div>
            ) : (
              <svg viewBox={`0 0 ${chartW} 150`} className="w-full h-auto overflow-visible">
                {recentSessions.map((sess, idx) => {
                  const slotW = innerW / recentSessions.length;
                  const barW = Math.max(10, Math.min(44, slotW * 0.65));
                  const x = padL + idx * slotW + (slotW - barW) / 2;
                  const h = Math.max(6, (sess.totalElapsedMs / maxSessionMs) * 100);
                  const y = 118 - h;
                  return (
                    <g
                      key={sess.id}
                      onMouseEnter={() => setHoveredSessionId(sess.id)}
                      onMouseLeave={() => setHoveredSessionId(null)}
                      onClick={() => setHoveredSessionId(sess.id)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={x}
                        y={y}
                        width={barW}
                        height={h}
                        rx="4"
                        fill={hoveredSessionId === sess.id ? '#38bdf8' : '#0284c7'}
                        opacity={hoveredSessionId === sess.id ? 1 : 0.82}
                      />
                      <text
                        x={x + barW / 2}
                        y={136}
                        textAnchor="middle"
                        fontSize="10"
                        className="font-mono-num"
                        fill={isDark ? '#cbd5e1' : '#475569'}
                      >
                        S{idx + 1}
                      </text>
                    </g>
                  );
                })}
              </svg>
            )}
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end px-5 sm:px-6 py-3.5 border-t border-slate-200 dark:border-sky-400/15">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-sky-600 hover:bg-sky-500 px-6 py-2 text-sm font-semibold text-white transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
