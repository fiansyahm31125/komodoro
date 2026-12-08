import { invoke, isTauri } from '@tauri-apps/api/core';
import type { KomodoroState } from '../types/komodoro';
import { getIndonesianDayName, getLocalDateKey } from './time';

const LOCAL_STORAGE_KEY = 'komodoro_offline_state_v1';

export function createSeedState(): KomodoroState {
  const today = getLocalDateKey();
  return {
    tasks: [
      {
        id: 'task-1',
        title: 'Tinjau literatur Bab 2',
        completedSessions: 2,
        targetSessions: 4,
        completed: false,
      },
      {
        id: 'task-2',
        title: 'Rangkum catatan kuliah',
        completedSessions: 1,
        targetSessions: 2,
        completed: false,
      },
      {
        id: 'task-3',
        title: 'Latihan soal struktur data',
        completedSessions: 0,
        targetSessions: 3,
        completed: false,
      },
      {
        id: 'task-4',
        title: 'Rapikan daftar pustaka',
        completedSessions: 2,
        targetSessions: 2,
        completed: true,
      },
    ],
    activeTaskId: 'task-1',
    completedSessionsToday: 3,
    totalMinutesToday: 75,
    yesterdayMinutes: 50,
    streakDays: 4,
    streakStartDayLabel: 'Senin',
    lastActiveDate: today,
    sessionLogs: [
      { id: 'log-1', time: '13:00', taskTitle: 'Tinjau literatur', minutes: 25 },
      { id: 'log-2', time: '14:00', taskTitle: 'Tinjau literatur', minutes: 25 },
      { id: 'log-3', time: '15:10', taskTitle: 'Rangkum kuliah', minutes: 25 },
    ],
    settings: {
      focusMinutes: 25,
      shortBreakMinutes: 5,
      longBreakMinutes: 15,
      dailyTargetSessions: 5,
      soundEnabled: true,
    },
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

export async function loadKomodoroState(): Promise<KomodoroState> {
  if (isTauri()) {
    try {
      const data = await invoke<Partial<KomodoroState> | null>('load_state');
      if (data && typeof data === 'object') {
        return normalizeForToday(data);
      }
      return createSeedState();
    } catch {
      return createSeedState();
    }
  }

  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw) as Partial<KomodoroState>;
    return normalizeForToday(parsed);
  } catch {
    return createSeedState();
  }
}

export async function saveKomodoroState(state: KomodoroState): Promise<void> {
  if (isTauri()) {
    try {
      await invoke('save_state', { state });
    } catch {
      // Ignore write errors in transient shutdown
    }
    return;
  }

  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}
