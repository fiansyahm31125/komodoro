import type { TaskItem, TimerMode, TimerSettings } from '../types/komodoro';

export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatCurrentTimeHHMM(date = new Date()): string {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export function getIndonesianDayName(date = new Date()): string {
  const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  return days[date.getDay()] ?? 'Senin';
}

export function getModeDurationSeconds(mode: TimerMode, settings: TimerSettings): number {
  if (mode === 'short') return settings.shortBreakMinutes * 60;
  if (mode === 'long') return settings.longBreakMinutes * 60;
  return settings.focusMinutes * 60;
}

export function calculateEstimatedFinish(
  tasks: TaskItem[],
  remainingSeconds: number,
  currentMode: TimerMode,
  settings: TimerSettings,
): string {
  const remainingTaskSessions = tasks
    .filter((t) => !t.completed)
    .reduce((sum, t) => sum + Math.max(1, t.targetSessions - t.completedSessions), 0);

  if (remainingTaskSessions === 0) {
    return 'Semua selesai';
  }

  let totalSecondsLeft = remainingSeconds;
  const additionalFocusSessions =
    currentMode === 'focus' ? Math.max(0, remainingTaskSessions - 1) : remainingTaskSessions;

  totalSecondsLeft += additionalFocusSessions * settings.focusMinutes * 60;

  // Include short breaks between sessions
  const breakCount = Math.max(0, additionalFocusSessions);
  totalSecondsLeft += breakCount * settings.shortBreakMinutes * 60;

  const finishDate = new Date(Date.now() + totalSecondsLeft * 1000);
  const hhmm = formatCurrentTimeHHMM(finishDate);
  const offsetHours = -finishDate.getTimezoneOffset() / 60;
  const tzLabel =
    offsetHours === 7 ? 'WIB' : offsetHours === 8 ? 'WITA' : offsetHours === 9 ? 'WIT' : '';

  return tzLabel ? `${hhmm} ${tzLabel}` : hhmm;
}
