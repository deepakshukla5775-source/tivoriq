import {
  DEFAULT_ACTIVE_PROGRESS,
  DEFAULT_PREFERENCES,
  type ActiveProgress,
  type LapRecord,
  type StopwatchSession,
  type TivoriqBackupPayload,
  type TivoriqPreferences,
} from '../types/stopwatch';

const PREFS_KEY = 'tivoriq_preferences_v1';
const LAPS_KEY = 'tivoriq_laps_v1';
const PROGRESS_KEY = 'tivoriq_active_progress_v2';
const SESSIONS_KEY = 'tivoriq_sessions_v2';

function sanitizeNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback;
}

function sanitizeLap(item: unknown, fallbackNum: number): LapRecord | null {
  if (!item || typeof item !== 'object') return null;
  const obj = item as Record<string, unknown>;
  const lapDurationMs = sanitizeNumber(obj.lapDurationMs, -1);
  const totalElapsedMs = sanitizeNumber(obj.totalElapsedMs, -1);
  if (lapDurationMs < 0 || totalElapsedMs < 0) return null;

  return {
    id:
      typeof obj.id === 'string' && obj.id.trim().length > 0
        ? obj.id
        : `lap-${Date.now()}-${fallbackNum}-${Math.random().toString(36).slice(2, 6)}`,
    lapNumber:
      typeof obj.lapNumber === 'number' && Number.isFinite(obj.lapNumber) && obj.lapNumber >= 1
        ? Math.floor(obj.lapNumber)
        : fallbackNum,
    lapDurationMs,
    totalElapsedMs,
    diffFromPrevMs:
      typeof obj.diffFromPrevMs === 'number' && Number.isFinite(obj.diffFromPrevMs)
        ? obj.diffFromPrevMs
        : null,
    recordedAt: typeof obj.recordedAt === 'string' ? obj.recordedAt : '',
  };
}

function sanitizeSession(item: unknown): StopwatchSession | null {
  if (!item || typeof item !== 'object') return null;
  const obj = item as Record<string, unknown>;
  if (typeof obj.id !== 'string' || !obj.id.trim()) return null;

  const rawLaps = Array.isArray(obj.laps) ? obj.laps : [];
  const laps: LapRecord[] = rawLaps
    .map((l, idx) => sanitizeLap(l, idx + 1))
    .filter((l): l is LapRecord => l !== null);

  return {
    id: obj.id,
    name:
      typeof obj.name === 'string' && obj.name.trim().length > 0
        ? obj.name.trim()
        : 'Saved Session',
    savedAt: typeof obj.savedAt === 'string' ? obj.savedAt : new Date().toISOString(),
    totalElapsedMs: sanitizeNumber(obj.totalElapsedMs, 0),
    lapCount: laps.length,
    fastestLapMs:
      typeof obj.fastestLapMs === 'number' && Number.isFinite(obj.fastestLapMs)
        ? obj.fastestLapMs
        : null,
    slowestLapMs:
      typeof obj.slowestLapMs === 'number' && Number.isFinite(obj.slowestLapMs)
        ? obj.slowestLapMs
        : null,
    averageLapMs:
      typeof obj.averageLapMs === 'number' && Number.isFinite(obj.averageLapMs)
        ? obj.averageLapMs
        : null,
    laps,
  };
}

