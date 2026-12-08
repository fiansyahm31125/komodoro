import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { invoke, isTauri } from '@tauri-apps/api/core';
import { getVersion } from '@tauri-apps/api/app';
import { check, type Update } from '@tauri-apps/plugin-updater';
import { relaunch } from '@tauri-apps/plugin-process';
import { RefreshCw, Sparkles, X } from 'lucide-react';
import pkg from '../../package.json';
import {
  RELEASE_NOTES,
  mergeReleaseNotes,
  normalizeVersion,
  type GitHubReleasePayload,
  type ReleaseNoteEntry,
} from '../data/releaseNotes';

export interface AppUpdateState {
  desktop: boolean;
  version: string;
  update?: Update;
  webLatest?: { version: string; body?: string; date?: string; url?: string };
  status: string;
  busy: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  whatsNewOpen: boolean;
  setWhatsNewOpen: (open: boolean) => void;
  checkUpdate: (showResult: boolean) => Promise<void>;
  install: () => Promise<void>;
}

const GITHUB_RELEASES_API =
  'https://api.github.com/repos/fiansyahm31125/komodoro/releases?per_page=8';

async function fetchGitHubReleasesBrowser(): Promise<GitHubReleasePayload[]> {
  const resp = await fetch(GITHUB_RELEASES_API, {
    headers: { Accept: 'application/vnd.github+json' },
  });
  if (!resp.ok) return [];
  const data = (await resp.json()) as Array<{
    draft?: boolean;
    tag_name?: string;
    name?: string;
    body?: string;
    published_at?: string;
    html_url?: string;
  }>;
  return (Array.isArray(data) ? data : [])
    .filter((rel) => !rel.draft)
    .map((rel) => ({
      tag: rel.tag_name ?? '',
      name: rel.name ?? '',
      body: rel.body ?? '',
      publishedAt: rel.published_at ?? '',
      url: rel.html_url ?? '',
    }));
}

export function useAppUpdate(): AppUpdateState {
  const desktop = isTauri();
  const [version, setVersion] = useState(() => (desktop ? '' : pkg.version));
  const [update, setUpdate] = useState<Update>();
  const [webLatest, setWebLatest] = useState<AppUpdateState['webLatest']>();
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [whatsNewOpen, setWhatsNewOpen] = useState(false);

  const checkUpdate = useCallback(
    async (showResult: boolean) => {
      setBusy(true);
      setStatus('Memeriksa pembaruan…');
      try {
        if (!desktop) {
          const list = await fetchGitHubReleasesBrowser().catch(() => []);
          const latest = list[0];
          const latestVer = normalizeVersion(latest?.tag ?? '');
          if (latestVer && latestVer.localeCompare(pkg.version, undefined, { numeric: true }) > 0) {
            setWebLatest({
              version: latestVer,
              body: latest?.body,
              date: latest?.publishedAt,
              url: latest?.url,
            });
            setStatus(`Komodoro v${latestVer} tersedia di GitHub.`);
            setOpen(true);
          } else {
            setWebLatest(undefined);
            setStatus('Komodoro sudah menggunakan versi terbaru.');
            if (showResult) setOpen(true);
          }
          return;
        }

        const result = await check();
        setUpdate(result ?? undefined);
        setStatus(
          result
            ? `Komodoro v${result.version} tersedia untuk dipasang.`
            : 'Komodoro sudah menggunakan versi terbaru.',
        );
        if (result || showResult) setOpen(true);
      } catch {
        setStatus('Mode offline — pembaruan dapat dicek kembali saat terhubung internet.');
        if (showResult) setOpen(true);
      } finally {
        setBusy(false);
      }
    },
    [desktop],
  );

  useEffect(() => {
    if (desktop) {
      void getVersion().then(setVersion).catch(() => setVersion(pkg.version));
      void checkUpdate(false);
    } else {
      setVersion(pkg.version);
    }
  }, [desktop, checkUpdate]);

  const install = useCallback(async () => {
    if (!update) return;
    setBusy(true);
    setStatus('Mengunduh pembaruan…');
    try {
      await update.downloadAndInstall();
      setStatus('Memulai ulang Komodoro…');
      await relaunch();
    } catch (error) {
      setStatus(`Gagal memperbarui: ${String(error)}`);
      setBusy(false);
    }
  }, [update]);

  return {
    desktop,
    version,
    update,
    webLatest,
    status,
    busy,
    open,
    setOpen,
    whatsNewOpen,
    setWhatsNewOpen,
    checkUpdate,
    install,
  };
}

