import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BarChart3, Clock, Flag, History, Hourglass, Sigma, Trophy } from 'lucide-react';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { AnalyticsModal } from './components/AnalyticsModal';
import { ControlBar } from './components/ControlBar';
import { Header } from './components/Header';
import { LapHistoryPanel } from './components/LapHistoryPanel';
import { LapMiniChart } from './components/LapMiniChart';
import { LeftSidebar } from './components/LeftSidebar';
import { ResetConfirmModal } from './components/ResetConfirmModal';
import { SessionsModal } from './components/SessionsModal';
import { SettingsModal } from './components/SettingsModal';
import { StopwatchDial, type StopwatchDialHandle } from './components/StopwatchDial';
import {
  DEFAULT_PREFERENCES,
  type ActiveProgress,
  type DialMode,
  type LapRecord,
  type StopwatchSession,
  type TivoriqPreferences,
} from './types/stopwatch';
import { soundEngine } from './utils/sound';
import {
  buildBackupPayload,
  loadActiveProgress,
  loadPreferences,
  loadSavedLaps,
  loadSessions,
  parseBackupPayload,
  saveActiveProgress,
  saveLaps,
  savePreferences,
  saveSessions,
} from './utils/storage';
import { buildCopyText, buildCsvContent, computeLapStats, formatTime } from './utils/time';

type ActiveDialog = 'none' | 'settings' | 'sessions' | 'analytics';

function computeInitialState() {
  const initialPrefs = loadPreferences();
  const savedProgress = loadActiveProgress();
  const savedLaps = initialPrefs.autoSaveLaps ? loadSavedLaps() : [];
  const savedSessions = loadSessions();

  let initialElapsed = savedProgress.accumulatedMs;
  let initialRunning = false;

  if (savedProgress.isRunning && savedProgress.startedAtWallMs !== null) {
    const delta = Math.max(0, Date.now() - savedProgress.startedAtWallMs);
    initialElapsed = savedProgress.accumulatedMs + delta;
    initialRunning = true;
  }

  return {
    initialPrefs,
    initialLaps: savedLaps,
    initialSessions: savedSessions,
    initialElapsed,
    initialRunning,
    initialStartedAtWallMs: initialRunning ? Date.now() : null,
    sessionStartedAt: savedProgress.sessionStartedAt,
    sessionLabel: savedProgress.sessionLabel,
    wasRestored: initialElapsed > 0 || savedLaps.length > 0,
  };
}

