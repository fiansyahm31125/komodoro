import { useEffect, useState } from 'react';
import { Eye, EyeOff, Moon, Palette, RotateCcw, Send, Sun, Volume2, X } from 'lucide-react';
import { COLOR_MODES, STYLES, resolveAppearance, type Appearance } from '../themes';
import type { AlarmSoundId, TelegramSettings, TimerSettings } from '../types/komodoro';
import { ALARM_PRESETS, playSessionChime } from '../utils/sound';
import { DEFAULT_TELEGRAM_SETTINGS, sendTelegramNotification } from '../utils/telegram';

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
  const [appearance, setAppearance] = useState<Appearance>(() =>
    resolveAppearance(settings.appearance),
  );
  const [telegram, setTelegram] = useState<TelegramSettings>(() => ({
    ...DEFAULT_TELEGRAM_SETTINGS,
    ...(settings.telegram ?? {}),
  }));
  const [showToken, setShowToken] = useState(false);
  const [telegramTesting, setTelegramTesting] = useState(false);
  const [telegramFeedback, setTelegramFeedback] = useState<{
    kind: 'ok' | 'error';
    text: string;
  } | null>(null);

  // Live preview appearance while browsing themes; revert on cancel
  useEffect(() => {
    document.documentElement.dataset.mode = appearance.mode;
    document.documentElement.dataset.style = appearance.style;
    return () => {
      const saved = resolveAppearance(settings.appearance);
      document.documentElement.dataset.mode = saved.mode;
      document.documentElement.dataset.style = saved.style;
    };
  }, [appearance, settings.appearance]);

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
      appearance,
      telegram: {
        ...telegram,
        botToken: telegram.botToken.trim(),
        chatId: telegram.chatId.trim(),
      },
    });
    onClose();
  }

  async function handleTestTelegram() {
    setTelegramTesting(true);
    setTelegramFeedback(null);
    try {
      await sendTelegramNotification(
        telegram,
        '🐊 Halo dari Komodoro! Notifikasi Bot Telegram berhasil terhubung — kamu akan diingatkan saat fokus & istirahat selesai.',
      );
      setTelegramFeedback({ kind: 'ok', text: 'Pesan tes terkirim ke Telegram!' });
    } catch (error) {
      setTelegramFeedback({ kind: 'error', text: String(error) });
    } finally {
      setTelegramTesting(false);
    }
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

        {/* Appearance & Theme Picker (like PostDove) */}
        <div className="flex flex-col gap-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-low p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface-variant">
              <Palette className="w-3.5 h-3.5" aria-hidden="true" />
              <span>TAMPILAN &amp; TEMA</span>
            </span>

            <div className="inline-flex items-center rounded-full border border-light-outline-variant bg-light-surface-container p-0.5">
              {COLOR_MODES.map((m) => {
                const active = appearance.mode === m.value;
                return (
                  <button
                    key={m.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setAppearance((prev) => ({ ...prev, mode: m.value }))}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-body text-[11px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-light-primary text-light-on-primary'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {m.value === 'light' ? (
                      <Sun className="w-3 h-3" aria-hidden="true" />
                    ) : (
                      <Moon className="w-3 h-3" aria-hidden="true" />
                    )}
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {STYLES.map((item) => {
              const selected = appearance.style === item.value;
              const previewMode = selected ? appearance.mode : item.defaultMode;
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    setAppearance({
                      style: item.value,
                      mode: item.defaultMode,
                    })
                  }
                  className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'border-light-primary bg-mint/55 text-on-mint ring-1 ring-light-primary'
                      : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-butter/50'
                  }`}
                >
                  <span className="font-title text-[12px] font-semibold truncate">
                    {item.label}
                  </span>
                  <span
                    data-style={item.value}
                    data-mode={previewMode}
                    aria-hidden="true"
                    className="inline-flex items-center gap-1 rounded-md border border-light-outline-variant bg-cream px-1.5 py-1 shrink-0"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-light-primary" />
                    <span className="w-2.5 h-2.5 rounded-full bg-mint" />
                    <span className="w-2.5 h-2.5 rounded-full bg-butter" />
                  </span>
                </button>
              );
            })}
          </div>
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

        {/* Telegram Bot Reminder Settings */}
        <div className="flex flex-col gap-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-low p-3">
          <label className="flex items-center justify-between gap-gutter-sm cursor-pointer">
            <div className="flex flex-col">
              <span className="inline-flex items-center gap-1.5 font-title text-body-md font-semibold text-light-on-surface">
                <Send className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
                <span>Pengingat Bot Telegram</span>
              </span>
              <span className="font-body text-[11px] text-light-on-surface-variant">
                Kirim pengingat ke HP saat istirahat habis atau fokus selesai
              </span>
            </div>
            <input
              type="checkbox"
              checked={telegram.enabled}
              onChange={(e) =>
                setTelegram((prev) => ({ ...prev, enabled: e.target.checked }))
              }
              className="h-4 w-4 accent-light-primary cursor-pointer shrink-0"
            />
          </label>

          {telegram.enabled && (
            <div className="flex flex-col gap-2 pt-1 border-t border-light-outline-variant/70">
              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] text-light-on-surface-variant">
                  BOT TOKEN (@BotFather)
                </span>
                <div className="relative flex items-center">
                  <input
                    type={showToken ? 'text' : 'password'}
                    value={telegram.botToken}
                    onChange={(e) =>
                      setTelegram((prev) => ({ ...prev, botToken: e.target.value }))
                    }
                    placeholder="123456789:ABCdefGHIjklMNO..."
                    className="w-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant pl-3 pr-9 py-1.5 font-label text-label-sm focus:outline-none focus:ring-2 focus:ring-cobalt"
                  />
                  <button
                    type="button"
                    onClick={() => setShowToken((prev) => !prev)}
                    aria-label={showToken ? 'Sembunyikan token' : 'Tampilkan token'}
                    className="absolute right-2 text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                  >
                    {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-[11px] text-light-on-surface-variant">
                  CHAT ID (cek lewat @userinfobot)
                </span>
                <input
                  type="text"
                  value={telegram.chatId}
                  onChange={(e) =>
                    setTelegram((prev) => ({ ...prev, chatId: e.target.value }))
                  }
                  placeholder="Contoh: 987654321"
                  className="w-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant px-3 py-1.5 font-label text-label-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-cobalt"
                />
              </label>

              <div className="flex flex-col gap-1.5 pt-0.5">
                <label className="flex items-center gap-2 font-body text-[12px] text-light-on-surface cursor-pointer">
                  <input
                    type="checkbox"
                    checked={telegram.notifyBreakDone}
                    onChange={(e) =>
                      setTelegram((prev) => ({ ...prev, notifyBreakDone: e.target.checked }))
                    }
                    className="h-3.5 w-3.5 accent-light-primary cursor-pointer"
                  />
                  <span>Ingatkan saat Istirahat habis (taruh HP)</span>
                </label>
                <label className="flex items-center gap-2 font-body text-[12px] text-light-on-surface cursor-pointer">
                  <input
                    type="checkbox"
                    checked={telegram.notifyFocusDone}
                    onChange={(e) =>
                      setTelegram((prev) => ({ ...prev, notifyFocusDone: e.target.checked }))
                    }
                    className="h-3.5 w-3.5 accent-light-primary cursor-pointer"
                  />
                  <span>Ingatkan saat sesi Fokus selesai</span>
                </label>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  disabled={telegramTesting || !telegram.botToken.trim() || !telegram.chatId.trim()}
                  onClick={() => void handleTestTelegram()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-butter text-on-butter font-body text-label-sm font-semibold hover:bg-tangerine hover:text-on-tangerine transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{telegramTesting ? 'Mengirim…' : 'Tes Kirim'}</span>
                </button>
                {telegramFeedback && (
                  <span
                    className={`font-body text-[11px] truncate ${
                      telegramFeedback.kind === 'ok'
                        ? 'text-light-primary font-semibold'
                        : 'text-light-error'
                    }`}
                  >
                    {telegramFeedback.text}
                  </span>
                )}
              </div>
            </div>
          )}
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
