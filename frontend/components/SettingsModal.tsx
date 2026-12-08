import { useState } from 'react';
import { RotateCcw, Volume2, X } from 'lucide-react';
import type { AlarmSoundId, TimerSettings } from '../types/komodoro';
import { ALARM_PRESETS, playSessionChime } from '../utils/sound';

interface SettingsModalProps {
  settings: TimerSettings;
  onSave: (next: TimerSettings) => void;
  onResetToday: () => void;
  onClose: () => void;
}

export function SettingsModal({
  settings,
  onSave,
  onResetToday,
  onClose,
}: SettingsModalProps) {
  const [focusMinutes, setFocusMinutes] = useState(settings.focusMinutes);
  const [shortBreakMinutes, setShortBreakMinutes] = useState(settings.shortBreakMinutes);
  const [longBreakMinutes, setLongBreakMinutes] = useState(settings.longBreakMinutes);
  const [dailyTargetSessions, setDailyTargetSessions] = useState(settings.dailyTargetSessions);
  const [alarmSound, setAlarmSound] = useState<AlarmSoundId>(settings.alarmSound ?? 'chime');
  const [alarmVolume, setAlarmVolume] = useState<number>(settings.alarmVolume ?? 0.8);
  const [alwaysOnTop, setAlwaysOnTop] = useState(settings.alwaysOnTop ?? true);

  function clamp(val: number, min: number, max: number): number {
    if (Number.isNaN(val)) return min;
    return Math.min(max, Math.max(min, Math.round(val)));
  }

  function handleSave() {
    onSave({
      ...settings,
      focusMinutes: clamp(focusMinutes, 1, 90),
      shortBreakMinutes: clamp(shortBreakMinutes, 1, 30),
      longBreakMinutes: clamp(longBreakMinutes, 5, 60),
      dailyTargetSessions: clamp(dailyTargetSessions, 1, 20),
      alarmSound,
      alarmVolume,
      alwaysOnTop,
    });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-on-cream/40 backdrop-blur-[2px] flex items-center justify-center p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[88dvh] overflow-y-auto rounded-xl bg-cream border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 id="settings-title" className="font-headline text-headline-md text-light-on-surface">
            Pengaturan Timer
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container text-light-on-surface hover:bg-mint hover:text-on-mint transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="font-body text-body-md text-light-on-surface-variant">
          Semua data dan pengaturan disimpan lokal secara offline di perangkat ini.
        </p>

        <div className="grid grid-cols-2 gap-gutter-sm">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              FOKUS (MENIT)
            </span>
            <input
              type="number"
              min={1}
              max={90}
              value={focusMinutes}
              onChange={(e) => setFocusMinutes(Number(e.target.value))}
              className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2 font-label text-title-md tabular-nums focus:outline-none focus:ring-2 focus:ring-cobalt"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              TARGET HARIAN (SESI)
            </span>
            <input
              type="number"
              min={1}
              max={20}
              value={dailyTargetSessions}
              onChange={(e) => setDailyTargetSessions(Number(e.target.value))}
              className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2 font-label text-title-md tabular-nums focus:outline-none focus:ring-2 focus:ring-cobalt"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              ISTIRAHAT PENDEK (MNT)
            </span>
            <input
              type="number"
              min={1}
              max={30}
              value={shortBreakMinutes}
              onChange={(e) => setShortBreakMinutes(Number(e.target.value))}
              className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2 font-label text-title-md tabular-nums focus:outline-none focus:ring-2 focus:ring-cobalt"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              ISTIRAHAT PANJANG (MNT)
            </span>
            <input
              type="number"
              min={5}
              max={60}
              value={longBreakMinutes}
              onChange={(e) => setLongBreakMinutes(Number(e.target.value))}
              className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2 font-label text-title-md tabular-nums focus:outline-none focus:ring-2 focus:ring-cobalt"
            />
          </label>
        </div>

        {/* Audio Alarm Picker */}
        <div className="flex flex-col gap-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              AUDIO ALARM SAAT SELESAI
            </span>
            <button
              type="button"
              onClick={() => playSessionChime('focus-done', alarmSound, alarmVolume)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-butter text-on-butter font-body text-[11px] font-semibold hover:bg-tangerine hover:text-on-tangerine transition-colors cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tes Suara</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-1.5">
            {ALARM_PRESETS.map((preset) => {
              const selected = alarmSound === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setAlarmSound(preset.id);
                    playSessionChime('focus-done', preset.id, alarmVolume);
                  }}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'border-light-primary bg-mint/60 text-on-mint'
                      : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-butter/60'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-title text-label-sm font-semibold truncate">{preset.label}</p>
                    <p className="font-body text-[11px] opacity-80 truncate">{preset.description}</p>
                  </div>
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                      selected ? 'bg-light-primary' : 'bg-light-outline-variant'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <label className="flex items-center justify-between gap-3 pt-1">
            <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">
              VOLUME ({Math.round(alarmVolume * 100)}%)
            </span>
            <input
              type="range"
              min={20}
              max={100}
              step={5}
              value={Math.round(alarmVolume * 100)}
              onChange={(e) => setAlarmVolume(Number(e.target.value) / 100)}
              className="w-full accent-light-primary cursor-pointer"
            />
          </label>
        </div>

        <label className="flex items-center justify-between gap-gutter-sm rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3 py-2.5 cursor-pointer">
          <div className="flex flex-col">
            <span className="font-title text-body-md font-semibold text-light-on-surface">
              Selalu Melayang di Atas
            </span>
            <span className="font-body text-label-sm text-light-on-surface-variant">
              Jendela tetap di atas aplikasi lain (Always on Top)
            </span>
          </div>
          <input
            type="checkbox"
            checked={alwaysOnTop}
            onChange={(e) => setAlwaysOnTop(e.target.checked)}
            className="h-4 w-4 accent-light-primary cursor-pointer"
          />
        </label>

        <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
          <button
            type="button"
            onClick={() => {
              onResetToday();
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-light-error-container text-light-on-error-container font-body text-label-sm hover:opacity-90 transition-opacity cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Progres Hari Ini</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center justify-center px-gutter-lg py-2 rounded-full bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-cobalt hover:text-on-cobalt transition-colors cursor-pointer"
          >
            Simpan
          </button>
        </div>
      </div>
    </div>
  );
}