export default function App() {
  const initRef = useRef<ReturnType<typeof computeInitialState> | null>(null);
  if (!initRef.current) {
    initRef.current = computeInitialState();
  }
  const init = initRef.current;

  const [prefs, setPrefs] = useState<TivoriqPreferences>(init.initialPrefs);
  const [laps, setLaps] = useState<LapRecord[]>(init.initialLaps);
  const [sessions, setSessions] = useState<StopwatchSession[]>(init.initialSessions);
  const [isRunning, setIsRunning] = useState<boolean>(init.initialRunning);
  const [displayElapsedMs, setDisplayElapsedMs] = useState<number>(init.initialElapsed);
  const [activeDialog, setActiveDialog] = useState<ActiveDialog>('none');
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirmingClear, setConfirmingClear] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Accurate monotonic clock refs (never rely on setInterval for stopwatch accuracy)
  const dialRef = useRef<StopwatchDialHandle | null>(null);
  const rafRef = useRef<number>(0);
  const startPerfRef = useRef<number>(init.initialRunning ? performance.now() : 0);
  const startedAtWallRef = useRef<number | null>(init.initialStartedAtWallMs);
  const accumulatedMsRef = useRef<number>(init.initialElapsed);
  const sessionStartedAtRef = useRef<string | null>(init.sessionStartedAt);
  const lastUiSyncRef = useRef<number>(0);
  const lastAutoSaveRef = useRef<number>(0);
  const lastTickSecondRef = useRef<number>(Math.floor(init.initialElapsed / 1000));
  const toastTimerRef = useRef<number | null>(null);

  // Always keep fresh refs for event handlers and RAF loop
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;
  const isRunningRef = useRef(isRunning);
  isRunningRef.current = isRunning;
  const lapsRef = useRef(laps);
  lapsRef.current = laps;

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const getCurrentElapsedMs = useCallback((): number => {
    if (isRunningRef.current) {
      return accumulatedMsRef.current + Math.max(0, performance.now() - startPerfRef.current);
    }
    return accumulatedMsRef.current;
  }, []);

  const persistProgressSnapshot = useCallback(
    (runningOverride?: boolean, elapsedOverride?: number) => {
      const running = runningOverride ?? isRunningRef.current;
      const elapsed = elapsedOverride ?? getCurrentElapsedMs();
      const snapshot: ActiveProgress = {
        accumulatedMs: elapsed,
        isRunning: running,
        startedAtWallMs: running ? Date.now() : null,
        sessionStartedAt: sessionStartedAtRef.current,
        sessionLabel: init.sessionLabel,
        updatedAt: new Date().toISOString(),
      };
      saveActiveProgress(snapshot);
    },
    [getCurrentElapsedMs, init.sessionLabel]
  );

  // Show restored message once on boot if progress was recovered
  useEffect(() => {
    dialRef.current?.updateElapsed(accumulatedMsRef.current);
    if (init.wasRestored) {
      showToast(
        init.initialRunning
          ? 'Progress restored — timer still running'
          : 'Saved stopwatch progress restored'
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync dark/light class on <html> and save preferences
  useEffect(() => {
    const root = document.documentElement;
    if (prefs.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    savePreferences(prefs);
  }, [prefs]);

  // Persist laps whenever changed
  useEffect(() => {
    if (prefs.autoSaveLaps) {
      saveLaps(laps);
    }
  }, [laps, prefs.autoSaveLaps]);

  // Persist saved sessions whenever changed
  useEffect(() => {
    saveSessions(sessions);
  }, [sessions]);

  // Track fullscreen changes
  useEffect(() => {
    const handleFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Save accurately when tab hides or page unloads (and catch up when returning)
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        persistProgressSnapshot();
      } else if (isRunningRef.current) {
        const elapsed = getCurrentElapsedMs();
        dialRef.current?.updateElapsed(elapsed);
        setDisplayElapsedMs(elapsed);
      }
    };

    const handleBeforeUnload = () => {
      persistProgressSnapshot();
      if (prefsRef.current.autoSaveLaps) {
        saveLaps(lapsRef.current);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [getCurrentElapsedMs, persistProgressSnapshot]);

  // High-frequency requestAnimationFrame display refresh loop (prevents duplicate loops)
  useEffect(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }

    if (!isRunning) {
      dialRef.current?.updateElapsed(accumulatedMsRef.current);
      return;
    }

    const tick = (now: number) => {
      const elapsed = accumulatedMsRef.current + Math.max(0, now - startPerfRef.current);
      dialRef.current?.updateElapsed(elapsed);

      // Optional subtle tick sound every second
      if (prefsRef.current.tickSound && prefsRef.current.soundEnabled) {
        const currentSec = Math.floor(elapsed / 1000);
        if (currentSec > lastTickSecondRef.current) {
          lastTickSecondRef.current = currentSec;
          soundEngine.play(
            'tick',
            true,
            prefsRef.current.soundStyle,
            prefsRef.current.soundVolume
          );
        }
      }

      // Sync sidebar total elapsed smoothly (~15fps)
      if (now - lastUiSyncRef.current > 65) {
        lastUiSyncRef.current = now;
        setDisplayElapsedMs(elapsed);
      }

      // Autosave running progress every 1.2s without blocking rendering
      if (now - lastAutoSaveRef.current > 1200) {
        lastAutoSaveRef.current = now;
        persistProgressSnapshot(true, elapsed);
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [isRunning, persistProgressSnapshot]);

  // Sync dial display immediately when precision or mode changes
  useEffect(() => {
    dialRef.current?.updateElapsed(getCurrentElapsedMs());
  }, [prefs.precision, prefs.dialMode, getCurrentElapsedMs]);

  const handleStartOrResume = useCallback(() => {
    if (isRunningRef.current) return;
    soundEngine.unlock();
    soundEngine.play(
      'start',
      prefsRef.current.soundEnabled,
      prefsRef.current.soundStyle,
      prefsRef.current.soundVolume
    );

    const perfNow = performance.now();
    const wallNow = Date.now();
    startPerfRef.current = perfNow;
    startedAtWallRef.current = wallNow;
    if (!sessionStartedAtRef.current) {
      sessionStartedAtRef.current = new Date().toISOString();
    }
    lastTickSecondRef.current = Math.floor(accumulatedMsRef.current / 1000);
    isRunningRef.current = true;
    setIsRunning(true);
    persistProgressSnapshot(true, accumulatedMsRef.current);
  }, [persistProgressSnapshot]);

  const handlePause = useCallback(() => {
    if (!isRunningRef.current) return;
    const elapsed = accumulatedMsRef.current + Math.max(0, performance.now() - startPerfRef.current);
    accumulatedMsRef.current = elapsed;
    startedAtWallRef.current = null;
    isRunningRef.current = false;
    setIsRunning(false);
    setDisplayElapsedMs(elapsed);
    dialRef.current?.updateElapsed(elapsed);
    persistProgressSnapshot(false, elapsed);

    soundEngine.play(
      'pause',
      prefsRef.current.soundEnabled,
      prefsRef.current.soundStyle,
      prefsRef.current.soundVolume
    );
  }, [persistProgressSnapshot]);

  const handleToggleRun = useCallback(() => {
    if (isRunningRef.current) {
      handlePause();
    } else {
      handleStartOrResume();
    }
  }, [handlePause, handleStartOrResume]);

  // Rock-solid atomic lap recording (continues running, prevents duplicate zero-delta entries)
  const handleLap = useCallback(() => {
    const total = getCurrentElapsedMs();
    if (total <= 0) return;

    const existing = lapsRef.current;
    const lastTotal = existing.length > 0 ? existing[0].totalElapsedMs : 0;

    // Prevent accidental duplicate record at exact same paused timestamp
    if (existing.length > 0 && Math.abs(total - lastTotal) < 1) {
      showToast('Timer is paused at the last lap mark');
      return;
    }

    const lapDurationMs = Math.max(0, total - lastTotal);
    const prevLapDuration = existing.length > 0 ? existing[0].lapDurationMs : null;
    const diffFromPrevMs =
      prevLapDuration !== null ? lapDurationMs - prevLapDuration : null;
    const nextLapNumber =
      existing.length > 0
        ? Math.max(...existing.map((l) => l.lapNumber)) + 1
        : 1;

    const record: LapRecord = {
      id: `lap-${Date.now()}-${nextLapNumber}-${Math.random().toString(36).slice(2, 6)}`,
      lapNumber: nextLapNumber,
      lapDurationMs,
      totalElapsedMs: total,
      diffFromPrevMs,
      recordedAt: new Date().toLocaleTimeString(),
    };

    soundEngine.unlock();
    soundEngine.play(
      'lap',
      prefsRef.current.soundEnabled,
      prefsRef.current.soundStyle,
      prefsRef.current.soundVolume
    );

    const updated = [record, ...existing];
    lapsRef.current = updated;
    setLaps(updated);
    setDisplayElapsedMs(total);
    if (prefsRef.current.autoSaveLaps) {
      saveLaps(updated);
    }
    persistProgressSnapshot(isRunningRef.current, total);
  }, [getCurrentElapsedMs, persistProgressSnapshot, showToast]);

  const executeReset = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    accumulatedMsRef.current = 0;
    startPerfRef.current = 0;
    startedAtWallRef.current = null;
    sessionStartedAtRef.current = null;
    lastTickSecondRef.current = 0;
    isRunningRef.current = false;
    setIsRunning(false);
    setDisplayElapsedMs(0);
    lapsRef.current = [];
    setLaps([]);
    setConfirmingClear(false);
    setResetModalOpen(false);
    dialRef.current?.updateElapsed(0);
    saveLaps([]);
    saveActiveProgress({
      accumulatedMs: 0,
      isRunning: false,
      startedAtWallMs: null,
      sessionStartedAt: null,
      sessionLabel: '',
      updatedAt: new Date().toISOString(),
    });

    soundEngine.unlock();
    soundEngine.play(
      'reset',
      prefsRef.current.soundEnabled,
      prefsRef.current.soundStyle,
      prefsRef.current.soundVolume
    );
  }, []);

  const createSessionSnapshot = useCallback(
    (customName?: string): StopwatchSession => {
      const totalElapsedMs = getCurrentElapsedMs();
      const currentLaps = [...lapsRef.current];
      const statsSnap = computeLapStats(currentLaps);
      const count = sessions.length + 1;
      return {
        id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: customName && customName.trim().length > 0 ? customName.trim() : `Session ${count}`,
        savedAt: new Date().toISOString(),
        totalElapsedMs,
        lapCount: currentLaps.length,
        fastestLapMs: statsSnap.fastestLap?.lapDurationMs ?? null,
        slowestLapMs: statsSnap.slowestLap?.lapDurationMs ?? null,
        averageLapMs: statsSnap.averageLapMs,
        laps: currentLaps,
      };
    },
    [getCurrentElapsedMs, sessions.length]
  );

  const handleRequestReset = useCallback(() => {
    const elapsed = getCurrentElapsedMs();
    if (elapsed <= 0 && lapsRef.current.length === 0 && !isRunningRef.current) return;
    // Always ask for confirmation when resetting laps or meaningful elapsed time
    setResetModalOpen(true);
  }, [getCurrentElapsedMs]);

  const handleSaveAndReset = useCallback(() => {
    const snapshot = createSessionSnapshot();
    setSessions((prev) => [snapshot, ...prev]);
    executeReset();
    showToast(`Saved “${snapshot.name}” & reset stopwatch`);
  }, [createSessionSnapshot, executeReset, showToast]);

  const handleSaveCurrentSession = useCallback(
    (name: string) => {
      const elapsed = getCurrentElapsedMs();
      if (elapsed <= 0 && lapsRef.current.length === 0) return;
      const snapshot = createSessionSnapshot(name);
      setSessions((prev) => [snapshot, ...prev]);
      showToast(`Saved “${snapshot.name}” to Session History`);
    },
    [createSessionSnapshot, getCurrentElapsedMs, showToast]
  );

  const handleLoadSession = useCallback(
    (session: StopwatchSession) => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      isRunningRef.current = false;
      setIsRunning(false);
      accumulatedMsRef.current = session.totalElapsedMs;
      startedAtWallRef.current = null;
      sessionStartedAtRef.current = session.savedAt;
      lastTickSecondRef.current = Math.floor(session.totalElapsedMs / 1000);
      const sorted = [...session.laps].sort((a, b) => b.lapNumber - a.lapNumber);
      lapsRef.current = sorted;
      setLaps(sorted);
      setDisplayElapsedMs(session.totalElapsedMs);
      dialRef.current?.updateElapsed(session.totalElapsedMs);
      saveLaps(sorted);
      persistProgressSnapshot(false, session.totalElapsedMs);
      setActiveDialog('none');
      showToast(`Loaded “${session.name}”`);
    },
    [persistProgressSnapshot, showToast]
  );

  const handleRenameSession = useCallback((id: string, name: string) => {
    setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, name } : s)));
  }, []);

  const handleDeleteSession = useCallback(
    (id: string) => {
      setSessions((prev) => prev.filter((s) => s.id !== id));
      showToast('Saved session deleted');
    },
    [showToast]
  );

  const handleClearAllSessions = useCallback(() => {
    setSessions([]);
    saveSessions([]);
    showToast('All saved sessions cleared');
  }, [showToast]);

  const handleExportCsvData = useCallback(
    (targetLaps: LapRecord[], filenamePrefix: string) => {
      if (targetLaps.length === 0) return;
      const statsSnap = computeLapStats(targetLaps);
      const csv = buildCsvContent(targetLaps, prefs.precision, statsSnap);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
      link.href = url;
      link.download = `${filenamePrefix}-${stamp}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showToast('Lap history exported as CSV');
    },
    [prefs.precision, showToast]
  );

  const handleExportBackup = useCallback(() => {
    const activeProgress: ActiveProgress = {
      accumulatedMs: getCurrentElapsedMs(),
      isRunning: false, // Export safely paused so restoring doesn't jump unpredictably
      startedAtWallMs: null,
      sessionStartedAt: sessionStartedAtRef.current,
      sessionLabel: init.sessionLabel,
      updatedAt: new Date().toISOString(),
    };
    const payload = buildBackupPayload(prefs, activeProgress, lapsRef.current, sessions);
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    link.href = url;
    link.download = `tivoriq-backup-${stamp}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Full TIVORIQ backup exported');
  }, [getCurrentElapsedMs, init.sessionLabel, prefs, sessions, showToast]);

  const handleImportBackupFile = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        const text = typeof reader.result === 'string' ? reader.result : '';
        const parsed = parseBackupPayload(text);
        if (!parsed.ok) {
          showToast(parsed.error);
          return;
        }
        const { preferences, activeProgress, laps: importedLaps, sessions: importedSessions } =
          parsed.data;

        if (rafRef.current) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = 0;
        }
        isRunningRef.current = false;
        setIsRunning(false);
        setPrefs(preferences);
        savePreferences(preferences);

        const sortedLaps = [...importedLaps].sort((a, b) => b.lapNumber - a.lapNumber);
        lapsRef.current = sortedLaps;
        setLaps(sortedLaps);
        saveLaps(sortedLaps);

        accumulatedMsRef.current = activeProgress.accumulatedMs;
        startedAtWallRef.current = null;
        sessionStartedAtRef.current = activeProgress.sessionStartedAt;
        setDisplayElapsedMs(activeProgress.accumulatedMs);
        dialRef.current?.updateElapsed(activeProgress.accumulatedMs);
        saveActiveProgress({
          ...activeProgress,
          isRunning: false,
          startedAtWallMs: null,
        });

        setSessions(importedSessions);
        saveSessions(importedSessions);

        showToast(
          `Backup imported: ${sortedLaps.length} laps, ${importedSessions.length} sessions`
        );
      };
      reader.onerror = () => {
        showToast('Failed to read the selected backup file');
      };
      reader.readAsText(file);
    },
    [showToast]
  );

  const handleUpdatePrefs = useCallback((partial: Partial<TivoriqPreferences>) => {
    setPrefs((prev) => ({ ...prev, ...partial }));
  }, []);

  const handleSelectMode = useCallback((mode: DialMode) => {
    soundEngine.play(
      'ui',
      prefsRef.current.soundEnabled,
      prefsRef.current.soundStyle,
      prefsRef.current.soundVolume
    );
    setPrefs((prev) => ({ ...prev, dialMode: mode }));
  }, []);

  const handleToggleTheme = useCallback(() => {
    soundEngine.play(
      'ui',
      prefsRef.current.soundEnabled,
      prefsRef.current.soundStyle,
      prefsRef.current.soundVolume
    );
    setPrefs((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const handleToggleSound = useCallback(() => {
    setPrefs((prev) => {
      const next = !prev.soundEnabled;
      if (next) {
        soundEngine.unlock();
        soundEngine.play('ui', true, prev.soundStyle, prev.soundVolume);
      }
      return { ...prev, soundEnabled: next };
    });
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      showToast('Fullscreen is unavailable in this browser view');
    }
  }, [showToast]);

  const stats = useMemo(() => computeLapStats(laps), [laps]);

  const handleCopyAll = useCallback(async () => {
    if (laps.length === 0) return;
    const text = buildCopyText(laps, prefs.precision, stats);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopied(true);
      showToast('Lap records copied to clipboard');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Could not access clipboard');
    }
  }, [laps, prefs.precision, stats, showToast]);

  const handleConfirmClearLaps = useCallback(() => {
    lapsRef.current = [];
    setLaps([]);
    saveLaps([]);
    setConfirmingClear(false);
    soundEngine.play(
      'reset',
      prefsRef.current.soundEnabled,
      prefsRef.current.soundStyle,
      prefsRef.current.soundVolume
    );
    showToast('Lap history cleared');
  }, [showToast]);

  const handleFocusLapHistory = useCallback(() => {
    const el = document.getElementById('lap-history-panel');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }

      if (e.key === 'Escape') {
        if (resetModalOpen) {
          setResetModalOpen(false);
          return;
        }
        if (activeDialog !== 'none') {
          setActiveDialog('none');
          return;
        }
      }
      if (activeDialog !== 'none' || resetModalOpen) return;

      if (e.code === 'Space') {
        if (tag === 'button') return;
        e.preventDefault();
        handleToggleRun();
        return;
      }

      const key = e.key.toLowerCase();
      if (key === 'l') {
        e.preventDefault();
        handleLap();
      } else if (key === 'r') {
        e.preventDefault();
        handleRequestReset();
      } else if (key === 'm') {
        e.preventDefault();
        handleSelectMode(prefsRef.current.dialMode === 'digital' ? 'analog' : 'digital');
      } else if (key === 's') {
        e.preventDefault();
        handleToggleSound();
      } else if (key === 't') {
        e.preventDefault();
        handleToggleTheme();
      } else if (key === 'f') {
        e.preventDefault();
        void handleToggleFullscreen();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeDialog,
    resetModalOpen,
    handleToggleRun,
    handleLap,
    handleRequestReset,
    handleSelectMode,
    handleToggleSound,
    handleToggleTheme,
    handleToggleFullscreen,
  ]);

  const hasElapsed = displayElapsedMs > 0 || accumulatedMsRef.current > 0 || laps.length > 0;
  const isDark = prefs.theme === 'dark';

  return (
    <div className="relative min-h-screen w-full flex flex-col overflow-x-hidden">
      {/* Futuristic Space Horizon Backdrop & Subtle Particles */}
      <AmbientBackdrop theme={prefs.theme} particlesEnabled={prefs.particlesEnabled} />

      {/* Top Header */}
      <Header
        theme={prefs.theme}
        clockFormat={prefs.clockFormat}
        soundEnabled={prefs.soundEnabled}
        isFullscreen={isFullscreen}
        activeDialog={activeDialog}
        sessionCount={sessions.length}
        onToggleTheme={handleToggleTheme}
        onToggleSound={handleToggleSound}
        onToggleFullscreen={() => void handleToggleFullscreen()}
        onOpenSettings={() => setActiveDialog('settings')}
        onOpenSessions={() => setActiveDialog('sessions')}
        onOpenAnalytics={() => setActiveDialog('analytics')}
        onSelectStopwatch={() => setActiveDialog('none')}
      />

      {/* Main Content Stage */}
      <main className="relative z-10 flex-1 w-full px-3 sm:px-5 lg:px-7 pt-2 pb-8 flex flex-col justify-center">
        <div className="mx-auto w-full max-w-[1440px]">
          {/* Mobile Compact Mode & Navigation Switcher (< lg) */}
          <div className="flex lg:hidden items-center justify-center mb-3">
            <div className="tivoriq-panel inline-flex items-center gap-1 p-1 rounded-full overflow-x-auto max-w-full">
              <button
                type="button"
                onClick={() => handleSelectMode('digital')}
                className={`px-3.5 py-2 rounded-full text-xs font-display font-semibold tracking-wider transition-all cursor-pointer whitespace-nowrap min-h-[40px] ${
                  prefs.dialMode === 'digital'
                    ? 'bg-sky-500 text-white shadow-[0_0_16px_rgba(14,165,233,0.55)]'
                    : isDark
                      ? 'text-slate-300'
                      : 'text-slate-700'
                }`}
              >
                Digital
              </button>
              <button
                type="button"
                onClick={() => handleSelectMode('analog')}
                className={`px-3.5 py-2 rounded-full text-xs font-display font-semibold tracking-wider transition-all cursor-pointer whitespace-nowrap min-h-[40px] ${
                  prefs.dialMode === 'analog'
                    ? 'bg-sky-500 text-white shadow-[0_0_16px_rgba(14,165,233,0.55)]'
                    : isDark
                      ? 'text-slate-300'
                      : 'text-slate-700'
                }`}
              >
                Analog
              </button>
              <button
                type="button"
                onClick={() => setActiveDialog('sessions')}
                className={`inline-flex items-center gap-1 px-3 py-2 rounded-full text-xs font-display font-semibold tracking-wider transition-all cursor-pointer whitespace-nowrap min-h-[40px] ${
                  isDark ? 'text-sky-200/90' : 'text-slate-700'
                }`}
              >
                <History className="h-3.5 w-3.5" />
                <span>Saved</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveDialog('analytics')}
                className={`inline-flex items-center gap-1 px-3 py-2 rounded-full text-xs font-display font-semibold tracking-wider transition-all cursor-pointer whitespace-nowrap min-h-[40px] ${
                  isDark ? 'text-sky-200/90' : 'text-slate-700'
                }`}
              >
                <BarChart3 className="h-3.5 w-3.5" />
                <span>Charts</span>
              </button>
            </div>
          </div>

          {/* 3-Column Desktop Dashboard Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)_330px] xl:grid-cols-[280px_minmax(0,1fr)_360px] gap-5 xl:gap-6 items-center lg:items-start">
            {/* LEFT SIDEBAR (Desktop) */}
            <div className="hidden lg:block lg:pt-8">
              <LeftSidebar
                mode={prefs.dialMode}
                theme={prefs.theme}
                precision={prefs.precision}
                totalElapsedMs={displayElapsedMs}
                laps={laps}
                stats={stats}
                sessionCount={sessions.length}
                onSelectMode={handleSelectMode}
                onFocusLapHistory={handleFocusLapHistory}
                onOpenAnalytics={() => setActiveDialog('analytics')}
                onOpenSessions={() => setActiveDialog('sessions')}
              />
            </div>

            {/* CENTER MAIN STOPWATCH HERO */}
            <section
              aria-label="Stopwatch"
              className="flex flex-col items-center justify-center gap-3 sm:gap-4 w-full"
            >
              <StopwatchDial
                ref={dialRef}
                mode={prefs.dialMode}
                theme={prefs.theme}
                precision={prefs.precision}
                isRunning={isRunning}
                onTopPusherClick={handleToggleRun}
                onSidePusherClick={handleLap}
                onResetPusherClick={handleRequestReset}
              />

              <ControlBar
                theme={prefs.theme}
                isRunning={isRunning}
                hasElapsed={hasElapsed}
                showKeyboardHints={prefs.showKeyboardHints}
                onStartOrResume={handleStartOrResume}
                onPause={handlePause}
                onLap={handleLap}
                onReset={handleRequestReset}
              />
            </section>

            {/* MOBILE COMPACT STATISTICS CARDS (< lg) */}
            <section
              aria-label="Statistics"
              className="lg:hidden tivoriq-panel rounded-2xl p-4 w-full"
            >
              <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-slate-200 dark:border-sky-400/15">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4.5 w-4.5 text-sky-500 dark:text-sky-400" />
                  <h2 className="font-display text-sm font-semibold tracking-wide text-sky-600 dark:text-sky-300">
                    Statistics
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveDialog('analytics')}
                  className="text-xs font-medium text-sky-600 dark:text-sky-300 hover:underline cursor-pointer"
                >
                  Full Charts
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Clock className="h-4 w-4 text-sky-500 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[0.68rem] text-slate-500 dark:text-slate-400">Total Time</div>
                    <div className="font-mono-num text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {formatTime(displayElapsedMs, prefs.precision)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 min-w-0">
                  <Flag className="h-4 w-4 text-violet-500 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[0.68rem] text-slate-500 dark:text-slate-400">Total Laps</div>
                    <div className="font-mono-num text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                      {stats.totalLaps}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 min-w-0">
                  <Trophy className="h-4 w-4 text-emerald-500 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[0.68rem] text-slate-500 dark:text-slate-400">Fastest</div>
                    <div className="font-mono-num text-xs sm:text-sm font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                      {stats.fastestLap
                        ? formatTime(stats.fastestLap.lapDurationMs, prefs.precision)
                        : formatTime(0, prefs.precision)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 min-w-0">
                  <Hourglass className="h-4 w-4 text-amber-500 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[0.68rem] text-slate-500 dark:text-slate-400">Slowest</div>
                    <div className="font-mono-num text-xs sm:text-sm font-semibold text-amber-600 dark:text-amber-400 truncate">
                      {stats.slowestLap
                        ? formatTime(stats.slowestLap.lapDurationMs, prefs.precision)
                        : formatTime(0, prefs.precision)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 min-w-0 col-span-2 sm:col-span-1">
                  <Sigma className="h-4 w-4 text-slate-500 dark:text-slate-300 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[0.68rem] text-slate-500 dark:text-slate-400">Average</div>
                    <div className="font-mono-num text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {stats.averageLapMs !== null
                        ? formatTime(stats.averageLapMs, prefs.precision)
                        : formatTime(0, prefs.precision)}
                    </div>
                  </div>
                </div>
              </div>

              <LapMiniChart laps={laps} stats={stats} theme={prefs.theme} />
            </section>

            {/* RIGHT SIDEBAR: LAP HISTORY */}
            <div className="w-full lg:pt-8">
              <LapHistoryPanel
                laps={laps}
                stats={stats}
                precision={prefs.precision}
                theme={prefs.theme}
                copied={copied}
                confirmingClear={confirmingClear}
                onRequestClear={() => setConfirmingClear(true)}
                onCancelClear={() => setConfirmingClear(false)}
                onConfirmClear={handleConfirmClearLaps}
                onExportCsv={() => handleExportCsvData(laps, 'tivoriq-laps')}
                onCopyAll={() => void handleCopyAll()}
              />
            </div>
          </div>
        </div>
      </main>

      {/* Modals */}
      <SettingsModal
        open={activeDialog === 'settings'}
        prefs={prefs}
        onUpdate={handleUpdatePrefs}
        onResetPreferences={() => {
          setPrefs(DEFAULT_PREFERENCES);
          showToast('Settings restored to defaults');
        }}
        onTestSound={() => {
          soundEngine.unlock();
          soundEngine.play('start', true, prefs.soundStyle, prefs.soundVolume);
        }}
        onClose={() => setActiveDialog('none')}
      />

      <SessionsModal
        open={activeDialog === 'sessions'}
        theme={prefs.theme}
        precision={prefs.precision}
        sessions={sessions}
        canSaveCurrent={hasElapsed}
        onSaveCurrent={handleSaveCurrentSession}
        onLoadSession={handleLoadSession}
        onRenameSession={handleRenameSession}
        onDeleteSession={handleDeleteSession}
        onClearAllSessions={handleClearAllSessions}
        onExportSessionCsv={(session) =>
          handleExportCsvData(
            session.laps,
            `tivoriq-${session.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
          )
        }
        onExportBackup={handleExportBackup}
        onImportBackupFile={handleImportBackupFile}
        onClose={() => setActiveDialog('none')}
      />

      <AnalyticsModal
        open={activeDialog === 'analytics'}
        theme={prefs.theme}
        precision={prefs.precision}
        totalElapsedMs={displayElapsedMs}
        laps={laps}
        stats={stats}
        sessions={sessions}
        onClose={() => setActiveDialog('none')}
      />

      <ResetConfirmModal
        open={resetModalOpen}
        elapsedMs={getCurrentElapsedMs()}
        lapCount={laps.length}
        precision={prefs.precision}
        onSaveAndReset={handleSaveAndReset}
        onResetWithoutSaving={() => {
          executeReset();
          showToast('Stopwatch reset');
        }}
        onCancel={() => setResetModalOpen(false)}
      />

      {/* Non-intrusive Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 tivoriq-panel rounded-full px-5 py-2.5 text-xs sm:text-sm font-medium text-slate-900 dark:text-sky-100 shadow-lg whitespace-nowrap animate-modal-in max-w-[92vw] truncate"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
