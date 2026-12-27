import type { LapRecord, LapStats, PrecisionMode } from '../types/stopwatch';

export interface FormattedTimeParts {
  hours: string;
  minutes: string;
  seconds: string;
  fraction: string;
  unitLabel: string;
}

export function splitTimeParts(ms: number, precision: PrecisionMode = 'cs'): FormattedTimeParts {
  const safeMs = Math.max(0, Math.floor(ms));
  const totalSeconds = Math.floor(safeMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const remainderMs = safeMs % 1000;

  return {
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
    fraction:
      precision === 'ms'
        ? String(remainderMs).padStart(3, '0')
        : String(Math.floor(remainderMs / 10)).padStart(2, '0'),
    unitLabel: precision === 'ms' ? 'MS' : 'MS',
  };
}

export function formatTime(ms: number, precision: PrecisionMode = 'cs'): string {
  const parts = splitTimeParts(ms, precision);
  return `${parts.hours}:${parts.minutes}:${parts.seconds}.${parts.fraction}`;
}

export function formatDiff(diffMs: number | null, precision: PrecisionMode = 'cs'): string {
  if (diffMs === null) return '—';
  const sign = diffMs > 0 ? '+' : diffMs < 0 ? '-' : '±';
  const absMs = Math.abs(Math.round(diffMs));
  const seconds = Math.floor(absMs / 1000);
  const frac =
    precision === 'ms'
      ? String(absMs % 1000).padStart(3, '0')
      : String(Math.floor((absMs % 1000) / 10)).padStart(2, '0');
  return `${sign}${seconds}.${frac}`;
}

export function computeLapStats(laps: LapRecord[]): LapStats {
  if (laps.length === 0) {
    return {
      totalLaps: 0,
      fastestLap: null,
      slowestLap: null,
      averageLapMs: null,
    };
  }

  let fastest = laps[0];
  let slowest = laps[0];
  let sum = 0;

  for (const lap of laps) {
    sum += lap.lapDurationMs;
    if (lap.lapDurationMs < fastest.lapDurationMs) {
      fastest = lap;
    }
    if (lap.lapDurationMs > slowest.lapDurationMs) {
      slowest = lap;
    }
  }

  return {
    totalLaps: laps.length,
    fastestLap: fastest,
    slowestLap: slowest,
    averageLapMs: sum / laps.length,
  };
}

export function buildCsvContent(
  laps: LapRecord[],
  precision: PrecisionMode,
  stats: LapStats
): string {
  const header = ['Lap #', 'Lap Time', 'Total Elapsed', 'Difference', 'Status', 'Recorded At'];
  const ordered = [...laps].sort((a, b) => a.lapNumber - b.lapNumber);
  const rows = ordered.map((lap) => {
    const isFastest = laps.length >= 2 && stats.fastestLap?.id === lap.id;
    const isSlowest = laps.length >= 2 && stats.slowestLap?.id === lap.id;
    const status = isFastest ? 'Fastest' : isSlowest ? 'Slowest' : '';
    return [
      String(lap.lapNumber).padStart(2, '0'),
      formatTime(lap.lapDurationMs, precision),
      formatTime(lap.totalElapsedMs, precision),
      formatDiff(lap.diffFromPrevMs, precision),
      status,
      lap.recordedAt,
    ]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(',');
  });

  return [header.join(','), ...rows].join('\r\n');
}

export function buildCopyText(
  laps: LapRecord[],
  precision: PrecisionMode,
  stats: LapStats
): string {
  const ordered = [...laps].sort((a, b) => a.lapNumber - b.lapNumber);
  const lines = [
    'TIVORIQ — Lap History Export',
    'PRECISION • TIME • PERFECTION',
    '------------------------------------------------------------',
    'Lap  | Lap Time      | Total Time    | Diff     | Note',
    ...ordered.map((lap) => {
      const isFastest = laps.length >= 2 && stats.fastestLap?.id === lap.id;
      const isSlowest = laps.length >= 2 && stats.slowestLap?.id === lap.id;
      const note = isFastest ? 'Fastest' : isSlowest ? 'Slowest' : '';
      return [
        String(lap.lapNumber).padStart(2, '0').padEnd(4),
        formatTime(lap.lapDurationMs, precision).padEnd(13),
        formatTime(lap.totalElapsedMs, precision).padEnd(13),
        formatDiff(lap.diffFromPrevMs, precision).padEnd(8),
        note,
      ].join(' | ');
    }),
  ];

  if (stats.averageLapMs !== null) {
    lines.push('------------------------------------------------------------');
    lines.push(`Average Lap: ${formatTime(stats.averageLapMs, precision)}`);
    if (stats.fastestLap) {
      lines.push(`Fastest Lap: ${formatTime(stats.fastestLap.lapDurationMs, precision)} (#${stats.fastestLap.lapNumber})`);
    }
    if (stats.slowestLap) {
      lines.push(`Slowest Lap: ${formatTime(stats.slowestLap.lapDurationMs, precision)} (#${stats.slowestLap.lapNumber})`);
    }
  }

  return lines.join('\n');
}
