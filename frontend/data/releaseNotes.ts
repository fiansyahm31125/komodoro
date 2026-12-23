export interface ReleaseNoteItem {
  category: 'new' | 'improved' | 'fixed';
  text: string;
}

export interface ReleaseNoteEntry {
  version: string;
  title: string;
  date?: string;
  summary: string;
  url?: string;
  items: ReleaseNoteItem[];
}

export const RELEASE_NOTES: ReleaseNoteEntry[] = [
  {
    version: '0.1.21',
    title: 'Auto Popup Saat Timer Selesai di Background',
    date: '2026-12-23',
    summary:
      'Jendela Komodoro kini otomatis muncul kembali ke depan saat timer mencapai 00:00 (ganti sesi), meski sedang di-minimize atau disembunyikan ke system tray.',
    items: [
      {
        category: 'new',
        text: 'Menambahkan auto popup (restore, tampil, fokus, dan sorot taskbar) saat sesi fokus atau istirahat berakhir ketika aplikasi berjalan di background.',
      },
    ],
  },
  {
    version: '0.1.20',
    title: 'Pengatur Volume & 10 Stasiun Radio Lo-Fi di Mode Mini',
    date: '2026-12-21',
    summary:
      'Volume Radio Lo-Fi di Mode Mini kini dapat diatur dengan slider persentase yang tersimpan otomatis, dan koleksi lagu diperbanyak menjadi 10 stasiun.',
    items: [
      {
        category: 'new',
        text: 'Menambahkan slider volume (0%–100%) dengan indikator persentase dan ikon volume dinamis pada pemutar Radio Lo-Fi di Mode Mini.',
      },
      {
        category: 'new',
        text: 'Memperbanyak koleksi Radio Lo-Fi dari 4 menjadi 10 stasiun (Sunset Balcony, Neon Subway, Quiet Library, Warm Vinyl, Coastal Breeze, Starlight Attic).',
      },
      {
        category: 'improved',
        text: 'Pengaturan volume Radio Lo-Fi kini tersimpan otomatis di perangkat sehingga tidak reset saat aplikasi dibuka kembali.',
      },
    ],
  },
  {
    version: '0.1.19',
    title: 'Pemutar Radio Lo-Fi di Bagian Bawah Mode Mini',
    date: '2026-12-21',
    summary:
      'Bagian bawah Mode Mini kini dilengkapi pemutar Radio Lo-Fi offline dengan beberapa stasiun yang dapat diputar, dijeda, dibisukan, dan diganti salurannya.',
    items: [
      {
        category: 'new',
        text: 'Menambahkan mesin audio Radio Lo-Fi offline (88.5 FM Rainy Rhodes, 92.3 FM Midnight Café, 96.8 FM Tokyo Lo-Fi, 101.4 FM Forest Study) dengan akord hangat, vinyl crackle, dan beat santai.',
      },
      {
        category: 'new',
        text: 'Menambahkan bar pemutar Radio Lo-Fi di bagian bawah Mode Mini lengkap dengan tombol Play/Pause, ganti stasiun sebelumnya/berikutnya, dan Mute/Unmute.',
      },
    ],
  },
  {
    version: '0.1.18',
    title: 'Tombol Minimize Mode Mini & Berjalan di Background (System Tray)',
    date: '2026-12-16',
    summary:
      'Mode Mini kini memiliki tombol Minimize, dan aplikasi tetap berjalan di background melalui ikon System Tray saat jendela ditutup.',
    items: [
      {
        category: 'new',
        text: 'Menambahkan System Tray (klik kiri untuk menampilkan kembali jendela, klik kanan untuk Tampilkan Komodoro / Keluar) sehingga menutup jendela hanya menyembunyikan aplikasi ke background.',
      },
      {
        category: 'fixed',
        text: 'Menambahkan tombol Minimize pada jendela Mode Mini.',
      },
    ],
  },
  {
    version: '0.1.17',
    title: 'Footer Tetap Terkunci di Bawah Saat Scroll',
    date: '2026-12-15',
    summary:
      'Footer aplikasi (tombol status versi dan cek pembaruan) kini tetap diam di bagian bawah layar dan tidak ikut ter-scroll.',
    items: [
      {
        category: 'fixed',
        text: 'Memindahkan footer UpdateNotice ke luar kontainer scroll utama dan menatanya sebagai bar bawah tetap (fixed footer) agar selalu terlihat saat menggulir.',
      },
    ],
  },
  {
    version: '0.1.16',
    title: 'Titlebar Tetap Terkunci di Atas Saat Scroll',
    date: '2026-12-15',
    summary:
      'Header titlebar desktop (tombol Minimize, Maximize/Restore, Exit, MINI, dan PIN) kini tetap diam di atas dan tidak ikut ter-scroll.',
    items: [
      {
        category: 'fixed',
        text: 'Memindahkan area scroll ke kontainer konten utama sehingga bar kontrol jendela (Minimize, Maximize, Close, MINI, PIN) selalu tetap di atas saat menggulir antrean tugas.',
      },
    ],
  },
  {
    version: '0.1.15',
    title: 'Tampilan Game Full Icon Tanpa Teks',
    date: '2026-12-14',
    summary:
      'Kedua mini-game (Tebas Buah & Ular Tangga) kini tampil 100% berbasis ikon tanpa tulisan kata-kata.',
    items: [
      {
        category: 'improved',
        text: 'Seluruh tombol, status giliran, indikator skor/langkah, dan layar mulai/akhir pada kedua mini-game menggunakan tampilan full icon yang bersih dan ringkas.',
      },
    ],
  },
  {
    version: '0.1.14',
    title: 'Mini-Game Papan Ular Tangga Persisten',
    date: '2026-12-14',
    summary:
      'Menambahkan mini-game Ular Tangga offline dengan ikon logo ringkas dan penyimpanan posisi otomatis sehingga permainan bisa dilanjutkan kapan saja saat istirahat.',
    items: [
      {
        category: 'new',
        text: 'Mini-game papan Ular Tangga 10×10 lengkap dengan animasi dadu, langkah bidak, mode lawan Bot / 2 Pemain, dan efek suara offline.',
      },
      {
        category: 'new',
        text: 'Progres papan, giliran, skor menang, dan posisi terakhir tersimpan otomatis agar bisa langsung dilanjutkan pada jeda istirahat berikutnya.',
      },
    ],
  },
  {
    version: '0.1.13',
    title: 'Indikator Sinyal & Latency Real-Time di Mode Mini',
    date: '2026-12-14',
    summary:
      'Teks Fokus bebas di Mode Mini diganti dengan monitor latency jaringan real-time lengkap dengan ikon sinyal hijau/kuning/merah.',
    items: [
      {
        category: 'new',
        text: 'Monitor latency real-time (ms) di Mode Mini via TCP ping ringan di backend Rust setiap 4 detik.',
      },
      {
        category: 'improved',
        text: 'Warna ikon sinyal & angka latency otomatis berubah: Hijau (≤ 80 ms lancar), Kuning (81–180 ms sedang), dan Merah (> 180 ms buruk atau Offline).',
      },
    ],
  },
  {
    version: '0.1.12',
    title: 'Tampilan Mini-Game Lebih Minimalis',
    date: '2026-12-09',
    summary: 'Menghapus tulisan Fruit Ninja pada header dan layar awal mini-game agar tampilan lebih bersih.',
    items: [
      {
        category: 'improved',
        text: 'Menghapus teks judul Fruit Ninja pada layar awal dan header mini-game.',
      },
    ],
  },
  {
    version: '0.1.11',
    title: 'Repo Rilis Publik Khusus (komodoro-releases)',
    date: '2026-12-09',
    summary:
      'Auto-updater dan catatan rilis kini diarahkan ke repository rilis publik khusus fiansyahm31125/komodoro-releases.',
    items: [
      {
        category: 'improved',
        text: 'Endpoint auto-updater, catatan rilis, dan workflow GitHub Actions kini mempublikasikan installer serta latest.json ke repo publik fiansyahm31125/komodoro-releases.',
      },
    ],
  },
  {
    version: '0.1.10',
    title: 'Mode Mini ala MP3 Player (264×96)',
    date: '2026-12-08',
    summary:
      'Kini Komodoro bisa diperkecil menjadi kotak melayang ringkas seukuran MP3 player dengan tombol Play/Pause, Reset, Skip, dan progress bar tipis.',
    items: [
      {
        category: 'new',
        text: 'Mode Mini (264×96 px) yang bisa diaktifkan lewat tombol MINI di bar atas atau shortcut keyboard M, lengkap dengan kontrol transport ala MP3 player dan area drag bebas.',
      },
      {
        category: 'improved',
        text: 'Keluar dari Mode Mini langsung mengembalikan jendela ke ukuran normal sebelumnya tanpa menimpa pengaturan ukuran jendela pengguna.',
      },
    ],
  },
  {
    version: '0.1.9',
    title: 'Notifikasi Pengingat Bot Telegram',
    date: '2026-12-08',
    summary:
      'Kini Komodoro bisa mengirim pesan pengingat otomatis ke Telegram HP saat waktu istirahat habis atau sesi fokus selesai.',
    items: [
      {
        category: 'new',
        text: 'Pengaturan Bot Telegram di Pengaturan Timer (Bot Token, Chat ID, tombol Tes Kirim, serta opsi aktifkan pengingat saat istirahat habis dan saat fokus selesai).',
      },
      {
        category: 'improved',
        text: 'Pengiriman pesan berjalan via backend Rust secara asinkron tanpa mengganggu timer dan tetap aman saat sedang offline.',
      },
    ],
  },
  {
    version: '0.1.8',
    title: 'Pengaturan Tampilan & Tema (Light/Dark + 12 Style)',
    date: '2026-12-08',
    summary:
      'Menambahkan sistem tema seperti PostDove dengan mode Light/Dark serta 12 pilihan style visual dan pratinjau langsung di Pengaturan.',
    items: [
      {
        category: 'new',
        text: 'Mode warna Light dan Dark dengan pratinjau langsung saat dipilih di Pengaturan Timer.',
      },
      {
        category: 'new',
        text: '12 pilihan style visual: Komodoro, Minimalism, Liquid Glass, Material You, Terminal, Hand-drawn, Y2K Chrome, Bauhaus, Pixel Art, Aurora Gradient, Vaporwave, dan Manga.',
      },
    ],
  },
  {
    version: '0.1.7',
    title: 'Pengaturan Suara Alarm & Volume Countdown',
    date: '2026-12-08',
    summary:
      'Kini bisa memilih 5 nada alarm offline (Lonceng Hangat, Bel Zen Dojo, Digital Klasik, Alarm Radar, Nada Lo-Fi) lengkap dengan tes suara dan pengaturan volume saat countdown selesai.',
    items: [
      {
        category: 'new',
        text: 'Pilihan 5 preset audio alarm offline di Pengaturan Timer yang otomatis diputar ketika countdown fokus atau istirahat mencapai 00:00.',
      },
      {
        category: 'new',
        text: 'Tombol Tes Suara dan slider Volume Alarm (20%–100%) yang langsung tersimpan lokal.',
      },
    ],
  },
  {
    version: '0.1.6',
    title: 'Mode Melayang Always-On-Top & Proteksi Data Saat Update',
    date: '2026-12-08',
    summary:
      'Komodoro kini selalu melayang di atas aplikasi lain (dengan tombol PIN di titlebar) dan melindungi seluruh data Pomodoro dengan backup otomatis saat update.',
    items: [
      {
        category: 'new',
        text: 'Mode Always-On-Top aktif otomatis agar Komodoro tetap melayang di atas aplikasi lain, lengkap dengan tombol PIN/UNPIN di bar atas desktop.',
      },
      {
        category: 'improved',
        text: 'Backup otomatis (komodoro_state.backup.json & pre-update snapshot) serta recovery fallback memastikan seluruh tugas, statistik, log sesi, dan rekor Fruit Ninja tidak pernah terhapus saat update aplikasi.',
      },
    ],
  },
  {
    version: '0.1.5',
    title: 'Fruit Ninja Khusus Rehat 5 Menit & Tampilan Lebih Bersih',
    date: '2026-12-08',
    summary:
      'Ikon Fruit Ninja kini hanya muncul saat mode Istirahat Pendek 5m aktif dan layar awal game lebih ringkas tanpa teks keterangan.',
    items: [
      {
        category: 'improved',
        text: 'Ikon mini-game Fruit Ninja hanya tampil saat mode Istirahat Pendek 5 menit diaktifkan, dan otomatis menutup saat kembali ke sesi Fokus.',
      },
      {
        category: 'improved',
        text: 'Tampilan awal Fruit Ninja kini lebih bersih tanpa teks keterangan panjang.',
      },
    ],
  },
  {
    version: '0.1.4',
    title: 'Mini-Game Komodoro Fruit Ninja Offline',
    date: '2026-12-08',
    summary:
      'Tambahan mini-game Fruit Ninja 60 FPS lengkap dengan aset grafis buatan Gemini (papan kayu dojo, semangka, jeruk, apel hijau, mangga) untuk hiburan saat jeda istirahat.',
    items: [
      {
        category: 'new',
        text: 'Mini-game Komodoro Fruit Ninja yang dapat dibuka kapan saja lewat tombol pedang di header (sambil tetap memantau countdown Pomodoro di pojok atas).',
      },
      {
        category: 'new',
        text: 'Aset grafis offline buatan Gemini (dojo kayu + 4 sprite buah transparan), efek tebasan katana bercahaya, buah terbelah dua, cipratan jus, bom dengan sumbu menyala, combo, suara Web Audio, dan skor tertinggi yang tersimpan lokal.',
      },
    ],
  },
  {
    version: '0.1.3',
    title: 'Tema Programmer & Log Sesi Bersih',
    date: '2026-12-08',
    summary:
      'Menghapus log sesi dummy bawaan dan mengganti contoh antrean tugas dengan tema workflow programmer.',
    items: [
      {
        category: 'improved',
        text: 'Log Sesi Terakhir kini dimulai dalam keadaan bersih dan hanya mencatat sesi fokus nyata yang kamu selesaikan.',
      },
      {
        category: 'improved',
        text: 'Contoh antrean tugas bawaan diganti ke tema programmer (implementasi & refactor, review PR & unit test, bug fix & optimasi, lint & type check).',
      },
    ],
  },
  {
    version: '0.1.2',
    title: 'Mode Ringkas Seukuran Kalkulator (360×560)',
    date: '2026-12-08',
    summary:
      'Ukuran default dan restore Komodoro kini ringkas seukuran Windows Calculator (360×560) dengan tata letak responsif Timer di bagian atas.',
    items: [
      {
        category: 'improved',
        text: 'Ukuran jendela default dan saat unmaximize kini 360×560 (min 320×460) agar nyaman ditaruh di samping editor atau browser, dan tetap melebar penuh saat maximize.',
      },
      {
        category: 'improved',
        text: 'Tata letak mode ringkas menampilkan header 1 baris, Timer Pomodoro di paling atas, dan 3 kartu statistik sejajar tanpa horizontal overflow.',
      },
    ],
  },
  {
    version: '0.1.1',
    title: 'Ukuran Jendela Proper & Auto-Fit Monitor',
    date: '2026-12-08',
    summary:
      'Ukuran jendela kini otomatis menyesuaikan work area monitor saat dibuka maupun saat keluar dari mode maximize (restore).',
    items: [
      {
        category: 'fixed',
        text: 'Perbaikan ukuran jendela saat restore/unmaximize agar kembali ke ukuran proper dan terpusat di layar (tidak kebesaran).',
      },
      {
        category: 'improved',
        text: 'Ukuran jendela otomatis menyesuaikan resolusi dan skala DPI monitor (auto-fit) serta menyimpan ukuran kustom pengguna secara lokal.',
      },
    ],
  },
  {
    version: '0.1.0',
    title: 'Rilis Perdana Komodoro Offline',
    date: '2026-12-08',
    summary:
      'Ruang fokus Pomodoro desktop 100% offline dengan antrean tugas interaktif, statistik harian bento, dan auto-updater.',
    items: [
      {
        category: 'new',
        text: 'Timer Pomodoro drift-free (Fokus, Istirahat Pendek, Istirahat Panjang) dengan shortcut Spasi & R serta chime Web Audio offline.',
      },
      {
        category: 'new',
        text: 'Antrean Tugas interaktif dengan target sesi per tugas, penguncian tugas aktif, dan kalkulasi otomatis Estimasi Selesai.',
      },
      {
        category: 'new',
        text: 'Statistik harian (Sesi Hari Ini, Total Fokus, Runtutan) dan Log Sesi Terakhir yang tersimpan lokal secara atomik di perangkat.',
      },
      {
        category: 'new',
        text: 'Auto-updater desktop di pojok kanan bawah dengan pratinjau catatan rilis dan pembaruan satu klik.',
      },
    ],
  },
];

