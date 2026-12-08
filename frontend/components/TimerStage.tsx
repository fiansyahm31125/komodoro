import { Crosshair, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import type { TimerMode, TimerSettings } from '../types/komodoro';
import { formatClock } from '../utils/time';

interface TimerStageProps {
  mode: TimerMode;
  remainingSeconds: number;
  totalSeconds: number;
  isRunning: boolean;
  sessionNumber: number;
  activeTaskTitle: string | null;
  settings: TimerSettings;
  onSwitchMode: (mode: TimerMode) => void;
  onToggleRun: () => void;
  onReset: () => void;
  onSkip: () => void;
}

export function TimerStage({
  mode,
  remainingSeconds,
  totalSeconds,
  isRunning,
  sessionNumber,
  activeTaskTitle,
  settings,
  onSwitchMode,
  onToggleRun,
  onReset,
  onSkip,
}: TimerStageProps) {
  const progressPct =
    totalSeconds > 0
      ? Math.min(100, Math.max(0, Math.round(((totalSeconds - remainingSeconds) / totalSeconds) * 100)))
      : 0;

  const modes: { id: TimerMode; label: string }[] = [
    { id: 'focus', label: `Fokus ${settings.focusMinutes}m` },
    { id: 'short', label: `Istirahat Pendek ${settings.shortBreakMinutes}m` },
    { id: 'long', label: `Istirahat Panjang ${settings.longBreakMinutes}m` },
  ];

  const primaryLabel = isRunning
    ? 'Jeda Sesi'
    : mode === 'focus'
      ? 'Mulai Fokus'
      : 'Mulai Istirahat';

  return (
    <section
      id="timer-stage"
      aria-label="Timer Pomodoro"
      className="relative bg-light-primary text-light-on-primary rounded-xl p-gutter-xl flex flex-col justify-between gap-gutter-lg"
    >
      {/* Tilted Sticker Badge bridging top-right corner */}
      <div className="hidden sm:flex items-center justify-center px-gutter-md py-gutter-sm rounded-full bg-tangerine text-on-tangerine font-label text-label-sm uppercase tracking-wider -rotate-6 self-end sm:absolute sm:-top-3 sm:right-6 select-none">
        <span id="stage-sticker-text">
          {mode === 'focus' ? `SESI KE-${sessionNumber}` : mode === 'short' ? 'REHAT PENDEK' : 'REHAT PANJANG'}
        </span>
      </div>

      {/* Mode Selector Chips */}
      <div className="flex flex-wrap items-center gap-gutter-sm" role="group" aria-label="Mode timer">
        {modes.map((item) => {
          const selected = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onSwitchMode(item.id)}
              className={`inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded-full font-body text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
                selected
                  ? 'bg-butter text-on-butter focus-visible:ring-mint'
                  : 'bg-light-primary-container text-light-on-primary-container hover:bg-mint hover:text-on-mint focus-visible:ring-butter'
              }`}
            >
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Center Countdown Readout */}
      <div className="flex flex-col items-start gap-gutter-sm py-gutter-md">
        <div className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary-container text-light-on-primary-container max-w-full">
          <Crosshair className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span id="active-task-label" className="font-body text-body-md truncate">
            {mode === 'focus'
              ? activeTaskTitle
                ? `Sedang fokus: ${activeTaskTitle}`
                : 'Mode fokus bebas (pilih tugas di kiri)'
              : 'Saatnya rehat sejenak, regangkan bahu'}
          </span>
        </div>

        <div className="flex items-baseline gap-gutter-md">
          <h1
            id="timer-display"
            className="font-display text-display-xl-mobile lg:text-display-xl tabular-nums select-none"
          >
            {formatClock(remainingSeconds)}
          </h1>
        </div>

        {/* Flat Progress Track */}
        <div
          id="timer-progressbar"
          className="w-full h-3 rounded-full bg-light-primary-container overflow-hidden"
          role="progressbar"
          aria-label="Progres sesi timer"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPct}
        >
          <div
            id="timer-progress-fill"
            className="h-full bg-mint rounded-full transition-[width] duration-300 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Bottom Primary Controls & Shortcuts */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <button
            id="start-pause-btn"
            type="button"
            onClick={onToggleRun}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-full bg-butter text-on-butter font-body text-label-lg transition-colors duration-state-change ease-state-change hover:bg-tangerine hover:text-on-tangerine focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint cursor-pointer"
          >
            {isRunning ? (
              <Pause className="w-5 h-5 fill-current" aria-hidden="true" />
            ) : (
              <Play className="w-5 h-5 fill-current" aria-hidden="true" />
            )}
            <span>{primaryLabel}</span>
          </button>

          <button
            id="reset-btn"
            type="button"
            onClick={onReset}
            aria-label="Ulang timer"
            title="Ulang timer (R)"
            className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-light-primary-container text-light-on-primary-container transition-colors duration-state-change ease-state-change hover:bg-mint hover:text-on-mint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-butter cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            id="skip-btn"
            type="button"
            onClick={onSkip}
            aria-label="Lewati ke sesi berikutnya"
            title="Lewati ke sesi berikutnya"
            className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-light-primary-container text-light-on-primary-container transition-colors duration-state-change ease-state-change hover:bg-mint hover:text-on-mint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-butter cursor-pointer"
          >
            <SkipForward className="w-5 h-5" />
          </button>
        </div>

        <span className="font-label text-label-sm text-light-on-primary-container">
          SPASI: MULAI / JEDA · R: ULANG
        </span>
      </div>
    </section>
  );
}