export function UpdateStatusButton({ updater }: { updater: AppUpdateState }) {
  const hasAvail = Boolean(updater.update ?? updater.webLatest);
  const availVer = (updater.update ?? updater.webLatest)?.version;
  const label = hasAvail ? `Update v${availVer}` : `v${updater.version || '…'}`;

  return (
    <button
      id="update-status-btn"
      type="button"
      onClick={() => {
        updater.setOpen(true);
        void updater.checkUpdate(true);
      }}
      title={
        hasAvail
          ? `Komodoro v${availVer} tersedia — klik untuk memperbarui`
          : `Komodoro v${updater.version || '…'} · Klik untuk cek pembaruan & catatan rilis`
      }
      aria-label="Cek pembaruan dan catatan rilis"
      className={`fixed bottom-3 right-4 z-[60] inline-flex items-center gap-1.5 h-7 whitespace-nowrap rounded-full border px-3 font-label text-label-sm shadow-sm transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt ${
        hasAvail
          ? 'border-tangerine bg-tangerine text-on-tangerine hover:opacity-95'
          : 'border-light-outline-variant bg-light-surface-container-lowest/95 text-light-on-surface-variant hover:bg-mint hover:text-on-mint hover:border-mint'
      }`}
    >
      <span
        aria-hidden="true"
        className={`w-1.5 h-1.5 rounded-full ${
          hasAvail ? 'bg-on-tangerine animate-pulse' : 'bg-light-primary'
        }`}
      />
      <span className="tabular-nums">{label}</span>
    </button>
  );
}

const CATEGORY_BADGE: Record<'new' | 'improved' | 'fixed', { label: string; className: string }> = {
  new: {
    label: 'Baru',
    className: 'bg-mint text-on-mint',
  },
  improved: {
    label: 'Peningkatan',
    className: 'bg-butter text-on-butter',
  },
  fixed: {
    label: 'Perbaikan',
    className: 'bg-blush text-on-blush',
  },
};