export function loadPreferences(): TivoriqPreferences {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<TivoriqPreferences>;
    return {
      ...DEFAULT_PREFERENCES,
      ...parsed,
      soundVolume:
        typeof parsed.soundVolume === 'number'
          ? Math.min(1, Math.max(0, parsed.soundVolume))
          : DEFAULT_PREFERENCES.soundVolume,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: TivoriqPreferences): void {
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function loadSavedLaps(): LapRecord[] {
  try {
    const raw = window.localStorage.getItem(LAPS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((l, idx) => sanitizeLap(l, idx + 1))
      .filter((l): l is LapRecord => l !== null);
  } catch {
    return [];
  }
}

export function saveLaps(laps: LapRecord[]): void {
  try {
    window.localStorage.setItem(LAPS_KEY, JSON.stringify(laps));
  } catch {
    // Ignore storage errors
  }
}

export function loadActiveProgress(): ActiveProgress {
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return DEFAULT_ACTIVE_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ActiveProgress>;
    return {
      accumulatedMs: sanitizeNumber(parsed.accumulatedMs, 0),
      isRunning: Boolean(parsed.isRunning),
      startedAtWallMs:
        typeof parsed.startedAtWallMs === 'number' && Number.isFinite(parsed.startedAtWallMs)
          ? parsed.startedAtWallMs
          : null,
      sessionStartedAt:
        typeof parsed.sessionStartedAt === 'string' ? parsed.sessionStartedAt : null,
      sessionLabel: typeof parsed.sessionLabel === 'string' ? parsed.sessionLabel : '',
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
    };
  } catch {
    return DEFAULT_ACTIVE_PROGRESS;
  }
}

export function saveActiveProgress(progress: ActiveProgress): void {
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage errors
  }
}

export function loadSessions(): StopwatchSession[] {
  try {
    const raw = window.localStorage.getItem(SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((s) => sanitizeSession(s))
      .filter((s): s is StopwatchSession => s !== null);
  } catch {
    return [];
  }
}

export function saveSessions(sessions: StopwatchSession[]): void {
  try {
    window.localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  } catch {
    // Ignore storage errors
  }
}

export function buildBackupPayload(
  preferences: TivoriqPreferences,
  activeProgress: ActiveProgress,
  laps: LapRecord[],
  sessions: StopwatchSession[]
): TivoriqBackupPayload {
  return {
    app: 'TIVORIQ',
    version: 2,
    exportedAt: new Date().toISOString(),
    preferences,
    activeProgress,
    laps,
    sessions,
  };
}

export function parseBackupPayload(rawJson: string): {
  ok: true;
  data: TivoriqBackupPayload;
} | {
  ok: false;
  error: string;
} {
  try {
    const parsed = JSON.parse(rawJson) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Backup file does not contain a valid JSON object.' };
    }
    if (parsed.app !== 'TIVORIQ') {
      return { ok: false, error: 'This file is not a valid TIVORIQ backup.' };
    }

    const prefsRaw = (parsed.preferences ?? {}) as Partial<TivoriqPreferences>;
    const preferences: TivoriqPreferences = {
      ...DEFAULT_PREFERENCES,
      ...prefsRaw,
      soundVolume:
        typeof prefsRaw.soundVolume === 'number'
          ? Math.min(1, Math.max(0, prefsRaw.soundVolume))
          : DEFAULT_PREFERENCES.soundVolume,
    };

    const progRaw = (parsed.activeProgress ?? {}) as Partial<ActiveProgress>;
    const activeProgress: ActiveProgress = {
      accumulatedMs: sanitizeNumber(progRaw.accumulatedMs, 0),
      isRunning: Boolean(progRaw.isRunning),
      startedAtWallMs:
        typeof progRaw.startedAtWallMs === 'number' && Number.isFinite(progRaw.startedAtWallMs)
          ? progRaw.startedAtWallMs
          : null,
      sessionStartedAt:
        typeof progRaw.sessionStartedAt === 'string' ? progRaw.sessionStartedAt : null,
      sessionLabel: typeof progRaw.sessionLabel === 'string' ? progRaw.sessionLabel : '',
      updatedAt: typeof progRaw.updatedAt === 'string' ? progRaw.updatedAt : new Date().toISOString(),
    };

    const lapsRaw = Array.isArray(parsed.laps) ? parsed.laps : [];
    const laps = lapsRaw
      .map((l, idx) => sanitizeLap(l, idx + 1))
      .filter((l): l is LapRecord => l !== null);

    const sessionsRaw = Array.isArray(parsed.sessions) ? parsed.sessions : [];
    const sessions = sessionsRaw
      .map((s) => sanitizeSession(s))
      .filter((s): s is StopwatchSession => s !== null);

    return {
      ok: true,
      data: {
        app: 'TIVORIQ',
        version: 2,
        exportedAt:
          typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
        preferences,
        activeProgress,
        laps,
        sessions,
      },
    };
  } catch {
    return { ok: false, error: 'Could not read backup file. Please select a valid .json file.' };
  }
}
