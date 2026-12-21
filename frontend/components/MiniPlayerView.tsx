import { useEffect, useState } from 'react';
import { invoke, isTauri } from '@tauri-apps/api/core';
import { getCurrentWindow } from '@tauri-apps/api/window';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minus,
  Pause,
  Pin,
  PinOff,
  Play,
  Radio,
  RotateCcw,
  Signal,
  SignalLow,
  SignalMedium,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from 'lucide-react';
import type { TimerMode } from '../types/komodoro';
import { lofiRadio, type LofiRadioSnapshot } from '../utils/lofiRadio';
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

type LatencyState =
  | { status: 'checking' }
  | { status: 'offline' }
  | { status: 'online'; ms: number };

async function probeLatency(desktop: boolean): Promise<LatencyState> {
  if (desktop) {
    try {
      const ms = await invoke<number | null>('measure_latency');
      if (typeof ms === 'number' && Number.isFinite(ms)) {
        return { status: 'online', ms: Math.max(1, Math.round(ms)) };
      }
      return { status: 'offline' };
    } catch {
      return { status: 'offline' };
    }
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { status: 'offline' };
  }
  const start = performance.now();
  try {
    await fetch(window.location.origin, { method: 'HEAD', cache: 'no-store' });
    return { status: 'online', ms: Math.max(1, Math.round(performance.now() - start)) };
  } catch {
    return { status: 'offline' };
  }
}

