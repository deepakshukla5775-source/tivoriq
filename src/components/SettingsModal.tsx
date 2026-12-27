import { Keyboard, RotateCcw, Settings, Volume2, X } from 'lucide-react';
import type { SoundStyle, TivoriqPreferences } from '../types/stopwatch';

interface SettingsModalProps {
  open: boolean;
  prefs: TivoriqPreferences;
  onUpdate: (partial: Partial<TivoriqPreferences>) => void;
  onResetPreferences: () => void;
  onTestSound: () => void;
  onClose: () => void;
}

const SOUND_STYLES: { id: SoundStyle; label: string }[] = [
  { id: 'mechanical', label: 'Mechanical' },
  { id: 'beep', label: 'Digital Beep' },
  { id: 'chime', label: 'Soft Chime' },
];

const SHORTCUTS = [
  { key: 'Space', action: 'Start / Pause / Resume' },
  { key: 'L', action: 'Record Lap' },
  { key: 'R', action: 'Reset Stopwatch' },
  { key: 'M', action: 'Switch Digital / Analog' },
  { key: 'S', action: 'Toggle Sound ON / OFF' },
  { key: 'T', action: 'Toggle Dark / Light Theme' },
  { key: 'F', action: 'Toggle Fullscreen' },
  { key: 'Esc', action: 'Close Settings' },
];

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <div className="text-sm font-medium text-slate-900 dark:text-slate-100">{label}</div>
        <div className="text-xs text-slate-500 dark:text-slate-400">{description}</div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
          checked ? 'bg-sky-500' : 'bg-slate-300 dark:bg-slate-700'
        }`}
      >
        <span
          className={`inline-block h-4.5 w-4.5 rounded-full bg-white shadow transition-transform duration-200 ${
            checked ? 'translate-x-[22px]' : 'translate-x-[3px]'
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsModal({
  open,
  prefs,
  onUpdate,
  onResetPreferences,
  onTestSound,
  onClose,
}: SettingsModalProps) {
  if (!open) return null;

  const isDark = prefs.theme === 'dark';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tivoriq-settings-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-in tivoriq-panel w-full max-w-[640px] max-h-[88vh] flex flex-col rounded-3xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-sky-400/15">
          <div className="flex items-center gap-2.5">
            <Settings className="h-5 w-5 text-sky-500 dark:text-sky-400" />
            <h2
              id="tivoriq-settings-title"
              className="font-display text-lg sm:text-xl font-semibold tracking-wide text-slate-900 dark:text-white"
            >
              TIVORIQ Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-sky-500/15 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="tivoriq-scroll flex-1 overflow-y-auto px-5 sm:px-6 py-4 space-y-6">
          {/* Display Preferences */}
          <section>
            <h3 className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-sky-600 dark:text-sky-400 mb-3">
              Display & Interface
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-2">
              {/* Theme */}
              <div className="space-y-1.5">
                <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">Theme</span>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-200/75 dark:bg-slate-900/70">
                  {(['dark', 'light'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => onUpdate({ theme: t })}
                      className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer capitalize ${
                        prefs.theme === t
                          ? isDark
                            ? 'bg-sky-500 text-white shadow-[0_0_14px_rgba(14,165,233,0.45)]'
                            : 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Default Dial Mode */}
              <div className="space-y-1.5">
                <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">Dial Mode</span>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-200/75 dark:bg-slate-900/70">
                  {(['digital', 'analog'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => onUpdate({ dialMode: m })}
                      className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer capitalize ${
                        prefs.dialMode === m
                          ? isDark
                            ? 'bg-sky-500 text-white shadow-[0_0_14px_rgba(14,165,233,0.45)]'
                            : 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Precision */}
              <div className="space-y-1.5">
                <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">Sub-Second Precision</span>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-200/75 dark:bg-slate-900/70">
                  <button
                    type="button"
                    onClick={() => onUpdate({ precision: 'cs' })}
                    className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer font-mono-num ${
                      prefs.precision === 'cs'
                        ? isDark
                          ? 'bg-sky-500 text-white shadow-[0_0_14px_rgba(14,165,233,0.45)]'
                          : 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    0.01s
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdate({ precision: 'ms' })}
                    className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer font-mono-num ${
                      prefs.precision === 'ms'
                        ? isDark
                          ? 'bg-sky-500 text-white shadow-[0_0_14px_rgba(14,165,233,0.45)]'
                          : 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    0.001s
                  </button>
                </div>
              </div>

              {/* Header Clock Format */}
              <div className="space-y-1.5">
                <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">Live Clock Format</span>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-200/75 dark:bg-slate-900/70">
                  <button
                    type="button"
                    onClick={() => onUpdate({ clockFormat: '12h' })}
                    className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      prefs.clockFormat === '12h'
                        ? isDark
                          ? 'bg-sky-500 text-white shadow-[0_0_14px_rgba(14,165,233,0.45)]'
                          : 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    12-Hour
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdate({ clockFormat: '24h' })}
                    className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      prefs.clockFormat === '24h'
                        ? isDark
                          ? 'bg-sky-500 text-white shadow-[0_0_14px_rgba(14,165,233,0.45)]'
                          : 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    24-Hour
                  </button>
                </div>
              </div>
            </div>

            <div className="divide-y divide-slate-200/80 dark:divide-sky-400/10">
              <ToggleRow
                label="Ambient Particles"
                description="Subtle starfield motion across the horizon backdrop"
                checked={prefs.particlesEnabled}
                onChange={(v) => onUpdate({ particlesEnabled: v })}
              />
              <ToggleRow
                label="Keyboard Shortcut Hints"
                description="Show quick key hints beneath desktop controls"
                checked={prefs.showKeyboardHints}
                onChange={(v) => onUpdate({ showKeyboardHints: v })}
              />
              <ToggleRow
                label="Auto-Save Lap History"
                description="Keep recorded laps in local browser storage across refreshes"
                checked={prefs.autoSaveLaps}
                onChange={(v) => onUpdate({ autoSaveLaps: v })}
              />
            </div>
          </section>

          {/* Audio Preferences */}
          <section className="pt-2 border-t border-slate-200 dark:border-sky-400/15">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-sky-600 dark:text-sky-400">
                Sound Effects
              </h3>
              <button
                type="button"
                onClick={onTestSound}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/40 px-2.5 py-1 text-xs font-medium text-sky-700 dark:text-sky-300 hover:bg-sky-500/15 transition-colors cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Test Sound</span>
              </button>
            </div>

            <div className="divide-y divide-slate-200/80 dark:divide-sky-400/10">
              <ToggleRow
                label="Enable Sound Feedback"
                description="Audible cues for Start, Pause, Lap, and Reset"
                checked={prefs.soundEnabled}
                onChange={(v) => onUpdate({ soundEnabled: v })}
              />
              <ToggleRow
                label="Subtle Second Tick"
                description="Play a quiet precision tick every elapsed second"
                checked={prefs.tickSound}
                onChange={(v) => onUpdate({ tickSound: v })}
              />
            </div>

            <div className="mt-3 space-y-3">
              <div className="space-y-1.5">
                <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">Sound Profile</span>
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-200/75 dark:bg-slate-900/70">
                  {SOUND_STYLES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onUpdate({ soundStyle: s.id })}
                      className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                        prefs.soundStyle === s.id
                          ? isDark
                            ? 'bg-sky-500 text-white shadow-[0_0_14px_rgba(14,165,233,0.45)]'
                            : 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="sound-volume-slider" className="text-slate-600 dark:text-slate-300 font-medium">
                    Volume
                  </label>
                  <span className="font-mono-num text-sky-600 dark:text-sky-300 font-semibold">
                    {Math.round(prefs.soundVolume * 100)}%
                  </span>
                </div>
                <input
                  id="sound-volume-slider"
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={prefs.soundVolume}
                  onChange={(e) => onUpdate({ soundVolume: parseFloat(e.target.value) })}
                  className="w-full accent-sky-500 cursor-pointer"
                />
              </div>
            </div>
          </section>

          {/* Keyboard Shortcuts */}
          <section className="pt-2 border-t border-slate-200 dark:border-sky-400/15">
            <h3 className="flex items-center gap-2 font-display text-xs font-semibold uppercase tracking-[0.16em] text-sky-600 dark:text-sky-400 mb-3">
              <Keyboard className="h-4 w-4" />
              <span>Keyboard Shortcuts</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
              {SHORTCUTS.map((sc) => (
                <div
                  key={sc.key}
                  className="flex items-center justify-between py-1.5 border-b border-slate-200/70 dark:border-sky-400/10"
                >
                  <span className="text-slate-600 dark:text-slate-300">{sc.action}</span>
                  <kbd className="rounded-md border border-slate-300 dark:border-sky-400/35 bg-slate-100 dark:bg-slate-900/70 px-2 py-0.5 font-mono-num font-semibold text-slate-800 dark:text-sky-200">
                    {sc.key}
                  </kbd>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-3.5 border-t border-slate-200 dark:border-sky-400/15">
          <button
            type="button"
            onClick={onResetPreferences}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-sky-600 hover:bg-sky-500 px-6 py-2 text-sm font-semibold text-white transition-colors cursor-pointer shadow-[0_6px_18px_rgba(2,132,199,0.35)]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
