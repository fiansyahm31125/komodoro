import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { invoke, isTauri } from '@tauri-apps/api/core';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { Minimize2, Pin, PinOff, SlidersHorizontal, Swords, Volume2, VolumeX, Zap } from 'lucide-react';
import { DailyStatsBento } from './components/DailyStatsBento';
import { FruitNinjaGame } from './components/FruitNinjaGame';
import { KomodoLogo } from './components/KomodoLogo';
import { MiniPlayerView } from './components/MiniPlayerView';
import { SettingsModal } from './components/SettingsModal';
import { SnakesLaddersGame } from './components/SnakesLaddersGame';
import { SnakesLaddersLogo } from './components/SnakesLaddersLogo';
import { TaskQueueRail } from './components/TaskQueueRail';
import { TimerStage } from './components/TimerStage';
import { UpdateNotice } from './components/UpdateNotice';
import { WindowTitleControls } from './components/WindowTitleControls';
import { resolveAppearance } from './themes';
import type {
  KomodoroState,
  SnakesLaddersSave,
  TimerMode,
  TimerSettings,
} from './types/komodoro';
import { playSessionChime } from './utils/sound';
import {
  createSeedState,
  flushAndBackupBeforeUpdate,
  loadKomodoroState,
  saveKomodoroState,
} from './utils/storage';
import {
  buildSessionTelegramMessage,
  sendTelegramNotification,
} from './utils/telegram';
import {
  calculateEstimatedFinish,
  formatClock,
  formatCurrentTimeHHMM,
  getModeDurationSeconds,
} from './utils/time';