function WhatsNewModal({
  updater,
  notes,
  loadingRemote,
  onRefreshNotes,
}: {
  updater: AppUpdateState;
  notes: ReleaseNoteEntry[];
  loadingRemote: boolean;
  onRefreshNotes: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const preferredVersion = normalizeVersion(
    updater.update?.version ?? updater.webLatest?.version ?? updater.version ?? notes[0]?.version ?? '',
  );
  const [selectedVersion, setSelectedVersion] = useState(preferredVersion);

  useEffect(() => {
    setSelectedVersion(preferredVersion);
  }, [preferredVersion]);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    el.showModal();
    closeBtn.current?.focus();

    let pressedOutside = false;
    const isOutside = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };
    const onPointerDown = (event: PointerEvent) => {
      pressedOutside = isOutside(event);
    };
    const onPointerUp = (event: PointerEvent) => {
      if (pressedOutside && isOutside(event)) {
        el.close();
      }
      pressedOutside = false;
    };

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      el.addEventListener('pointerdown', onPointerDown);
      el.addEventListener('pointerup', onPointerUp);
    }
    return () => {
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('pointerup', onPointerUp);
      if (el.open) el.close();
    };
  }, []);

  const activeEntry =
    notes.find((entry) => entry.version === selectedVersion) ?? notes[0] ?? RELEASE_NOTES[0];

  return (
    <dialog
      ref={dialog}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="whats-new-title"
      onClose={() => updater.setWhatsNewOpen(false)}
      className="m-auto max-h-[85dvh] w-[min(94vw,560px)] overflow-hidden rounded-xl border border-light-outline-variant bg-cream p-0 text-on-cream shadow-2xl backdrop:bg-on-cream/45"
    >
      <div className="flex max-h-[85dvh] flex-col">
        <header className="flex items-start justify-between gap-3 border-b border-light-outline-variant bg-light-surface-container-low px-5 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Sparkles size={17} className="shrink-0 text-light-primary" aria-hidden="true" />
              <h1 id="whats-new-title" className="font-headline text-headline-md text-light-on-surface">
                Apa yang Baru di Komodoro
              </h1>
            </div>
            <p className="mt-1 font-body text-label-sm text-light-on-surface-variant">
              Terpasang: <span className="font-label text-light-on-surface">v{updater.version || '…'}</span>
              {updater.update ?? updater.webLatest ? (
                <span className="ml-2 font-label text-light-tertiary">
                  · Update v{(updater.update ?? updater.webLatest)!.version} tersedia
                </span>
              ) : (
                <span className="ml-2 text-light-primary">· Versi terbaru</span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={loadingRemote}
              onClick={onRefreshNotes}
              title="Muat ulang catatan rilis dari GitHub"
              aria-label="Muat ulang catatan rilis"
              className="cursor-pointer rounded-full p-2 text-light-on-surface-variant hover:bg-mint hover:text-on-mint disabled:opacity-50"
            >
              <RefreshCw size={14} className={loadingRemote ? 'animate-spin' : ''} aria-hidden="true" />
            </button>
            <button
              ref={closeBtn}
              type="button"
              aria-label="Tutup Apa yang Baru"
              onClick={() => updater.setWhatsNewOpen(false)}
              className="cursor-pointer rounded-full p-2 text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        </header>

        <nav
          aria-label="Versi rilis"
          className="flex items-center gap-1.5 overflow-x-auto border-b border-light-outline-variant bg-light-surface-container/60 px-5 py-2.5"
        >
          {notes.map((entry) => {
            const isSelected = entry.version === activeEntry.version;
            const isCurrent = entry.version === normalizeVersion(updater.version || '');
            const isAvailable =
              Boolean(updater.update ?? updater.webLatest) &&
              entry.version === normalizeVersion((updater.update ?? updater.webLatest)?.version ?? '');
            return (
              <button
                key={entry.version}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedVersion(entry.version)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 font-label text-label-sm transition-colors ${
                  isSelected
                    ? 'border-light-primary bg-light-primary text-light-on-primary'
                    : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-butter hover:text-on-butter'
                }`}
              >
                <span>v{entry.version}</span>
                {isAvailable && (
                  <span className="rounded-full bg-tangerine px-1.5 py-0.2 font-body text-[10px] font-semibold text-on-tangerine">
                    Baru
                  </span>
                )}
                {!isAvailable && isCurrent && (
                  <span className="rounded-full bg-mint px-1.5 py-0.2 font-body text-[10px] font-semibold text-on-mint">
                    Aktif
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {activeEntry && (
            <>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-headline text-title-md text-light-on-surface">
                    v{activeEntry.version} — {activeEntry.title}
                  </h2>
                  {activeEntry.date && (
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      {activeEntry.date}
                    </span>
                  )}
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {activeEntry.summary}
                </p>
              </div>

              <ul className="space-y-2.5">
                {activeEntry.items.map((item, idx) => {
                  const badge = CATEGORY_BADGE[item.category];
                  return (
                    <li
                      key={`${activeEntry.version}-${idx}`}
                      className="flex items-start gap-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 text-body-md"
                    >
                      <span
                        className={`mt-0.5 shrink-0 rounded-full px-2 py-0.5 font-label text-[10px] font-semibold ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                      <span className="min-w-0 leading-relaxed text-light-on-surface">{item.text}</span>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>

        <footer className="flex items-center justify-between gap-2 border-t border-light-outline-variant bg-light-surface-container-low px-5 py-3">
          <span className="font-label text-label-sm text-light-on-surface-variant truncate">
            {updater.status || `Komodoro v${updater.version || '…'}`}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            {updater.update && (
              <button
                type="button"
                disabled={updater.busy}
                onClick={() => {
                  updater.setWhatsNewOpen(false);
                  void updater.install();
                }}
                className="cursor-pointer rounded-full bg-light-primary px-4 py-1.5 font-body text-label-sm font-semibold text-light-on-primary hover:bg-cobalt hover:text-on-cobalt disabled:opacity-50"
              >
                {updater.busy ? 'Memperbarui…' : `Pasang v${updater.update.version}`}
              </button>
            )}
            <button
              type="button"
              onClick={() => updater.setWhatsNewOpen(false)}
              className="cursor-pointer rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-1.5 font-body text-label-sm font-medium text-light-on-surface hover:bg-light-surface-container"
            >
              Tutup
            </button>
          </div>
        </footer>
      </div>
    </dialog>
  );
}

export function UpdateDialog({ updater }: { updater: AppUpdateState }) {
  const [remoteReleases, setRemoteReleases] = useState<GitHubReleasePayload[]>([]);
  const [loadingNotes, setLoadingNotes] = useState(false);

  const loadRemoteNotes = useCallback(() => {
    setLoadingNotes(true);
    const fetcher = updater.desktop
      ? invoke<GitHubReleasePayload[]>('fetch_release_notes')
      : fetchGitHubReleasesBrowser();
    void fetcher
      .then((list) => {
        if (Array.isArray(list)) setRemoteReleases(list);
      })
      .catch(() => {})
      .finally(() => setLoadingNotes(false));
  }, [updater.desktop]);

  useEffect(() => {
    if (updater.open || updater.whatsNewOpen) {
      loadRemoteNotes();
    }
  }, [updater.open, updater.whatsNewOpen, loadRemoteNotes]);

  const notes = useMemo(() => {
    const mergedRemote = [...remoteReleases];
    const avail = updater.update ?? updater.webLatest;
    if (avail) {
      const updateTag = `v${normalizeVersion(avail.version)}`;
      if (
        !mergedRemote.some(
          (item) => normalizeVersion(item.tag ?? '') === normalizeVersion(updateTag),
        )
      ) {
        mergedRemote.unshift({
          tag: updateTag,
          name: `Komodoro ${updateTag}`,
          body: avail.body ?? '',
          publishedAt: avail.date,
        });
      }
    }
    return mergeReleaseNotes(mergedRemote, updater.version);
  }, [remoteReleases, updater.update, updater.webLatest, updater.version]);

  const highlightEntry = useMemo(() => {
    const target = normalizeVersion(
      updater.update?.version ?? updater.webLatest?.version ?? updater.version ?? '',
    );
    return notes.find((entry) => entry.version === target) ?? notes[0];
  }, [notes, updater.update, updater.webLatest, updater.version]);

  const hasAvailUpdate = Boolean(updater.update ?? updater.webLatest);
  const availVersion = (updater.update ?? updater.webLatest)?.version;

  return (
    <>
      {updater.open && (
        <div
          id="update-popover"
          role="status"
          className="fixed bottom-11 right-4 z-[100] w-80 rounded-xl border border-light-outline-variant bg-cream p-4 text-on-cream shadow-xl"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-headline text-title-md text-light-on-surface">
              Komodoro v{updater.version || '…'}
            </p>
            <span
              className={`rounded-full px-2.5 py-0.5 font-label text-[10px] font-semibold ${
                hasAvailUpdate
                  ? 'bg-tangerine text-on-tangerine'
                  : 'bg-mint text-on-mint'
              }`}
            >
              {hasAvailUpdate ? `v${availVersion} tersedia` : 'Terbaru'}
            </span>
          </div>

          <p className="mt-1.5 break-words font-body text-label-sm text-light-on-surface-variant">
            {updater.status}
          </p>

          {highlightEntry && (
            <div className="mt-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-low px-3 py-2">
              <p className="font-title text-label-sm font-semibold text-light-on-surface">
                v{highlightEntry.version} · {highlightEntry.title}
              </p>
              <p className="mt-0.5 line-clamp-2 font-body text-[11px] text-light-on-surface-variant">
                {highlightEntry.summary}
              </p>
            </div>
          )}

          <div className="mt-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                updater.setOpen(false);
                updater.setWhatsNewOpen(true);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-butter px-3 py-1.5 font-body text-label-sm font-semibold text-on-butter hover:bg-tangerine hover:text-on-tangerine transition-colors"
            >
              <Sparkles size={12} aria-hidden="true" />
              <span>Apa yang baru?</span>
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => updater.setOpen(false)}
                className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-body text-label-sm text-light-on-surface hover:bg-light-surface-container cursor-pointer"
              >
                Tutup
              </button>
              {updater.update && (
                <button
                  type="button"
                  disabled={updater.busy}
                  onClick={() => void updater.install()}
                  className="rounded-full bg-light-primary px-3 py-1.5 font-body text-label-sm font-semibold text-light-on-primary hover:bg-cobalt hover:text-on-cobalt cursor-pointer disabled:opacity-50"
                >
                  {updater.busy ? 'Memperbarui…' : 'Pasang & Restart'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {updater.whatsNewOpen && (
        <WhatsNewModal
          updater={updater}
          notes={notes}
          loadingRemote={loadingNotes}
          onRefreshNotes={loadRemoteNotes}
        />
      )}
    </>
  );
}

export function UpdateNotice() {
  const updater = useAppUpdate();
  return (
    <>
      <UpdateStatusButton updater={updater} />
      <UpdateDialog updater={updater} />
    </>
  );
}
