import { useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  History,
  Pencil,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { PrecisionMode, StopwatchSession, ThemeMode } from '../types/stopwatch';
import { formatDiff, formatTime } from '../utils/time';

interface SessionsModalProps {
  open: boolean;
  theme: ThemeMode;
  precision: PrecisionMode;
  sessions: StopwatchSession[];
  canSaveCurrent: boolean;
  onSaveCurrent: (name: string) => void;
  onLoadSession: (session: StopwatchSession) => void;
  onRenameSession: (id: string, name: string) => void;
  onDeleteSession: (id: string) => void;
  onClearAllSessions: () => void;
  onExportSessionCsv: (session: StopwatchSession) => void;
  onExportBackup: () => void;
  onImportBackupFile: (file: File) => void;
  onClose: () => void;
}

export function SessionsModal({
  open,
  theme,
  precision,
  sessions,
  canSaveCurrent,
  onSaveCurrent,
  onLoadSession,
  onRenameSession,
  onDeleteSession,
  onClearAllSessions,
  onExportSessionCsv,
  onExportBackup,
  onImportBackupFile,
  onClose,
}: SessionsModalProps) {
  const [newName, setNewName] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const isDark = theme === 'dark';

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSaveCurrent) return;
    onSaveCurrent(newName.trim());
    setNewName('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tivoriq-sessions-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-in tivoriq-panel w-full max-w-[760px] max-h-[90vh] flex flex-col rounded-3xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-sky-400/15">
          <div className="flex items-center gap-2.5">
            <History className="h-5 w-5 text-sky-500 dark:text-sky-400" />
            <h2
              id="tivoriq-sessions-title"
              className="font-display text-lg sm:text-xl font-semibold tracking-wide text-slate-900 dark:text-white"
            >
              Session History &amp; Backup
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close session history"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-sky-500/15 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="tivoriq-scroll flex-1 overflow-y-auto px-5 sm:px-6 py-4 space-y-5">
          {/* Save Current Progress Box */}
          <form
            onSubmit={handleSaveSubmit}
            className="rounded-2xl border border-slate-200 dark:border-sky-400/20 bg-slate-100/70 dark:bg-slate-900/50 p-4 flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Session name (e.g., Morning Intervals)"
              maxLength={60}
              className="flex-1 rounded-xl border border-slate-300 dark:border-sky-400/25 bg-white dark:bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
            <button
              type="submit"
              disabled={!canSaveCurrent}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                canSaveCurrent
                  ? 'bg-sky-600 hover:bg-sky-500 text-white shadow-[0_6px_18px_rgba(2,132,199,0.35)]'
                  : 'bg-slate-300 dark:bg-slate-800 text-slate-500 dark:text-slate-500 cursor-not-allowed'
              }`}
            >
              <Save className="h-4 w-4" />
              <span>Save Current Session</span>
            </button>
          </form>

          {/* Full Backup Export / Import Row */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-slate-200 dark:border-sky-400/15">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              All progress saves automatically to local browser storage. Export a JSON backup anytime.
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onExportBackup}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-sky-400/30 bg-white dark:bg-slate-900/70 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-sky-200 hover:border-sky-400 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5 text-sky-500 dark:text-sky-400" />
                <span>Export Backup</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-sky-400/30 bg-white dark:bg-slate-900/70 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-sky-200 hover:border-sky-400 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Upload className="h-3.5 w-3.5 text-sky-500 dark:text-sky-400" />
                <span>Import Backup</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    onImportBackupFile(file);
                  }
                  e.target.value = '';
                }}
              />
            </div>
          </div>

          {/* Saved Sessions List */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Saved Sessions ({sessions.length})
              </h3>

              {sessions.length > 0 && (
                !confirmClearAll ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(true)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear All Sessions</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onClearAllSessions();
                        setConfirmClearAll(false);
                      }}
                      className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer"
                    >
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearAll(false)}
                      className="rounded-lg border border-slate-300 dark:border-slate-600 px-2.5 py-1 text-xs text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )
              )}
            </div>

            {sessions.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 dark:border-sky-400/20 py-10 text-center px-4">
                <History className="h-7 w-7 mx-auto mb-2 text-sky-400/70" />
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  No saved sessions yet
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Save your current run above or choose “Save Session &amp; Reset” when resetting the stopwatch.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {sessions.map((session) => {
                  const isExpanded = expandedId === session.id;
                  const isEditing = editingId === session.id;
                  const isConfirmDelete = confirmDeleteId === session.id;
                  const sortedLaps = [...session.laps].sort((a, b) => b.lapNumber - a.lapNumber);

                  return (
                    <div
                      key={session.id}
                      className={`rounded-2xl border overflow-hidden transition-colors ${
                        isDark
                          ? 'border-sky-400/18 bg-slate-900/55'
                          : 'border-slate-200 bg-white/90'
                      }`}
                    >
                      <div className="p-3.5 sm:p-4 flex flex-col gap-2.5">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            {isEditing ? (
                              <form
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  const trimmed = editingName.trim();
                                  if (trimmed) onRenameSession(session.id, trimmed);
                                  setEditingId(null);
                                }}
                                className="flex items-center gap-1.5"
                              >
                                <input
                                  type="text"
                                  value={editingName}
                                  onChange={(e) => setEditingName(e.target.value)}
                                  maxLength={60}
                                  autoFocus
                                  className="rounded-lg border border-sky-400 bg-white dark:bg-slate-950 px-2.5 py-1 text-sm text-slate-900 dark:text-white focus:outline-none"
                                />
                                <button
                                  type="submit"
                                  className="rounded-lg bg-sky-600 px-2.5 py-1 text-xs font-semibold text-white cursor-pointer"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingId(null)}
                                  className="rounded-lg border border-slate-300 dark:border-slate-600 px-2 py-1 text-xs text-slate-600 dark:text-slate-300 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </form>
                            ) : (
                              <div className="flex items-center gap-2">
                                <span className="font-display text-sm sm:text-base font-semibold text-slate-900 dark:text-white truncate">
                                  {session.name}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingId(session.id);
                                    setEditingName(session.name);
                                  }}
                                  aria-label={`Rename ${session.name}`}
                                  className="text-slate-400 hover:text-sky-500 transition-colors cursor-pointer"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )}
                            <div className="text-[0.72rem] text-slate-500 dark:text-slate-400 mt-0.5">
                              {new Date(session.savedAt).toLocaleString()} · {session.lapCount}{' '}
                              {session.lapCount === 1 ? 'lap' : 'laps'}
                            </div>
                          </div>

                          <div className="font-mono-num text-base font-bold text-sky-600 dark:text-sky-300 whitespace-nowrap">
                            {formatTime(session.totalElapsedMs, precision)}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-sky-400/10">
                          <div className="flex flex-wrap items-center gap-3 text-[0.72rem] font-mono-num">
                            {session.fastestLapMs !== null && (
                              <span className="text-emerald-600 dark:text-emerald-400">
                                Best: {formatTime(session.fastestLapMs, precision)}
                              </span>
                            )}
                            {session.averageLapMs !== null && (
                              <span className="text-slate-600 dark:text-slate-300">
                                Avg: {formatTime(session.averageLapMs, precision)}
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            {sortedLaps.length > 0 && (
                              <button
                                type="button"
                                onClick={() => setExpandedId(isExpanded ? null : session.id)}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-sky-400/25 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-sky-400 cursor-pointer"
                              >
                                {isExpanded ? (
                                  <>
                                    <ChevronUp className="h-3.5 w-3.5" />
                                    <span>Hide Laps</span>
                                  </>
                                ) : (
                                  <>
                                    <ChevronDown className="h-3.5 w-3.5" />
                                    <span>View Laps</span>
                                  </>
                                )}
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => onLoadSession(session)}
                              className="inline-flex items-center gap-1 rounded-lg border border-sky-400/40 bg-sky-500/10 px-2.5 py-1 text-xs font-semibold text-sky-700 dark:text-sky-300 hover:bg-sky-500/20 cursor-pointer"
                            >
                              <RotateCcw className="h-3 w-3" />
                              <span>Load</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onExportSessionCsv(session)}
                              aria-label={`Export ${session.name} as CSV`}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-sky-400/25 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-sky-400 cursor-pointer"
                            >
                              <Download className="h-3 w-3" />
                              <span>CSV</span>
                            </button>

                            {!isConfirmDelete ? (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(session.id)}
                                aria-label={`Delete ${session.name}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2 py-1 text-xs text-slate-500 dark:text-slate-400 hover:border-rose-400 hover:text-rose-500 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            ) : (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteSession(session.id);
                                    setConfirmDeleteId(null);
                                  }}
                                  className="rounded-lg bg-rose-600 px-2 py-1 text-xs font-semibold text-white cursor-pointer"
                                >
                                  Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="rounded-lg border border-slate-300 dark:border-slate-600 px-2 py-1 text-xs text-slate-600 dark:text-slate-300 cursor-pointer"
                                >
                                  No
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {isExpanded && sortedLaps.length > 0 && (
                        <div className="border-t border-slate-200 dark:border-sky-400/15 bg-slate-50/80 dark:bg-slate-950/60 px-4 py-2.5 max-h-[220px] overflow-y-auto tivoriq-scroll">
                          <div className="grid grid-cols-[44px_1fr_1fr_64px] gap-2 text-[0.7rem] font-medium text-slate-500 dark:text-sky-200/70 pb-1.5 border-b border-slate-200 dark:border-sky-400/10">
                            <span>#</span>
                            <span>Lap Time</span>
                            <span>Total Time</span>
                            <span className="text-right">Diff.</span>
                          </div>
                          {sortedLaps.map((lap) => (
                            <div
                              key={lap.id}
                              className="grid grid-cols-[44px_1fr_1fr_64px] gap-2 py-1.5 text-xs font-mono-num border-b border-slate-200/50 dark:border-sky-400/5 last:border-b-0"
                            >
                              <span className="font-semibold text-slate-700 dark:text-slate-200">
                                {String(lap.lapNumber).padStart(2, '0')}
                              </span>
                              <span className="text-slate-900 dark:text-white">
                                {formatTime(lap.lapDurationMs, precision)}
                              </span>
                              <span className="text-slate-600 dark:text-sky-100/80">
                                {formatTime(lap.totalElapsedMs, precision)}
                              </span>
                              <span className="text-right text-slate-500 dark:text-slate-300">
                                {formatDiff(lap.diffFromPrevMs, precision)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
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