export default function App() {
  const desktop = isTauri();
  const [state, setState] = useState<KomodoroState>(() => createSeedState());
  const [hydrated, setHydrated] = useState(false);
  const [mode, setMode] = useState<TimerMode>('focus');
  const [remainingSeconds, setRemainingSeconds] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeGame, setActiveGame] = useState<'fruit' | 'snakes' | null>(null);
  const [miniMode, setMiniMode] = useState(false);

  const deadlineRef = useRef<number | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  const modeRef = useRef(mode);
  modeRef.current = mode;

  // Hydrate offline state from Tauri Rust backend (or localStorage in web dev)
  useEffect(() => {
    let active = true;
    void loadKomodoroState().then((loaded) => {
      if (!active) return;
      setState(loaded);
      setRemainingSeconds(getModeDurationSeconds('focus', loaded.settings));
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Persist offline state whenever it changes after hydration
  useEffect(() => {
    if (!hydrated) return;
    void saveKomodoroState(state);
  }, [state, hydrated]);

  // Safety flush when closing or restarting for an app update
  useEffect(() => {
    if (!hydrated) return;
    const onBeforeUnload = () => {
      void saveKomodoroState(stateRef.current);
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [hydrated]);

  const handleBeforeUpdateInstall = useCallback(async () => {
    await flushAndBackupBeforeUpdate(stateRef.current);
  }, []);

  const totalSeconds = useMemo(
    () => getModeDurationSeconds(mode, state.settings),
    [mode, state.settings],
  );

  const activeTask = useMemo(() => {
    const found = state.tasks.find((t) => t.id === state.activeTaskId && !t.completed);
    return found ?? state.tasks.find((t) => !t.completed) ?? null;
  }, [state.tasks, state.activeTaskId]);

  // Apply persisted Appearance (Light/Dark mode + Style preset)
  useEffect(() => {
    const resolved = resolveAppearance(state.settings.appearance);
    document.documentElement.dataset.mode = resolved.mode;
    document.documentElement.dataset.style = resolved.style;
  }, [state.settings.appearance]);

  // Sync Tauri always-on-top floating state (enabled by default)
  useEffect(() => {
    if (!desktop || !hydrated) return;
    const pinned = state.settings.alwaysOnTop ?? true;
    void getCurrentWindow().setAlwaysOnTop(pinned).catch(() => {});
  }, [desktop, hydrated, state.settings.alwaysOnTop]);

  // Update browser tab title & Tauri native window title
  useEffect(() => {
    const title = `${formatClock(remainingSeconds)} — komodoro`;
    document.title = title;
    if (desktop) {
      void getCurrentWindow().setTitle(title).catch(() => {});
    }
  }, [remainingSeconds, desktop]);

  const completeCurrentSession = useCallback(() => {
    setIsRunning(false);
    deadlineRef.current = null;

    const currentMode = modeRef.current;
    const currentState = stateRef.current;

    if (isTauri()) {
      void invoke('popup_window').catch(() => {});
    }

    if (currentState.settings.soundEnabled) {
      playSessionChime(
        currentMode === 'focus' ? 'focus-done' : 'break-done',
        currentState.settings.alarmSound ?? 'chime',
        currentState.settings.alarmVolume ?? 0.8,
      );
    }

    const focusedTask =
      currentState.tasks.find((t) => t.id === currentState.activeTaskId && !t.completed) ??
      currentState.tasks.find((t) => !t.completed) ??
      null;

    const tg = currentState.settings.telegram;

    if (currentMode === 'focus') {
      const completedMins = currentState.settings.focusMinutes;
      const shortTitle = focusedTask
        ? focusedTask.title.length > 22
          ? `${focusedTask.title.slice(0, 22).trim()}…`
          : focusedTask.title
        : 'Sesi Fokus';

      const nextSessionsCount = currentState.completedSessionsToday + 1;
      const nextMode: TimerMode = nextSessionsCount % 4 === 0 ? 'long' : 'short';

      if (tg?.enabled && tg.notifyFocusDone && tg.botToken.trim() && tg.chatId.trim()) {
        const msg = buildSessionTelegramMessage({
          finishedMode: 'focus',
          nextMode,
          taskTitle: focusedTask?.title ?? null,
          completedSessionsToday: nextSessionsCount,
          dailyTargetSessions: currentState.settings.dailyTargetSessions,
        });
        void sendTelegramNotification(tg, msg).catch(() => {});
      }

      setState((prev) => ({
        ...prev,
        completedSessionsToday: prev.completedSessionsToday + 1,
        totalMinutesToday: prev.totalMinutesToday + completedMins,
        tasks: focusedTask
          ? prev.tasks.map((t) =>
              t.id === focusedTask.id
                ? { ...t, completedSessions: t.completedSessions + 1 }
                : t,
            )
          : prev.tasks,
        sessionLogs: [
          ...prev.sessionLogs,
          {
            id: `log-${Date.now()}`,
            time: formatCurrentTimeHHMM(),
            taskTitle: shortTitle,
            minutes: completedMins,
          },
        ].slice(-20),
      }));

      // Every 4 focus sessions -> long break, otherwise short break
      setMode(nextMode);
      setRemainingSeconds(getModeDurationSeconds(nextMode, currentState.settings));
    } else {
      if (tg?.enabled && tg.notifyBreakDone && tg.botToken.trim() && tg.chatId.trim()) {
        const msg = buildSessionTelegramMessage({
          finishedMode: currentMode,
          nextMode: 'focus',
          taskTitle: focusedTask?.title ?? null,
          completedSessionsToday: currentState.completedSessionsToday,
          dailyTargetSessions: currentState.settings.dailyTargetSessions,
        });
        void sendTelegramNotification(tg, msg).catch(() => {});
      }

      setActiveGame(null);
      setMode('focus');
      setRemainingSeconds(getModeDurationSeconds('focus', currentState.settings));
    }
  }, []);

  // Drift-free timer loop using wall-clock deadline
  useEffect(() => {
    if (!isRunning) {
      deadlineRef.current = null;
      return;
    }

    if (deadlineRef.current === null) {
      deadlineRef.current = Date.now() + remainingSeconds * 1000;
    }

    const tick = () => {
      if (deadlineRef.current === null) return;
      const leftMs = deadlineRef.current - Date.now();
      if (leftMs <= 0) {
        setRemainingSeconds(0);
        completeCurrentSession();
      } else {
        setRemainingSeconds(Math.ceil(leftMs / 1000));
      }
    };

    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [isRunning, completeCurrentSession]);

  const handleSwitchMode = useCallback(
    (nextMode: TimerMode) => {
      setIsRunning(false);
      deadlineRef.current = null;
      setMode(nextMode);
      if (nextMode === 'focus') {
        setActiveGame(null);
      } else if (nextMode === 'long' && activeGame === 'fruit') {
        setActiveGame(null);
      }
      setRemainingSeconds(getModeDurationSeconds(nextMode, stateRef.current.settings));
    },
    [activeGame],
  );

  const handleToggleRun = useCallback(() => {
    setIsRunning((prev) => {
      if (!prev) {
        deadlineRef.current = Date.now() + remainingSeconds * 1000;
      } else {
        deadlineRef.current = null;
      }
      return !prev;
    });
  }, [remainingSeconds]);

  const handleReset = useCallback(() => {
    setIsRunning(false);
    deadlineRef.current = null;
    setRemainingSeconds(getModeDurationSeconds(modeRef.current, stateRef.current.settings));
  }, []);

  const handleSkip = useCallback(() => {
    const nextMode: TimerMode = modeRef.current === 'focus' ? 'short' : 'focus';
    handleSwitchMode(nextMode);
  }, [handleSwitchMode]);

  const handleToggleMiniMode = useCallback(() => {
    setMiniMode((prev) => {
      const next = !prev;
      if (next) {
        setSettingsOpen(false);
        setActiveGame(null);
      }
      if (desktop) {
        void invoke('set_mini_mode', { mini: next }).catch(() => {});
      }
      return next;
    });
  }, [desktop]);

  // Global keyboard shortcuts: Space (Start/Pause), R (Reset), M (Mini Mode)
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (isEditable || settingsOpen || activeGame !== null) return;

      if (e.code === 'Space') {
        e.preventDefault();
        handleToggleRun();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleReset();
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        handleToggleMiniMode();
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleToggleRun, handleReset, handleToggleMiniMode, settingsOpen, activeGame]);

  function handleSelectTask(id: string) {
    setState((prev) => ({ ...prev, activeTaskId: id }));
  }

  function handleToggleTask(id: string) {
    setState((prev) => {
      const nextTasks = prev.tasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t,
      );
      let nextActiveId = prev.activeTaskId;
      const toggled = nextTasks.find((t) => t.id === id);
      if (toggled?.completed && prev.activeTaskId === id) {
        nextActiveId = nextTasks.find((t) => !t.completed)?.id ?? null;
      } else if (toggled && !toggled.completed && !prev.activeTaskId) {
        nextActiveId = toggled.id;
      }
      return { ...prev, tasks: nextTasks, activeTaskId: nextActiveId };
    });
  }

  function handleAddTask(title: string, targetSessions: number) {
    const newTask = {
      id: `task-${Date.now()}`,
      title,
      completedSessions: 0,
      targetSessions,
      completed: false,
    };
    setState((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
      activeTaskId: prev.activeTaskId ?? newTask.id,
    }));
  }

  function handleDeleteTask(id: string) {
    setState((prev) => {
      const nextTasks = prev.tasks.filter((t) => t.id !== id);
      const nextActiveId =
        prev.activeTaskId === id
          ? (nextTasks.find((t) => !t.completed)?.id ?? null)
          : prev.activeTaskId;
      return { ...prev, tasks: nextTasks, activeTaskId: nextActiveId };
    });
  }

  function handleToggleAlwaysOnTop() {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        alwaysOnTop: !(prev.settings.alwaysOnTop ?? true),
      },
    }));
  }

  function handleToggleSound() {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        soundEnabled: !prev.settings.soundEnabled,
      },
    }));
  }

  function handleSaveSettings(nextSettings: TimerSettings) {
    setState((prev) => ({ ...prev, settings: nextSettings }));
    if (!isRunning) {
      setRemainingSeconds(getModeDurationSeconds(mode, nextSettings));
    }
  }

  function handleResetToday() {
    setIsRunning(false);
    deadlineRef.current = null;
    setMode('focus');
    setRemainingSeconds(getModeDurationSeconds('focus', state.settings));
    setState((prev) => ({
      ...prev,
      completedSessionsToday: 0,
      totalMinutesToday: 0,
      sessionLogs: [],
    }));
  }

  function handleSaveBestScore(nextScore: number) {
    setState((prev) => ({
      ...prev,
      fruitNinjaBestScore: Math.max(prev.fruitNinjaBestScore ?? 0, nextScore),
    }));
  }

  const handleSaveSnakesLadders = useCallback((nextSave: SnakesLaddersSave) => {
    setState((prev) => ({
      ...prev,
      snakesLadders: nextSave,
    }));
  }, []);

  const estimatedFinish = useMemo(
    () => calculateEstimatedFinish(state.tasks, remainingSeconds, mode, state.settings),
    [state.tasks, remainingSeconds, mode, state.settings],
  );

  if (miniMode) {
    return (
      <MiniPlayerView
        mode={mode}
        remainingSeconds={remainingSeconds}
        totalSeconds={totalSeconds}
        isRunning={isRunning}
        activeTaskTitle={activeTask?.title ?? null}
        alwaysOnTop={state.settings.alwaysOnTop ?? true}
        onToggleRun={handleToggleRun}
        onReset={handleReset}
        onSkip={handleSkip}
        onToggleAlwaysOnTop={handleToggleAlwaysOnTop}
        onExitMini={handleToggleMiniMode}
      />
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-cream text-on-cream">
      {/* Desktop frameless drag strip (pinned at top, never scrolls) */}
      {desktop && (
        <div
          id="desktop-titlebar"
          data-tauri-drag-region
          className="h-9 pl-3 sm:pl-4 bg-light-surface-container-low/95 backdrop-blur-sm border-b border-light-outline-variant/60 flex items-center justify-between shrink-0 select-none z-40"
        >
          <span
            data-tauri-drag-region
            className="font-label text-[10px] sm:text-label-sm text-light-on-surface-variant tracking-wider uppercase truncate mr-2"
          >
            komodoro · offline
          </span>
          <div data-tauri-drag-region className="flex-1 self-stretch" />
          <button
            id="mini-mode-btn"
            type="button"
            onClick={handleToggleMiniMode}
            aria-label="Masuk ke mode mini MP3 player"
            title="Mode Mini ala MP3 Player (M)"
            className="inline-flex items-center gap-1 h-6 px-2 mr-1 rounded-full bg-light-surface-container text-light-on-surface-variant hover:bg-butter hover:text-on-butter font-label text-[10px] transition-colors duration-state-change cursor-pointer"
          >
            <Minimize2 className="w-3 h-3" aria-hidden="true" />
            <span>MINI</span>
          </button>
          <button
            id="pin-top-btn"
            type="button"
            onClick={handleToggleAlwaysOnTop}
            aria-pressed={state.settings.alwaysOnTop ?? true}
            aria-label={
              (state.settings.alwaysOnTop ?? true)
                ? 'Matikan mode selalu di atas'
                : 'Aktifkan mode selalu di atas'
            }
            title={
              (state.settings.alwaysOnTop ?? true)
                ? 'Melayang di atas aplikasi lain (aktif)'
                : 'Melayang di atas aplikasi lain (nonaktif)'
            }
            className={`inline-flex items-center gap-1 h-6 px-2 mr-1.5 rounded-full font-label text-[10px] transition-colors duration-state-change cursor-pointer ${
              (state.settings.alwaysOnTop ?? true)
                ? 'bg-mint text-on-mint hover:bg-butter hover:text-on-butter'
                : 'bg-light-surface-container text-light-on-surface-variant hover:bg-mint hover:text-on-mint'
            }`}
          >
            {(state.settings.alwaysOnTop ?? true) ? (
              <Pin className="w-3 h-3" aria-hidden="true" />
            ) : (
              <PinOff className="w-3 h-3" aria-hidden="true" />
            )}
            <span>{(state.settings.alwaysOnTop ?? true) ? 'PIN' : 'UNPIN'}</span>
          </button>
          <WindowTitleControls heightClass="h-9" />
        </div>
      )}

      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
        <div className="w-full max-w-7xl mx-auto p-3 sm:p-page-margin pb-3 sm:pb-4 flex flex-col gap-3 sm:gap-gutter-md min-h-full">
        {/* Top Header Strip */}
        <header className="flex items-center justify-between gap-2 sm:gap-gutter-md px-0.5 sm:px-gutter-sm py-0.5 sm:py-gutter-xs">
          <div className="flex items-center gap-2 sm:gap-gutter-md min-w-0">
            {/* Brand Wordmark: K replaced by Komodo symbol */}
            <div
              className="inline-flex items-center gap-1 sm:gap-gutter-xs text-light-primary select-none shrink-0"
              aria-label="komodoro"
            >
              <span
                className="inline-flex items-center justify-center w-8 h-8 sm:w-11 sm:h-11 rounded-md bg-mint text-on-mint shrink-0"
                aria-hidden="true"
              >
                <KomodoLogo className="w-6 h-6 sm:w-8 sm:h-8" />
              </span>
              <span className="font-headline text-headline-md sm:text-headline-lg text-on-cream tracking-tight">
                omodoro
              </span>
            </div>

            <span className="hidden md:inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-label-sm">
              RUANG FOKUS HARIAN
            </span>
          </div>

          <div className="flex items-center gap-1 sm:gap-gutter-sm shrink-0">
            <div className="inline-flex items-center gap-1 sm:gap-gutter-xs px-2 py-1 sm:px-gutter-md sm:py-gutter-sm rounded-full bg-butter text-on-butter">
              <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current shrink-0" aria-hidden="true" />
              <span id="header-session-badge" className="font-body text-label-sm sm:text-label-lg font-semibold tabular-nums">
                {state.completedSessionsToday}/{state.settings.dailyTargetSessions}
                <span className="hidden sm:inline"> sesi</span>
              </span>
            </div>

            {mode === 'short' && (
              <button
                id="fruit-ninja-btn"
                type="button"
                onClick={() => setActiveGame('fruit')}
                aria-label="Main mini-game tebas buah"
                title="Main Tebas Buah (Rehat 5m)"
                className="inline-flex items-center justify-center w-7 h-7 sm:w-10 sm:h-10 rounded-full bg-light-surface-container text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-tangerine hover:text-on-tangerine focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer"
              >
                <Swords className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
              </button>
            )}

            {(mode === 'short' || mode === 'long') && (
              <button
                id="snakes-ladders-btn"
                type="button"
                onClick={() => setActiveGame('snakes')}
                aria-label="Buka permainan papan"
                className="inline-flex items-center justify-center w-7 h-7 sm:w-10 sm:h-10 rounded-full bg-light-surface-container text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-mint hover:text-on-mint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer"
              >
                <SnakesLaddersLogo className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}

            <button
              id="sound-toggle-btn"
              type="button"
              onClick={handleToggleSound}
              aria-label="Aktifkan atau matikan suara pengingat"
              aria-pressed={state.settings.soundEnabled}
              title={state.settings.soundEnabled ? 'Suara aktif' : 'Suara nonaktif'}
              className="inline-flex items-center justify-center w-7 h-7 sm:w-10 sm:h-10 rounded-full bg-light-surface-container text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-mint hover:text-on-mint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer"
            >
              {state.settings.soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
              )}
            </button>

            <button
              id="settings-btn"
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Buka pengaturan timer"
              title="Pengaturan durasi"
              className="inline-flex items-center justify-center w-7 h-7 sm:w-10 sm:h-10 rounded-full bg-light-surface-container text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-mint hover:text-on-mint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
            </button>
          </div>
        </header>

        {/* Asymmetric 4:8 Split Workspace (Timer first on compact Calculator view) */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-gutter-md items-stretch flex-1">
          <div className="order-2 lg:order-1 lg:col-span-4 flex flex-col">
            <TaskQueueRail
              tasks={state.tasks}
              activeTaskId={activeTask?.id ?? null}
              estimatedFinish={estimatedFinish}
              onSelectTask={handleSelectTask}
              onToggleTask={handleToggleTask}
              onAddTask={handleAddTask}
              onDeleteTask={handleDeleteTask}
            />
          </div>

          <div className="order-1 lg:order-2 lg:col-span-8 flex flex-col gap-3 sm:gap-gutter-md">
            <TimerStage
              mode={mode}
              remainingSeconds={remainingSeconds}
              totalSeconds={totalSeconds}
              isRunning={isRunning}
              sessionNumber={state.completedSessionsToday + 1}
              activeTaskTitle={activeTask?.title ?? null}
              settings={state.settings}
              onSwitchMode={handleSwitchMode}
              onToggleRun={handleToggleRun}
              onReset={handleReset}
              onSkip={handleSkip}
            />

            <DailyStatsBento
              completedSessionsToday={state.completedSessionsToday}
              dailyTargetSessions={state.settings.dailyTargetSessions}
              totalMinutesToday={state.totalMinutesToday}
              yesterdayMinutes={state.yesterdayMinutes}
              streakDays={state.streakDays}
              streakStartDayLabel={state.streakStartDayLabel}
              sessionLogs={state.sessionLogs}
            />
          </div>
        </main>
        </div>
      </div>

      <UpdateNotice onBeforeInstall={handleBeforeUpdateInstall} />

      {settingsOpen && (
        <SettingsModal
          settings={state.settings}
          onSave={handleSaveSettings}
          onResetToday={handleResetToday}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {activeGame === 'fruit' && (
        <FruitNinjaGame
          bestScore={state.fruitNinjaBestScore ?? 0}
          soundEnabled={state.settings.soundEnabled}
          timerBadge={formatClock(remainingSeconds)}
          onBestScore={handleSaveBestScore}
          onToggleSound={handleToggleSound}
          onClose={() => setActiveGame(null)}
        />
      )}

      {activeGame === 'snakes' && (
        <SnakesLaddersGame
          saved={state.snakesLadders}
          soundEnabled={state.settings.soundEnabled}
          timerBadge={formatClock(remainingSeconds)}
          onSave={handleSaveSnakesLadders}
          onToggleSound={handleToggleSound}
          onClose={() => setActiveGame(null)}
        />
      )}
    </div>
  );
}
