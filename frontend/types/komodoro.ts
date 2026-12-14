import type { Appearance } from '../themes';

export type TimerMode = 'focus' | 'short' | 'long';
export type AlarmSoundId = 'chime' | 'bell' | 'digital' | 'radar' | 'lofi';

export type SnakesLaddersPlayMode = 'bot' | '2p';

export interface SnakesLaddersSave {
  playMode: SnakesLaddersPlayMode;
  playerPos: number;
  botPos: number;
  turn: 'p1' | 'p2';
  lastDice: number | null;
  lastEvent: string;
  winner: 'p1' | 'p2' | null;
  rollsCount: number;
  p1Wins: number;
  p2Wins: number;
}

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
  snakesLadders?: SnakesLaddersSave;
}