export interface GitHubReleasePayload {
  tag?: string;
  name?: string;
  body?: string;
  publishedAt?: string;
  url?: string;
}

export function normalizeVersion(tagOrVersion: string): string {
  return tagOrVersion.trim().replace(/^v/i, '');
}

export function parseGitHubRelease(rel: GitHubReleasePayload): ReleaseNoteEntry | null {
  const version = normalizeVersion(rel.tag ?? '');
  if (!version) return null;
  const embedded = RELEASE_NOTES.find((entry) => entry.version === version);
  const rawBody = (rel.body ?? '').trim();
  const parsedItems: ReleaseNoteItem[] = [];

  if (rawBody) {
    let currentCategory: ReleaseNoteItem['category'] = 'new';
    for (const rawLine of rawBody.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line) continue;
      if (/^#{1,4}\s*(fix|bug|perbaik)/i.test(line)) {
        currentCategory = 'fixed';
        continue;
      }
      if (/^#{1,4}\s*(improv|change|update|enhance|peningkat)/i.test(line)) {
        currentCategory = 'improved';
        continue;
      }
      if (/^#{1,4}\s*(new|feat|what|baru)/i.test(line)) {
        currentCategory = 'new';
        continue;
      }
      const bullet = line.match(/^[-*•]\s+(.+)$/);
      if (bullet) {
        parsedItems.push({
          category: currentCategory,
          text: bullet[1].replace(/\*\*/g, '').trim(),
        });
      }
    }
  }

  if (parsedItems.length > 0) {
    return {
      version,
      title: (rel.name ?? '').replace(/^Komodoro\s*/i, '').trim() || `Rilis v${version}`,
      date: rel.publishedAt ? rel.publishedAt.slice(0, 10) : embedded?.date,
      summary: embedded?.summary ?? parsedItems[0].text,
      url: rel.url || embedded?.url,
      items: parsedItems,
    };
  }

  if (embedded) {
    return {
      ...embedded,
      date: rel.publishedAt ? rel.publishedAt.slice(0, 10) : embedded.date,
      url: rel.url || embedded.url,
    };
  }

  return rawBody
    ? {
        version,
        title: (rel.name ?? '').trim() || `Rilis v${version}`,
        date: rel.publishedAt ? rel.publishedAt.slice(0, 10) : undefined,
        summary: rawBody.split(/\r?\n/)[0]?.slice(0, 140) || `Komodoro v${version}`,
        url: rel.url,
        items: [{ category: 'new', text: rawBody }],
      }
    : null;
}

export function mergeReleaseNotes(
  remote: GitHubReleasePayload[],
  currentVersion?: string,
): ReleaseNoteEntry[] {
  const byVersion = new Map<string, ReleaseNoteEntry>();
  for (const entry of RELEASE_NOTES) {
    byVersion.set(entry.version, entry);
  }
  for (const rel of remote) {
    const parsed = parseGitHubRelease(rel);
    if (parsed) {
      const existing = byVersion.get(parsed.version);
      if (!existing || parsed.items.length >= existing.items.length) {
        byVersion.set(parsed.version, parsed);
      }
    }
  }
  const cleanCurrent = currentVersion ? normalizeVersion(currentVersion) : '';
  return [...byVersion.values()].sort((a, b) => {
    if (a.version === cleanCurrent && b.version !== cleanCurrent) return -1;
    if (b.version === cleanCurrent && a.version !== cleanCurrent) return 1;
    return b.version.localeCompare(a.version, undefined, { numeric: true });
  });
}
