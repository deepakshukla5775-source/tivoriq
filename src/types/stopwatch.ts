export type DialMode = 'digital' | 'analog';
export type ThemeMode = 'dark' | 'light';
export type PrecisionMode = 'cs' | 'ms'; // centiseconds (0.01s) or milliseconds (0.001s)
export type ClockFormat = '12h' | '24h';
export type SoundStyle = 'mechanical' | 'beep' | 'chime';

export interface LapRecord {
  id: string;
  lapNumber: number;
  lapDurationMs: number;
  totalElapsedMs: number;
  diffFromPrevMs: number | null;
  recordedAt: string;
}

export interface LapStats {
  totalLaps: number;
  fastestLap: LapRecord | null;
  slowestLap: LapRecord | null;
  averageLapMs: number | null;
}

export interface ActiveProgress {
  accumulatedMs: number;
  isRunning: boolean;
  startedAtWallMs: number | null;
  sessionStartedAt: string | null;
  sessionLabel: string;
  updatedAt: string;
}

export interface StopwatchSession {
  id: string;
  name: string;
  savedAt: string;
  totalElapsedMs: number;
  lapCount: number;
  fastestLapMs: number | null;
  slowestLapMs: number | null;
  averageLapMs: number | null;
  laps: LapRecord[];
}

export interface TivoriqPreferences {
  theme: ThemeMode;
  dialMode: DialMode;
  precision: PrecisionMode;
  clockFormat: ClockFormat;
  soundEnabled: boolean;
  soundStyle: SoundStyle;
  soundVolume: number; // 0..1
  tickSound: boolean;
  particlesEnabled: boolean;
  autoSaveLaps: boolean;
  showKeyboardHints: boolean;
}

export interface TivoriqBackupPayload {
  app: 'TIVORIQ';
  version: 2;
  exportedAt: string;
  preferences: TivoriqPreferences;
  activeProgress: ActiveProgress;
  laps: LapRecord[];
  sessions: StopwatchSession[];
}

export const DEFAULT_PREFERENCES: TivoriqPreferences = {
  theme: 'dark',
  dialMode: 'digital',
  precision: 'cs',
  clockFormat: '12h',
  soundEnabled: true,
  soundStyle: 'mechanical',
  soundVolume: 0.6,
  tickSound: false,
  particlesEnabled: true,
  autoSaveLaps: true,
  showKeyboardHints: true,
};

export const DEFAULT_ACTIVE_PROGRESS: ActiveProgress = {
  accumulatedMs: 0,
  isRunning: false,
  startedAtWallMs: null,
  sessionStartedAt: null,
  sessionLabel: '',
  updatedAt: '',
};
