import { invoke, isTauri } from '@tauri-apps/api/core';
import type { KomodoroState, TaskItem } from '../types/komodoro';
import { getIndonesianDayName, getLocalDateKey } from './time';

const LOCAL_STORAGE_KEY = 'komodoro_offline_state_v1';
const CURRENT_SCHEMA_VERSION = 2;

const LEGACY_COLLEGE_TASK_TITLES = new Set([
  'Tinjau literatur Bab 2',
  'Rangkum catatan kuliah',
  'Latihan soal struktur data',
  'Rapikan daftar pustaka',
]);

const LEGACY_COLLEGE_LOG_IDS = new Set(['log-1', 'log-2', 'log-3']);

function createProgrammerTasks(): TaskItem[] {
  return [
    {
      id: 'task-1',
      title: 'Implementasi fitur & refactor kode',
      completedSessions: 0,
      targetSessions: 4,
      completed: false,
    },
    {
      id: 'task-2',
      title: 'Review pull request & unit test',
      completedSessions: 0,
      targetSessions: 2,
      completed: false,
    },
    {
      id: 'task-3',
      title: 'Perbaiki bug & optimasi performa',
      completedSessions: 0,
      targetSessions: 3,
      completed: false,
    },
    {
      id: 'task-4',
      title: 'Rapikan lint & type check',
      completedSessions: 0,
      targetSessions: 1,
      completed: false,
    },
  ];
}

export const DEFAULT_SNAKES_LADDERS_SAVE = {
  playMode: 'bot' as const,
  playerPos: 1,
  botPos: 1,
  turn: 'p1' as const,
  lastDice: null as number | null,
  lastEvent: '',
  winner: null as 'p1' | 'p2' | null,
  rollsCount: 0,
  p1Wins: 0,
  p2Wins: 0,
};

export function createSeedState(): KomodoroState {
  const now = new Date();
  const today = getLocalDateKey(now);
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    tasks: createProgrammerTasks(),
    activeTaskId: 'task-1',
    completedSessionsToday: 0,
    totalMinutesToday: 0,
    yesterdayMinutes: 0,
    streakDays: 1,
    streakStartDayLabel: getIndonesianDayName(now),
    lastActiveDate: today,
    sessionLogs: [],
    settings: {
      focusMinutes: 25,
      shortBreakMinutes: 5,
      longBreakMinutes: 15,
      dailyTargetSessions: 5,
      soundEnabled: true,
      alarmSound: 'chime',
      alarmVolume: 0.8,
      alwaysOnTop: true,
      appearance: { mode: 'light', style: 'komodoro' },
      telegram: {
        enabled: false,
        botToken: '',
        chatId: '',
        notifyFocusDone: true,
        notifyBreakDone: true,
      },
    },
    snakesLadders: { ...DEFAULT_SNAKES_LADDERS_SAVE },
  };
}

function normalizeForToday(raw: Partial<KomodoroState>): KomodoroState {
  const seed = createSeedState();
  const merged: KomodoroState = {
    ...seed,
    ...raw,
    settings: {
      ...seed.settings,
      ...(raw.settings ?? {}),
    },
    tasks: Array.isArray(raw.tasks) ? raw.tasks : seed.tasks,
    sessionLogs: Array.isArray(raw.sessionLogs) ? raw.sessionLogs : seed.sessionLogs,
  };

  // One-time migration from legacy v0.1.0–v0.1.2 college seed data only (never touches user data after v2)
  if ((raw.schemaVersion ?? 1) < 2) {
    const hadLegacyLogs = merged.sessionLogs.some((log) => LEGACY_COLLEGE_LOG_IDS.has(log.id));
    if (hadLegacyLogs) {
      merged.sessionLogs = merged.sessionLogs.filter((log) => !LEGACY_COLLEGE_LOG_IDS.has(log.id));
      if (
        merged.sessionLogs.length === 0 &&
        merged.completedSessionsToday === 3 &&
        merged.totalMinutesToday === 75
      ) {
        merged.completedSessionsToday = 0;
        merged.totalMinutesToday = 0;
        merged.yesterdayMinutes = 0;
        merged.streakDays = 1;
        merged.streakStartDayLabel = getIndonesianDayName(new Date());
      }
    }

    const allLegacyTasks =
      merged.tasks.length > 0 &&
      merged.tasks.every((task) => LEGACY_COLLEGE_TASK_TITLES.has(task.title));
    if (allLegacyTasks) {
      merged.tasks = createProgrammerTasks();
      merged.activeTaskId = 'task-1';
    }
  }
  merged.schemaVersion = CURRENT_SCHEMA_VERSION;

  const today = getLocalDateKey();
  if (merged.lastActiveDate && merged.lastActiveDate !== today) {
    const prevDate = new Date(`${merged.lastActiveDate}T00:00:00`);
    const currDate = new Date(`${today}T00:00:00`);
    const diffDays = Math.round((currDate.getTime() - prevDate.getTime()) / 86_400_000);

    merged.yesterdayMinutes = diffDays === 1 ? merged.totalMinutesToday : 0;
    merged.completedSessionsToday = 0;
    merged.totalMinutesToday = 0;
    merged.sessionLogs = [];

    if (diffDays === 1 && merged.yesterdayMinutes > 0) {
      merged.streakDays = Math.max(1, merged.streakDays + 1);
    } else if (diffDays > 1) {
      merged.streakDays = 1;
      merged.streakStartDayLabel = getIndonesianDayName(currDate);
    }
    merged.lastActiveDate = today;
  }

  return merged;
}

function readLocalStorageState(): Partial<KomodoroState> | null {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<KomodoroState>;
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function writeLocalStorageState(state: KomodoroState): void {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export async function loadKomodoroState(): Promise<KomodoroState> {
  if (isTauri()) {
    try {
      const data = await invoke<Partial<KomodoroState> | null>('load_state');
      if (data && typeof data === 'object') {
        return normalizeForToday(data);
      }
    } catch {
      // Fall through to localStorage mirror before ever using seed state
    }
    const localMirror = readLocalStorageState();
    if (localMirror) {
      return normalizeForToday(localMirror);
    }
    return createSeedState();
  }

  const local = readLocalStorageState();
  return local ? normalizeForToday(local) : createSeedState();
}

export async function saveKomodoroState(state: KomodoroState): Promise<void> {
  const stamped: KomodoroState = { ...state, schemaVersion: CURRENT_SCHEMA_VERSION };
  writeLocalStorageState(stamped);

  if (isTauri()) {
    try {
      await invoke('save_state', { state: stamped });
    } catch {
      // Ignore write errors in transient shutdown
    }
  }
}

export async function flushAndBackupBeforeUpdate(state: KomodoroState): Promise<void> {
  const stamped: KomodoroState = { ...state, schemaVersion: CURRENT_SCHEMA_VERSION };
  writeLocalStorageState(stamped);

  if (isTauri()) {
    try {
      await invoke('backup_before_update', { state: stamped });
    } catch {
      await saveKomodoroState(stamped);
    }
  }
}
