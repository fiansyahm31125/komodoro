import type { Appearance } from '../themes';

export type TimerMode = 'focus' | 'short' | 'long';
export type AlarmSoundId = 'chime' | 'bell' | 'digital' | 'radar' | 'lofi';

export interface TaskItem {
  id: string;
  title: string;
  completedSessions: number;
  targetSessions: number;
  completed: boolean;
}

export interface SessionLogItem {
  id: string;
  time: string;
  taskTitle: string;
  minutes: number;
}

export interface TelegramSettings {
  enabled: boolean;
  botToken: string;
  chatId: string;
  notifyFocusDone: boolean;
  notifyBreakDone: boolean;
}

export interface TimerSettings {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  dailyTargetSessions: number;
  soundEnabled: boolean;
  alarmSound?: AlarmSoundId;
  alarmVolume?: number;
  alwaysOnTop?: boolean;
  appearance?: Appearance;
  telegram?: TelegramSettings;
}

export interface KomodoroState {
  schemaVersion?: number;
  tasks: TaskItem[];
  activeTaskId: string | null;
  completedSessionsToday: number;
  totalMinutesToday: number;
  yesterdayMinutes: number;
  streakDays: number;
  streakStartDayLabel: string;
  lastActiveDate: string; // YYYY-MM-DD local date
  sessionLogs: SessionLogItem[];
  settings: TimerSettings;
  fruitNinjaBestScore?: number;
}
