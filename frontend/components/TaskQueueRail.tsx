import { useState, type FormEvent } from 'react';
import { Check, CheckCircle2, Circle, PlayCircle, Plus, Trash2 } from 'lucide-react';
import type { TaskItem } from '../types/komodoro';

interface TaskQueueRailProps {
  tasks: TaskItem[];
  activeTaskId: string | null;
  estimatedFinish: string;
  onSelectTask: (id: string) => void;
  onToggleTask: (id: string) => void;
  onAddTask: (title: string, targetSessions: number) => void;
  onDeleteTask: (id: string) => void;
}

export function TaskQueueRail({
  tasks,
  activeTaskId,
  estimatedFinish,
  onSelectTask,
  onToggleTask,
  onAddTask,
  onDeleteTask,
}: TaskQueueRailProps) {
  const [draftTitle, setDraftTitle] = useState('');
  const [draftTarget, setDraftTarget] = useState(1);

  const activeCount = tasks.filter((t) => !t.completed).length;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleaned = draftTitle.trim();
    if (!cleaned) return;
    onAddTask(cleaned, draftTarget);
    setDraftTitle('');
    setDraftTarget(1);
  }

  return (
    <section
      aria-label="Antrean Tugas"
      className="h-full bg-light-surface-container-low rounded-xl p-4 sm:p-gutter-lg flex flex-col justify-between gap-3 sm:gap-gutter-md"
    >
      <div className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Antrean Tugas
          </h2>
          <span
            id="active-task-count"
            className="px-gutter-sm py-gutter-xs rounded-full bg-mint text-on-mint font-label text-label-sm tabular-nums"
          >
            {activeCount} aktif
          </span>
        </div>

        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Pilih satu tugas untuk dikunci ke sesi timer, atau tambah target baru di bawah.
        </p>

        {/* Quick Add Task Input */}
        <form onSubmit={handleSubmit} className="flex items-center gap-gutter-sm">
          <label className="flex-1 min-w-0">
            <span className="sr-only">Tambah tugas baru</span>
            <input
              id="new-task-input"
              type="text"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              placeholder="Tambah target fokus..."
              className="w-full rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md placeholder:text-light-on-surface-variant focus:outline-none focus:ring-2 focus:ring-cobalt focus:border-cobalt"
            />
          </label>
          <button
            type="button"
            title="Target jumlah sesi"
            aria-label={`Target ${draftTarget} sesi, klik untuk ubah`}
            onClick={() => setDraftTarget((prev) => (prev >= 6 ? 1 : prev + 1))}
            className="inline-flex items-center justify-center h-10 px-2.5 shrink-0 rounded-full bg-light-surface-container text-light-on-surface-variant border border-light-outline-variant font-label text-label-sm tabular-nums transition-colors duration-state-change hover:bg-butter hover:text-on-butter cursor-pointer"
          >
            {draftTarget}×
          </button>
          <button
            type="submit"
            aria-label="Tambah tugas ke antrean"
            className="inline-flex items-center justify-center w-10 h-10 shrink-0 rounded-full bg-light-primary text-light-on-primary transition-colors duration-state-change ease-state-change hover:bg-cobalt hover:text-on-cobalt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer"
          >
            <Plus className="w-5 h-5" strokeWidth={2.2} />
          </button>
        </form>

        {/* Task List */}
        {tasks.length === 0 ? (
          <div className="rounded-lg border border-dashed border-light-outline-variant bg-light-surface-container-lowest/70 p-gutter-lg text-center">
            <p className="font-body text-body-md text-light-on-surface-variant">
              Belum ada tugas di antrean. Tambahkan target pertamamu di atas.
            </p>
          </div>
        ) : (
          <ul id="task-list" className="flex flex-col gap-gutter-sm">
            {tasks.map((task) => {
              const isActive = !task.completed && task.id === activeTaskId;

              const cardClasses = task.completed
                ? 'bg-light-surface-container text-light-on-surface-variant'
                : isActive
                  ? 'bg-butter text-on-butter'
                  : 'bg-light-surface-container-lowest text-light-on-surface hover:bg-butter hover:text-on-butter';

              return (
                <li key={task.id}>
                  <div
                    role="button"
                    tabIndex={0}
                    data-task-id={task.id}
                    data-completed={task.completed ? 'true' : 'false'}
                    onClick={() => {
                      if (!task.completed) onSelectTask(task.id);
                    }}
                    onKeyDown={(e) => {
                      if ((e.key === 'Enter' || e.key === ' ') && !task.completed) {
                        e.preventDefault();
                        onSelectTask(task.id);
                      }
                    }}
                    className={`group rounded-lg p-gutter-md border border-light-outline-variant flex items-center justify-between gap-gutter-sm cursor-pointer transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt ${cardClasses}`}
                  >
                    <div className="flex items-center gap-gutter-sm min-w-0">
                      <button
                        type="button"
                        aria-label={
                          task.completed
                            ? `Batalkan selesai: ${task.title}`
                            : `Tandai selesai: ${task.title}`
                        }
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleTask(task.id);
                        }}
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors duration-state-change cursor-pointer ${
                          task.completed
                            ? 'bg-light-primary text-light-on-primary border-light-primary'
                            : isActive
                              ? 'border-on-butter hover:bg-light-primary hover:border-light-primary hover:text-light-on-primary'
                              : 'border-light-outline hover:bg-light-primary hover:border-light-primary hover:text-light-on-primary'
                        }`}
                      >
                        {task.completed && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                      </button>

                      <div className="flex flex-col min-w-0">
                        <span
                          className={`font-title text-title-md truncate ${
                            task.completed ? 'line-through' : ''
                          }`}
                        >
                          {task.title}
                        </span>
                        <span
                          className={`font-label text-label-sm tabular-nums ${
                            isActive || task.completed ? '' : 'text-light-on-surface-variant'
                          }`}
                        >
                          {task.completedSessions}/{task.targetSessions} sesi
                          {task.completed ? ' · Selesai' : isActive ? ' · Aktif' : ''}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        aria-label={`Hapus tugas: ${task.title}`}
                        title="Hapus tugas"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteTask(task.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 inline-flex items-center justify-center w-7 h-7 rounded-full hover:bg-light-error-container hover:text-light-on-error-container transition-all duration-state-change cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      {task.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-light-primary shrink-0" aria-hidden="true" />
                      ) : isActive ? (
                        <PlayCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                      ) : (
                        <Circle
                          className="w-5 h-5 text-light-on-surface-variant shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Bottom Tip */}
      <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
        <span className="font-label text-label-sm text-light-on-surface-variant">
          ESTIMASI SELESAI
        </span>
        <span className="font-label text-label-sm text-light-on-surface tabular-nums">
          {estimatedFinish}
        </span>
      </div>
    </section>
  );
}