export function MiniPlayerView({
  mode,
  remainingSeconds,
  totalSeconds,
  isRunning,
  alwaysOnTop,
  onToggleRun,
  onReset,
  onSkip,
  onToggleAlwaysOnTop,
  onExitMini,
}: MiniPlayerViewProps) {
  const desktop = isTauri();
  const [latency, setLatency] = useState<LatencyState>({ status: 'checking' });
  const [radio, setRadio] = useState<LofiRadioSnapshot>(() => lofiRadio.getSnapshot());

  useEffect(() => lofiRadio.subscribe(setRadio), []);

  useEffect(() => {
    let active = true;
    const runProbe = () => {
      void probeLatency(desktop).then((result) => {
        if (active) setLatency(result);
      });
    };
    runProbe();
    const id = window.setInterval(runProbe, 4000);
    return () => {
      active = false;
      window.clearInterval(id);
    };
  }, [desktop]);

  const progressPct =
    totalSeconds > 0
      ? Math.min(100, Math.max(0, Math.round(((totalSeconds - remainingSeconds) / totalSeconds) * 100)))
      : 0;

  const modeBadge =
    mode === 'focus' ? 'FOKUS' : mode === 'short' ? 'REHAT 5M' : 'REHAT 15M';

  const quality: 'good' | 'medium' | 'bad' | 'checking' =
    latency.status === 'checking'
      ? 'checking'
      : latency.status === 'offline'
        ? 'bad'
        : latency.ms <= 80
          ? 'good'
          : latency.ms <= 180
            ? 'medium'
            : 'bad';

  const signalColorClass =
    quality === 'good'
      ? 'text-[#4ADE80]'
      : quality === 'medium'
        ? 'text-[#FACC15]'
        : quality === 'bad'
          ? 'text-[#F87171]'
          : 'text-light-on-primary/70';

  const latencyText =
    latency.status === 'checking'
      ? '… ms'
      : latency.status === 'offline'
        ? 'Offline'
        : `${latency.ms} ms`;

  const latencyTitle =
    latency.status === 'checking'
      ? 'Memeriksa latency…'
      : latency.status === 'offline'
        ? 'Jaringan terputus (Offline)'
        : `Latency: ${latency.ms} ms (${
            quality === 'good' ? 'Lancar' : quality === 'medium' ? 'Sedang' : 'Buruk'
          })`;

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
            : 'w-[264px] h-[162px] rounded-xl overflow-hidden bg-light-primary text-light-on-primary shadow-2xl border border-light-outline-variant/40 flex flex-col justify-between'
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
              id="mini-latency-indicator"
              data-tauri-drag-region
              title={latencyTitle}
              className="inline-flex items-center gap-1 min-w-0 font-label text-[11px] font-semibold tabular-nums text-light-on-primary-container"
            >
              {latency.status === 'offline' ? (
                <WifiOff className={`w-3.5 h-3.5 shrink-0 ${signalColorClass}`} aria-hidden="true" />
              ) : quality === 'good' ? (
                <Signal className={`w-3.5 h-3.5 shrink-0 ${signalColorClass}`} aria-hidden="true" />
              ) : quality === 'medium' ? (
                <SignalMedium className={`w-3.5 h-3.5 shrink-0 ${signalColorClass}`} aria-hidden="true" />
              ) : (
                <SignalLow className={`w-3.5 h-3.5 shrink-0 ${signalColorClass}`} aria-hidden="true" />
              )}
              <span data-tauri-drag-region className={`truncate ${signalColorClass}`}>
                {latencyText}
              </span>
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
            {desktop && (
              <button
                id="mini-minimize-btn"
                type="button"
                onClick={() => void getCurrentWindow().minimize().catch(() => {})}
                title="Perkecil"
                aria-label="Perkecil jendela"
                className="inline-flex items-center justify-center w-5 h-5 rounded-full text-light-on-primary/80 hover:bg-white/15 hover:text-light-on-primary transition-colors cursor-pointer"
              >
                <Minus className="w-3 h-3" />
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
                title="Sembunyikan ke background"
                aria-label="Sembunyikan jendela ke background"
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
        <div className="w-full h-1 bg-light-primary-container shrink-0">
          <div
            className="h-full bg-mint transition-[width] duration-300 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Bottom Lo-Fi Radio Player Strip */}
        <div
          id="mini-lofi-radio"
          className="flex flex-col justify-center gap-1 px-2.5 py-1.5 bg-light-primary-container/90 text-light-on-primary-container border-t border-white/10 shrink-0"
        >
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className={`inline-flex items-center justify-center w-6 h-6 rounded-md shrink-0 ${
                  radio.isPlaying
                    ? 'bg-mint text-on-mint'
                    : 'bg-white/10 text-light-on-primary-container/80'
                }`}
                aria-hidden="true"
              >
                {radio.isPlaying ? (
                  <span className="inline-flex items-end gap-[2px] h-3">
                    <span className="w-[2px] h-2 bg-current rounded-full animate-pulse" />
                    <span className="w-[2px] h-3 bg-current rounded-full animate-bounce" />
                    <span className="w-[2px] h-1.5 bg-current rounded-full animate-pulse" />
                  </span>
                ) : (
                  <Radio className="w-3.5 h-3.5" />
                )}
              </span>
              <div className="min-w-0 leading-tight">
                <div className="flex items-center gap-1">
                  <span className="font-label text-[9px] font-bold uppercase tracking-wider text-mint tabular-nums shrink-0">
                    {radio.station.freq}
                  </span>
                  {radio.isPlaying && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80] animate-pulse shrink-0" />
                  )}
                </div>
                <p className="font-body text-[11px] font-medium truncate text-light-on-primary">
                  {radio.station.name}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-0.5 shrink-0">
              <button
                id="lofi-prev-btn"
                type="button"
                onClick={() => lofiRadio.prevStation()}
                title="Stasiun sebelumnya"
                aria-label="Stasiun radio lo-fi sebelumnya"
                className="inline-flex items-center justify-center w-6 h-6 rounded-full text-light-on-primary-container/85 hover:bg-white/15 hover:text-light-on-primary transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              <button
                id="lofi-play-btn"
                type="button"
                onClick={() => lofiRadio.toggle()}
                title={radio.isPlaying ? 'Jeda Radio Lo-Fi' : 'Putar Radio Lo-Fi'}
                aria-label={radio.isPlaying ? 'Jeda radio lo-fi' : 'Putar radio lo-fi'}
                className={`inline-flex items-center justify-center w-7 h-7 rounded-full transition-colors cursor-pointer shadow-sm ${
                  radio.isPlaying
                    ? 'bg-mint text-on-mint hover:bg-butter hover:text-on-butter'
                    : 'bg-white/15 text-light-on-primary hover:bg-mint hover:text-on-mint'
                }`}
              >
                {radio.isPlaying ? (
                  <Pause className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                )}
              </button>

              <button
                id="lofi-next-btn"
                type="button"
                onClick={() => lofiRadio.nextStation()}
                title="Stasiun berikutnya"
                aria-label="Stasiun radio lo-fi berikutnya"
                className="inline-flex items-center justify-center w-6 h-6 rounded-full text-light-on-primary-container/85 hover:bg-white/15 hover:text-light-on-primary transition-colors cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              id="lofi-mute-btn"
              type="button"
              onClick={() => lofiRadio.toggleMute()}
              title={radio.muted || radio.volume === 0 ? 'Bunyikan radio' : 'Bisukan radio'}
              aria-label={radio.muted || radio.volume === 0 ? 'Bunyikan radio lo-fi' : 'Bisukan radio lo-fi'}
              className="inline-flex items-center justify-center w-5 h-5 rounded-full text-light-on-primary-container/80 hover:bg-white/15 hover:text-light-on-primary transition-colors cursor-pointer shrink-0"
            >
              {radio.muted || radio.volume === 0 ? (
                <VolumeX className="w-3.5 h-3.5 text-[#F87171]" />
              ) : radio.volume < 0.5 ? (
                <Volume1 className="w-3.5 h-3.5" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
            </button>

            <input
              id="lofi-volume-slider"
              type="range"
              min={0}
              max={100}
              step={1}
              value={radio.muted ? 0 : Math.round(radio.volume * 100)}
              onChange={(event) => lofiRadio.setVolume(Number(event.target.value) / 100)}
              aria-label="Volume radio lo-fi"
              title={`Volume Radio Lo-Fi: ${radio.muted ? 0 : Math.round(radio.volume * 100)}%`}
              className="flex-1 h-1.5 rounded-full accent-mint bg-white/15 cursor-pointer"
            />

            <span
              id="lofi-volume-value"
              className="w-7 text-right font-label text-[9px] font-semibold tabular-nums text-light-on-primary-container/85 shrink-0"
            >
              {radio.muted ? 0 : Math.round(radio.volume * 100)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
