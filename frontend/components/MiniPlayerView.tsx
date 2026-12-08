import { isTauri } from '@tauri-apps/api/core';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { Maximize2, Pause, Pin, PinOff, Play, RotateCcw, SkipForward, X } from 'lucide-react';
import type { TimerMode } from '../types/komodoro';
import { formatClock } from '../utils/time';
import { KomodoLogo } from './KomodoLogo';

interface MiniPlayerViewProps {
  mode: TimerMode;
  remainingSeconds: number;
  totalSeconds: number;
  isRunning: boolean;
  activeTaskTitle: string | null;
  alwaysOnTop: boolean;
  onToggleRun: () => void;
  onReset: () => void;
  onSkip: () => void;
  onToggleAlwaysOnTop: () => void;
  onExitMini: () => void;
}

export function MiniPlayerView({
  mode,
  remainingSeconds,
  totalSeconds,
  isRunning,
  activeTaskTitle,
  alwaysOnTop,
  onToggleRun,
  onReset,
  onSkip,
  onToggleAlwaysOnTop,
  onExitMini,
}: MiniPlayerViewProps) {
  const desktop = isTauri();
  const progressPct =
    totalSeconds > 0
      ? Math.min(100, Math.max(0, Math.round(((totalSeconds - remainingSeconds) / totalSeconds) * 100)))
      : 0;

  const modeBadge =
    mode === 'focus' ? 'FOKUS' : mode === 'short' ? 'REHAT 5M' : 'REHAT 15M';

  return (
    <div
      className={
        desktop
          ? 'h-screen w-screen overflow-hidden bg-light-primary text-light-on-primary flex flex-col justify-between select-none'
          : 'min-h-screen w-full bg-cream flex items-center justify-center p-4 select-none'
      }
    >
      <div
        className={
          desktop
            ? 'h-full w-full flex flex-col justify-between'
            : 'w-[264px] h-[96px] rounded-xl overflow-hidden bg-light-primary text-light-on-primary shadow-2xl border border-light-outline-variant/40 flex flex-col justify-between'
        }
      >
        {/* Top draggable strip */}
        <div
          data-tauri-drag-region
          className="flex items-center justify-between gap-1.5 px-2.5 pt-2 pb-0.5 shrink-0"
        >
          <div data-tauri-drag-region className="flex items-center gap-1.5 min-w-0">
            <span
              data-tauri-drag-region
              className="inline-flex items-center justify-center w-5 h-5 rounded bg-mint text-on-mint shrink-0"
              aria-hidden="true"
            >
              <KomodoLogo className="w-3.5 h-3.5" />
            </span>
            <span
              data-tauri-drag-region
              className="px-1.5 py-0.2 rounded-full bg-tangerine text-on-tangerine font-label text-[9px] font-bold uppercase tracking-wider shrink-0"
            >
              {modeBadge}
            </span>
            <span
              data-tauri-drag-region
              className="font-body text-[11px] text-light-on-primary-container/90 truncate"
            >
              {mode === 'focus' ? (activeTaskTitle ?? 'Fokus bebas') : 'Rehat sejenak'}
            </span>
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            {desktop && (
              <button
                type="button"
                onClick={onToggleAlwaysOnTop}
                title={alwaysOnTop ? 'Pin di atas (aktif)' : 'Pin di atas (nonaktif)'}
                aria-label="Ubah status selalu di atas"
                className={`inline-flex items-center justify-center w-5 h-5 rounded-full transition-colors cursor-pointer ${
                  alwaysOnTop
                    ? 'bg-mint/25 text-mint hover:bg-mint hover:text-on-mint'
                    : 'text-light-on-primary/70 hover:bg-white/15'
                }`}
              >
                {alwaysOnTop ? <Pin className="w-3 h-3" /> : <PinOff className="w-3 h-3" />}
              </button>
            )}
            <button
              id="exit-mini-btn"
              type="button"
              onClick={onExitMini}
              title="Kembali ke ukuran normal (M)"
              aria-label="Keluar dari mode mini"
              className="inline-flex items-center justify-center w-5 h-5 rounded-full text-light-on-primary/85 hover:bg-butter hover:text-on-butter transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3 h-3" />
            </button>
            {desktop && (
              <button
                type="button"
                onClick={() => void getCurrentWindow().close().catch(() => {})}
                title="Tutup"
                aria-label="Tutup jendela"
                className="inline-flex items-center justify-center w-5 h-5 rounded-full text-light-on-primary/80 hover:bg-[#e81123] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* MP3 Player Main Row: Countdown + Transport Controls */}
        <div
          data-tauri-drag-region
          className="flex items-center justify-between gap-2 px-3 py-1 flex-1"
        >
          <span
            id="mini-timer-display"
            data-tauri-drag-region
            className="font-display text-[30px] leading-none font-bold tracking-[-1px] tabular-nums"
          >
            {formatClock(remainingSeconds)}
          </span>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleRun}
              aria-label={isRunning ? 'Jeda sesi' : 'Mulai sesi'}
              title={isRunning ? 'Jeda (Spasi)' : 'Mulai (Spasi)'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-butter text-on-butter hover:bg-tangerine hover:text-on-tangerine transition-colors cursor-pointer shadow-sm"
            >
              {isRunning ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={onReset}
              aria-label="Ulang timer"
              title="Ulang (R)"
              className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-light-primary-container text-light-on-primary-container hover:bg-mint hover:text-on-mint transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onSkip}
              aria-label="Lewati sesi"
              title="Lewati"
              className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-light-primary-container text-light-on-primary-container hover:bg-mint hover:text-on-mint transition-colors cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Bottom MP3-style Seek / Progress Bar */}
        <div className="w-full h-1.5 bg-light-primary-container shrink-0">
          <div
            className="h-full bg-mint transition-[width] duration-300 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
