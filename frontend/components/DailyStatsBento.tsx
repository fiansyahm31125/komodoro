import { CheckCircle2, Clock, Flame, History } from 'lucide-react';
import type { SessionLogItem } from '../types/komodoro';

interface DailyStatsBentoProps {
  completedSessionsToday: number;
  dailyTargetSessions: number;
  totalMinutesToday: number;
  yesterdayMinutes: number;
  streakDays: number;
  streakStartDayLabel: string;
  sessionLogs: SessionLogItem[];
}

export function DailyStatsBento({
  completedSessionsToday,
  dailyTargetSessions,
  totalMinutesToday,
  yesterdayMinutes,
  streakDays,
  streakStartDayLabel,
  sessionLogs,
}: DailyStatsBentoProps) {
  const remainingTarget = Math.max(0, dailyTargetSessions - completedSessionsToday);
  const minuteDelta = totalMinutesToday - yesterdayMinutes;
  const deltaText =
    minuteDelta > 0
      ? `+${minuteDelta} mnt dari kemarin`
      : minuteDelta < 0
        ? `${minuteDelta} mnt dari kemarin`
        : 'Sama dengan kemarin';

  const recentLogs = sessionLogs.slice(-5);

  return (
    <>
      {/* 3-Column Daily Stats Bento Row */}
      <section
        aria-label="Statistik Sesi Harian"
        className="grid grid-cols-3 gap-2 sm:gap-gutter-md items-stretch"
      >
        {/* Stat 1: Mint */}
        <article className="h-full bg-mint text-on-mint rounded-lg sm:rounded-xl p-3 sm:p-gutter-lg flex flex-col justify-between gap-1.5 sm:gap-gutter-md">
          <header className="flex items-center justify-between gap-1 sm:gap-gutter-sm">
            <h3 className="font-headline text-label-sm sm:text-headline-md truncate">Sesi</h3>
            <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />
          </header>
          <div className="flex flex-col gap-0.5 sm:gap-gutter-xs">
            <p
              id="stat-sessions"
              className="font-headline text-headline-md sm:text-display-lg-mobile lg:text-display-lg tabular-nums"
            >
              {completedSessionsToday}/{dailyTargetSessions}
            </p>
            <p className="hidden sm:block font-body text-body-md">
              {remainingTarget > 0
                ? `${remainingTarget} sesi lagi menuju target`
                : 'Target harian tercapai!'}
            </p>
          </div>
        </article>

        {/* Stat 2: Butter */}
        <article className="h-full bg-butter text-on-butter rounded-lg sm:rounded-xl p-3 sm:p-gutter-lg flex flex-col justify-between gap-1.5 sm:gap-gutter-md">
          <header className="flex items-center justify-between gap-1 sm:gap-gutter-sm">
            <h3 className="font-headline text-label-sm sm:text-headline-md truncate">Fokus</h3>
            <Clock className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />
          </header>
          <div className="flex flex-col gap-0.5 sm:gap-gutter-xs">
            <p
              id="stat-minutes"
              className="font-headline text-headline-md sm:text-display-lg-mobile lg:text-display-lg tabular-nums"
            >
              {totalMinutesToday}m
            </p>
            <p className="hidden sm:block font-body text-body-md">{deltaText}</p>
          </div>
        </article>

        {/* Stat 3: Cobalt */}
        <article className="h-full bg-cobalt text-on-cobalt rounded-lg sm:rounded-xl p-3 sm:p-gutter-lg flex flex-col justify-between gap-1.5 sm:gap-gutter-md">
          <header className="flex items-center justify-between gap-1 sm:gap-gutter-sm">
            <h3 className="font-headline text-label-sm sm:text-headline-md truncate">Runtutan</h3>
            <Flame className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />
          </header>
          <div className="flex flex-col gap-0.5 sm:gap-gutter-xs">
            <p className="font-headline text-headline-md sm:text-display-lg-mobile lg:text-display-lg tabular-nums">
              {streakDays} hr
            </p>
            <p className="hidden sm:block font-body text-body-md">Konsisten sejak {streakStartDayLabel}</p>
          </div>
        </article>
      </section>

      {/* Completed Sessions Log Strip */}
      <section
        aria-label="Riwayat Sesi Selesai"
        className="bg-blush text-on-blush rounded-xl p-3 sm:p-gutter-md flex flex-wrap items-center justify-between gap-2 sm:gap-gutter-sm"
      >
        <div className="flex items-center gap-gutter-sm">
          <History className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="font-body text-label-lg">Log Sesi Terakhir</span>
        </div>
        <div id="session-log-pills" className="flex flex-wrap items-center gap-gutter-xs">
          {recentLogs.length === 0 ? (
            <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-lowest/80 text-light-on-surface-variant font-label text-label-sm">
              Belum ada sesi selesai hari ini
            </span>
          ) : (
            recentLogs.map((log) => (
              <span
                key={log.id}
                className="px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-lowest text-light-on-surface font-label text-label-sm tabular-nums"
              >
                {log.time} · {log.taskTitle}
              </span>
            ))
          )}
        </div>
      </section>
    </>
  );
}
