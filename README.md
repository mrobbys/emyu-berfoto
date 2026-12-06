# EMYU BERFOTO

Aplikasi web photo booth bertema Manchester United yang berjalan 100% di sisi klien (_client-side_) tanpa backend. Pengguna dapat memilih perangkat kamera, memilih frame 2 pose, memotret dengan hitung mundur dan efek suara, menerapkan filter warna, lalu mengunduh hasil foto berformat `.jpg` pada resolusi native `1200 x 1800 px`.

**Demo Langsung:** [https://emyu-berfoto.mrobbys.my.id](https://emyu-berfoto.mrobbys.my.id)

## Fitur Utama

- Mengelola 5 layar (Layar Awal, Setting Kamera, Pilih Frame, Sesi Foto, dan Hasil Foto) dalam satu halaman lewat state `activeTab` di `src/app.tsx` tanpa router eksternal.
- Mendeteksi daftar perangkat kamera (`videoinput`), menampilkan pratinjau langsung, dan menyinkronkan pengaturan `Mirror` (`ON` / `OFF`) antara Setting Kamera dan Sesi Foto.
- Menyediakan 2 frame PNG transparan bertema Manchester United (`Old Trafford Matchday` dan `Champions Red & Gold`) dengan 2 slot foto per frame dan penghitung jumlah frame otomatis di header.
- Mendukung hitung mundur `3`, `5`, atau `10` detik, efek suara _beep_ dan _shutter_, kilatan layar (_flash overlay_), pembatalan saat hitung mundur berjalan, serta `Retake 1`, `Retake 2`, dan `Foto Ulang Semua`.
- Menyediakan filter `Normal` dan `Hitam Putih` (hanya mengubah warna foto sehingga warna frame tetap utuh) serta ekspor `.jpg` berukuran `1200 x 1800 px` dengan nama berkas `emyu-berfoto-YYYYMMDD-HHmm.jpg`.
- Menampilkan tombol `Layar Penuh` / `Keluar Layar Penuh` di Layar Awal hanya pada browser yang mendukung Fullscreen API dan menyembunyikannya otomatis jika tidak didukung.

## Tech Stack dan Package

### Inti dan Styling

| Teknologi / Package                 | Versi (`package.json`) | Peran                                                                                          |
| ----------------------------------- | ---------------------- | ---------------------------------------------------------------------------------------------- |
| `react` & `react-dom`               | `^19.3.1`              | Pustaka UI utama                                                                               |
| `typescript`                        | `~7.0.2`               | Pemeriksaan tipe statis ketat                                                                  |
| `vite`                              | `^8.4.0`               | Dev server dan bundler produksi                                                                |
| `@vitejs/plugin-react`              | `^6.3.0`               | Integrasi React untuk Vite                                                                     |
| `babel-plugin-react-compiler`       | `^1.0.0`               | Optimasi otomatis React Compiler (`@babel/core` `^7.29.13`, `@rolldown/plugin-babel` `^0.3.1`) |
| `tailwindcss` & `@tailwindcss/vite` | `^4.3.5`               | Framework CSS utility-first v4 dengan token desain RawBlock di `src/index.css`                 |

### Dependencies Aplikasi

| Package        | Versi (`package.json`) | Kegunaan di Proyek                                                                          |
| -------------- | ---------------------- | ------------------------------------------------------------------------------------------- |
| `react-webcam` | `^7.2.0`               | Menampilkan aliran video kamera dan memilih perangkat lewat `videoConstraints`              |
| `lucide-react` | `^1.83.0`              | Kumpulan ikon antarmuka (`Camera`, `ArrowLeft`, `Download`, `Maximize2`, `Minimize2`, dll.) |
| `use-sound`    | `^5.0.0`               | Memutar efek audio hitung mundur (`beep.wav`) dan jepretan kamera (`shutter.wav`)           |

### Tooling dan Pengembangan

| Package            | Versi (`package.json`) | Kegunaan                                                                                            |
| ------------------ | ---------------------- | --------------------------------------------------------------------------------------------------- |
| `oxlint`           | `^1.94.0`              | Linter cepat untuk aturan React, TypeScript, dan Oxc (`.oxlintrc.json`)                             |
| `oxfmt`            | `^0.80.0`              | Formatter otomatis kode dan urutan kelas Tailwind CSS v4 (`.oxfmtrc.json`)                          |
| `@vitejs/devtools` | `^0.8.3`               | DevTools Vite dan Rolldown saat pengembangan (`@vitejs/devtools-vite`, `@vitejs/devtools-rolldown`) |
| `pnpm`             | Paket manajer          | Pengelolaan dependensi dan eksekusi skrip proyek                                                    |

## Struktur Direktori

```text
emyu-berfoto/
├── .design/
│   └── DESIGN.md                         # Spesifikasi sistem desain RawBlock (warna, border, tipografi)
├── docs/
│   ├── brief.md                          # Ringkasan ruang lingkup MVP dan daftar fitur
│   ├── web_photobooth_mvp_blueprint.md   # Dokumen konsep awal aplikasi
│   ├── design/
│   │   └── layout-spec.md                # Spesifikasi tata letak 5 layar (Desktop & Mobile) dan koordinat slot
│   └── superpowers/
│       ├── specs/                        # Dokumen desain teknis per tahap pengembangan
│       └── plans/                        # Rencana implementasi per tahap pengembangan
├── public/
│   ├── favicon.png                       # Ikon tab browser (crest Manchester United)
│   ├── frames/
│   │   ├── frame-1.png                   # Master overlay PNG transparan frame 1 (1200 x 1800 px)
│   │   ├── frame-2.png                   # Master overlay PNG transparan frame 2 (1200 x 1800 px)
│   │   └── previews/
│   │       ├── frame-1.webp              # Preview WebP transparan frame 1 (720 x 1080 px) untuk Pilih Frame & Sesi Foto
│   │       └── frame-2.webp              # Preview WebP transparan frame 2 (720 x 1080 px) untuk Pilih Frame & Sesi Foto
│   └── sounds/
│       ├── beep.wav                      # Efek suara hitung mundur per detik
│       └── shutter.wav                   # Efek suara jepretan kamera
├── src/
│   ├── assets/
│   │   └── logo-emyu.png                 # Logo utama yang ditampilkan pada Layar Awal
│   ├── components/
│   │   ├── app-header.tsx                # Header konsisten (judul, subjudul opsional, slot aksi kiri/kanan)
│   │   ├── button.tsx                    # Komponen tombol primitif (.rb-btn) dengan variant dan size
│   │   ├── camera-settings-screen.tsx    # Layar 2: Pratinjau kamera, daftar perangkat, dan kontrol Mirror
│   │   ├── capture-screen.tsx            # Layar 4: Sesi foto, countdown, retake slot, dan pratinjau frame
│   │   ├── flash-overlay.tsx             # Lapisan efek kilatan putih saat foto diambil
│   │   ├── frame-preview.tsx             # Komposisi 2 lapis (slot foto di z-1 dan overlay PNG frame di z-2)
│   │   ├── result-screen.tsx             # Layar 5: Pratinjau akhir, filter warna, dan ekspor JPG 1200 x 1800 px
│   │   ├── screen-layout.tsx             # Pembungkus tata letak bersama untuk seluruh 5 layar
│   │   ├── select-frame-screen.tsx       # Layar 3: Grid pemilihan frame (radio group) dan tombol lanjut
│   │   ├── start-screen.tsx              # Layar 1: Logo, status kamera, Mulai Berfoto, Setting Kamera, Layar Penuh
│   │   └── toggle-chip.tsx               # Komponen tombol pilihan aktif/nonaktif (.rb-chip) dengan aria-pressed
│   ├── constants/
│   │   └── frames.ts                     # Konstanta dimensi frame native, koordinat slot, dan daftar array FRAMES
│   ├── hooks/
│   │   ├── use-camera-devices.ts         # Pengecekan izin kamera, enumerasi perangkat, dan error runtime kamera
│   │   ├── use-capture-sequence.ts       # State machine hitung mundur, jeda antar pose, audio, dan flash
│   │   └── use-fullscreen.ts             # Deteksi dukungan Fullscreen API, toggle layar penuh, dan sinkronisasi state
│   ├── types/
│   │   └── photobooth.ts                 # Definisi tipe TypeScript global (ActiveTab, FrameConfig, FrameSlot, dll.)
│   ├── utils/
│   │   ├── camera-error.ts               # Pemetaan pesan error kamera ramah pengguna dalam Bahasa Indonesia
│   │   └── image.ts                      # Center-crop 4:3, komposisi Canvas 2D (1200 x 1800 px), filter B&W, dan simpan JPG
│   ├── app.tsx                           # Komponen root pengelola state global dan perpindahan 5 layar
│   ├── index.css                         # Token tema Tailwind v4 dan primitif kelas RawBlock (.rb-btn, .rb-chip, .rb-card)
│   └── main.tsx                          # Entry point React DOM
├── index.html                            # Dokumen HTML utama, pemuatan Google Fonts, dan Google Tag
├── package.json                          # Daftar dependensi dan skrip proyek
├── pnpm-lock.yaml                        # Lockfile dependensi pnpm
├── vite.config.ts                        # Konfigurasi Vite, Tailwind CSS v4, dan React Compiler
├── tsconfig.json                         # Referensi konfigurasi TypeScript root
├── tsconfig.app.json                     # Konfigurasi TypeScript kode aplikasi
├── tsconfig.node.json                    # Konfigurasi TypeScript skrip konfigurasi Node/Vite
├── .oxlintrc.json                        # Konfigurasi aturan linter oxlint
├── .oxfmtrc.json                         # Konfigurasi formatter oxfmt
└── AGENTS.md                             # Panduan arsitektur dan alur kerja pengembangan repositori
```

## Panduan Instalasi dan Menjalankan Proyek

### Prasyarat

- **Node.js** versi 20 atau lebih baru (proyek dikembangkan pada Node.js v24)
- **pnpm** (disarankan versi 10 atau lebih baru)
- Perangkat dengan kamera (webcam laptop atau kamera ponsel) untuk menguji alur foto penuh

### Langkah Instalasi

1. Clone repositori ini dan masuk ke direktori proyek:

```bash
git clone https://github.com/mrobbys/emyu-berfoto.git
cd emyu-berfoto
```

2. Pasang seluruh dependensi memakai `pnpm`:

```bash
pnpm install
```

3. Jalankan server pengembangan lokal:

```bash
pnpm dev
```

4. Buka URL lokal yang tampil di terminal (standar `http://localhost:5173`), lalu berikan izin kamera ketika browser memintanya.

### Daftar Perintah (`package.json`)

| Perintah         | Fungsi                                                                                |
| ---------------- | ------------------------------------------------------------------------------------- |
| `pnpm dev`       | Menjalankan server pengembangan Vite dengan HMR                                       |
| `pnpm build`     | Menjalankan pengecekan tipe (`tsc -b`) dan membuild bundle produksi ke folder `dist/` |
| `pnpm preview`   | Menjalankan pratinjau lokal dari hasil build `dist/`                                  |
| `pnpm lint`      | Menjalankan linter `oxlint` di seluruh file proyek                                    |
| `pnpm fmt`       | Memformat seluruh file proyek dengan `oxfmt`                                          |
| `pnpm fmt:check` | Memeriksa kepatuhan format tanpa mengubah file                                        |

## Catatan Privasi dan Dukungan Browser

- Seluruh tangkapan kamera, pemotongan gambar, penerapan filter Hitam Putih, dan pembuatan berkas `.jpg` diproses langsung di memori browser lewat HTML5 Canvas 2D API (100% _client-side_). Tidak ada foto yang diunggah atau disimpan ke server mana pun.
- API kamera (`navigator.mediaDevices.getUserMedia`) hanya diizinkan oleh browser saat aplikasi dibuka melalui `https://` atau `http://localhost`.
- Pada Desktop dan Android, tombol `Download Foto` langsung mengunduh berkas `.jpg` lewat Blob URL. Pada iPhone/iPad (Safari iOS dan Chrome iOS), tombol membuka Share Sheet native (`navigator.share`) agar pengguna dapat mengetuk **Simpan Gambar** langsung ke Galeri Foto, selain tetap mendukung tekan-tahan pada gambar pratinjau hasil.
- Tombol `Layar Penuh` di Layar Awal hanya dirender jika browser mendukung Fullscreen API (`document.fullscreenEnabled` / `webkitFullscreenEnabled`). Pada browser yang tidak mendukung seperti Safari di iPhone, tombol otomatis tidak ditampilkan.

## Pembuatan Aset Bawaan

Aset visual frame dan efek suara bawaan di folder `public/` dibuat dengan bantuan **Antigravity** menggunakan skrip **Python** terpisah di luar repositori (direktori kerja sementara saat pengembangan) sehingga repositori hanya menyimpan berkas aset final siap pakai:

- `public/frames/frame-1.png` (`Old Trafford Matchday`, `1200 x 1800 px` PNG RGBA) dibuat melalui kombinasi generasi latar belakang di Antigravity dan skrip komposisi **Python Pillow (`PIL`)** untuk menggabungkan aset crest/stiker, tipografi `Archivo Black` dan `Space Mono`, papan skor `Man Utd 3 - 1 Coventry`, efek _sticker outline_ serta _drop shadow_, dan pemotongan lubang transparan presisi pada koordinat slot `920 x 690 px`.
- `public/frames/frame-2.png` (`Champions Red & Gold`, `1200 x 1800 px` PNG RGBA) dibuat secara programatik lewat Antigravity dengan **Python Pillow (`PIL`)**, mencakup gradien latar _matte crimson_ ke marun, tekstur garis tipis (_pinstripe_), pola _halftone_ 45 derajat, komposisi aset stiker/emblem, dan pemotongan lubang transparan presisi pada koordinat slot `920 x 690 px`.
- `public/frames/previews/frame-1.webp` dan `frame-2.webp` (`720 x 1080 px`, WebP RGBA kualitas `86`) diturunkan langsung dari masing-masing master PNG memakai **Python Pillow (`Image.Resampling.LANCZOS`)** untuk mempercepat muat pratinjau di layar Pilih Frame dan Sesi Foto (~94% lebih kecil dari PNG asli) sambil tetap memakai PNG master pada Hasil Foto dan ekspor `.jpg`.
- `public/sounds/beep.wav` dan `public/sounds/shutter.wav` (16-bit PCM mono, `44100 Hz`) disintesis lewat Antigravity menggunakan skrip **Python** berbasis modul standar (`wave`, `struct`, `math`, `random`) untuk menghasilkan nada hitung mundur `880 Hz` (`120 ms`) dan simulasi suara rana kamera 2 tahap (`180 ms`).

## Cara Menambah Frame Baru

Untuk menambahkan frame baru agar otomatis tampil di halaman **Pilih Frame**, bekerja di **Sesi Foto**, dan dapat diekspor di **Hasil Foto**, ikuti spesifikasi aset dan konfigurasi data di bawah ini.

### 1. Spesifikasi Gambar Frame (`.png`)

Siapkan file desain frame Anda dengan ketentuan berikut:

| Parameter                      | Nilai Wajib / Rekomendasi                   | Penjelasan                                                                                                                                                                                                                                                                           |
| ------------------------------ | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Lokasi simpan**              | `public/frames/<nama-file>.png`             | Contoh: `public/frames/frame-3.png`. File di dalam `public/` otomatis dapat diakses melalui path `/frames/frame-3.png`.                                                                                                                                                              |
| **Preview ringan (opsional)**  | `public/frames/previews/<nama-file>.webp`   | Disarankan buat versi WebP RGBA `720 x 1080 px` (kualitas `86`) dari PNG master agar halaman Pilih Frame dan Sesi Foto cepat dimuat. Jika dikosongkan, aplikasi otomatis memakai `imageUrl` PNG.                                                                                     |
| **Format berkas**              | PNG transparan (RGBA 32-bit)                | Area tempat foto muncul **wajib benar-benar transparan** (_alpha_ `0%`), bukan kotak berwarna putih atau abu-abu. Di `FramePreview`, foto dirender pada lapisan `z-[1]` dan gambar frame PNG diletakkan di atasnya pada lapisan `z-[2]`.                                             |
| **Ukuran kanvas native**       | `1200 x 1800 px` (rasio `2:3`)              | `FramePreview` memakai `aspect-[2/3]` dan panggung ekspor `.jpg` merender tepat pada ukuran `nativeWidth x nativeHeight`. Menjaga ukuran `1200 x 1800 px` memastikan hasil tajam saat dicetak maupun dibagikan.                                                                      |
| **Jumlah lubang foto**         | Tepat **2 slot** (Pose 1 dan Pose 2)        | Tipe `FrameConfig.slots` saat ini berbentuk tuple `readonly [FrameSlot, FrameSlot]` yang dikunci untuk 2 pose.                                                                                                                                                                       |
| **Rasio dan ukuran slot foto** | Rasio **`4:3`**, standar **`920 x 690 px`** | Fungsi `captureVideoFrame` di `src/utils/image.ts` memotong tangkapan kamera dengan rasio `4:3` ke ukuran `920 x 690 px`. Jika membuat slot ukuran lain, pertahankan rasio `4:3` (misalnya `800 x 600 px` atau `960 x 720 px`) agar foto tidak banyak terpotong oleh `object-cover`. |

### 2. Ukuran dan Koordinat Slot Bawaan (`DEFAULT_FRAME_SLOTS`)

Frame bawaan (`frame-1.png` dan `frame-2.png`) memakai tata letak standar pada kanvas `1200 x 1800 px` berikut (titik koordinat `x = 0, y = 0` berada di pojok kiri atas kanvas):

- **Margin kiri dan kanan:** `140 px` (karena `140 + 920 + 140 = 1200 px`)
- **Slot 1 (Pose 1):** `x: 140`, `y: 130`, `width: 920`, `height: 690` (ujung bawah slot di `y = 820 px`)
- **Jarak vertikal antar slot:** `40 px` (dari `y = 820 px` ke `y = 860 px`)
- **Slot 2 (Pose 2):** `x: 140`, `y: 860`, `width: 920`, `height: 690` (ujung bawah slot di `y = 1550 px`)
- **Area dekorasi bawah (footer frame):** `y = 1550 px` hingga `1800 px` (tinggi `250 px`, lebar penuh `1200 px`)

```text
+------------------------------------------+  y = 0
|               Margin atas 130px          |
|    +--------------------------------+    |  y = 130
|140 |      SLOT 1 (920 x 690 px)     |140 |
|px  |           rasio 4:3            |px  |
|    +--------------------------------+    |  y = 820
|               Jarak antar slot 40px      |
|    +--------------------------------+    |  y = 860
|140 |      SLOT 2 (920 x 690 px)     |140 |
|px  |           rasio 4:3            |px  |
|    +--------------------------------+    |  y = 1550
|         Area footer / teks (250px)       |
+------------------------------------------+  y = 1800
x=0  x=140                       x=1060  x=1200
```

> **Tips desain PNG:** Jika frame Anda memiliki garis tepi (_border_) di sekeliling lubang foto, biarkan lubang transparan 1-2 px sedikit lebih sempit dari angka `width`/`height` slot di kode (atau samakan persis dengan koordinat slot) agar tidak muncul garis celah tipis antara foto dan tepi frame saat diskalakan di layar kecil.

### 3. Struktur Data dan Penjelasan Setiap Key di `src/constants/frames.ts`

Seluruh daftar frame didaftarkan pada array `FRAMES` di `src/constants/frames.ts` sesuai tipe `FrameConfig` dan `FrameSlot` pada `src/types/photobooth.ts`.

#### Key pada objek `FrameConfig` (setiap item di array `FRAMES`)

| Key               | Tipe                              | Wajib | Fungsi                                                                                                                                                                              |
| ----------------- | --------------------------------- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`              | `string`                          | Ya    | Pengenal unik frame (contoh: `'frame-3'`). Digunakan sebagai `key` React, `value` radio pilihan, dan state `selectedFrameId`. Tidak boleh sama dengan frame lain.                   |
| `name`            | `string`                          | Ya    | Nama deskriptif frame (contoh: `'Stretford End Classic'`). Digunakan pada atribut `alt` gambar frame/foto dan `aria-label` aksesibilitas saat memilih frame.                        |
| `imageUrl`        | `string`                          | Ya    | Path publik file PNG master diawali garis miring `/` (contoh: `'/frames/frame-3.png'`). Dipakai pada layar Hasil Foto dan panggung ekspor `.jpg` `1200 x 1800 px`.                  |
| `previewImageUrl` | `string`                          | Tidak | Path publik file WebP preview ringan (contoh: `'/frames/previews/frame-3.webp'`). Dipakai di layar Pilih Frame dan Sesi Foto; otomatis jatuh balik ke `imageUrl` bila tidak diisi.  |
| `nativeWidth`     | `number`                          | Ya    | Lebar asli gambar PNG dalam piksel (contoh: `FRAME_NATIVE_SIZE.width` atau `1200`). Dipakai untuk menghitung persentase posisi slot horizontal dan lebar file `.jpg` hasil ekspor.  |
| `nativeHeight`    | `number`                          | Ya    | Tinggi asli gambar PNG dalam piksel (contoh: `FRAME_NATIVE_SIZE.height` atau `1800`). Dipakai untuk menghitung persentase posisi slot vertikal dan tinggi file `.jpg` hasil ekspor. |
| `slots`           | `readonly [FrameSlot, FrameSlot]` | Ya    | Array tuple berisi tepat 2 objek `FrameSlot`. Indeks `0` menentukan area Pose 1 dan indeks `1` menentukan area Pose 2.                                                              |

#### Key pada objek `FrameSlot` (setiap item di dalam `slots`)

| Key      | Tipe     | Satuan | Fungsi                                                                                                                                    |
| -------- | -------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `x`      | `number` | piksel | Jarak sisi kiri lubang foto dari tepi paling kiri kanvas (`0` sampai `nativeWidth`). Dikonversi ke CSS `left: (x / nativeWidth) * 100%`.  |
| `y`      | `number` | piksel | Jarak sisi atas lubang foto dari tepi paling atas kanvas (`0` sampai `nativeHeight`). Dikonversi ke CSS `top: (y / nativeHeight) * 100%`. |
| `width`  | `number` | piksel | Lebar lubang foto. Dikonversi ke CSS `width: (width / nativeWidth) * 100%`. Pastikan `x + width <= nativeWidth`.                          |
| `height` | `number` | piksel | Tinggi lubang foto. Dikonversi ke CSS `height: (height / nativeHeight) * 100%`. Pastikan `y + height <= nativeHeight`.                    |

### 4. Contoh Menambahkan Frame ke `src/constants/frames.ts`

#### A. Memakai ukuran dan posisi slot standar (`DEFAULT_FRAME_SLOTS`)

Jika lubang foto pada `public/frames/frame-3.png` sama persis dengan koordinat standar (`920 x 690 px` pada `y = 130` dan `y = 860`), cukup tambahkan objek baru ke array `FRAMES`:

```ts
export const FRAMES: readonly FrameConfig[] = [
	{
		id: 'frame-1',
		name: 'Old Trafford Matchday',
		imageUrl: '/frames/frame-1.png',
		previewImageUrl: '/frames/previews/frame-1.webp',
		nativeWidth: FRAME_NATIVE_SIZE.width,
		nativeHeight: FRAME_NATIVE_SIZE.height,
		slots: DEFAULT_FRAME_SLOTS,
	},
	{
		id: 'frame-2',
		name: 'Champions Red & Gold',
		imageUrl: '/frames/frame-2.png',
		previewImageUrl: '/frames/previews/frame-2.webp',
		nativeWidth: FRAME_NATIVE_SIZE.width,
		nativeHeight: FRAME_NATIVE_SIZE.height,
		slots: DEFAULT_FRAME_SLOTS,
	},
	{
		id: 'frame-3',
		name: 'Stretford End Classic',
		imageUrl: '/frames/frame-3.png',
		previewImageUrl: '/frames/previews/frame-3.webp',
		nativeWidth: FRAME_NATIVE_SIZE.width,
		nativeHeight: FRAME_NATIVE_SIZE.height,
		slots: DEFAULT_FRAME_SLOTS,
	},
];
```

#### B. Memakai posisi atau ukuran slot kustom

Jika desain frame baru memiliki posisi atau ukuran lubang yang berbeda (misalnya judul di bagian atas lebih tinggi dan slot foto berukuran `880 x 660 px` rasio `4:3`), tuliskan array 2 objek `FrameSlot` langsung pada key `slots`:

```ts
{
	id: 'frame-4',
	name: 'Theatre of Dreams Poster',
	imageUrl: '/frames/frame-4.png',
	previewImageUrl: '/frames/previews/frame-4.webp',
	nativeWidth: 1200,
	nativeHeight: 1800,
	slots: [
		{ x: 160, y: 220, width: 880, height: 660 },
		{ x: 160, y: 920, width: 880, height: 660 },
	],
}
```

### 5. Verifikasi Setelah Menambah Frame

Setelah menyimpan file PNG di `public/frames/` dan menambahkan konfigurasinya di `src/constants/frames.ts`, tidak ada komponen lain yang perlu diubah:

1. Jumlah `Total Frame: N` pada header halaman **Pilih Frame** akan terbarui otomatis mengikuti `FRAMES.length`.
2. Jalankan `pnpm dev`, pilih frame baru tersebut, pastikan label `POSE 1` dan `POSE 2` pas di tengah lubang transparan, lalu uji pemotretan dan unduh `.jpg` untuk memeriksa ketepatan posisi foto di tepi lubang.
3. Sebelum commit, jalankan pemeriksaan statis:

```bash
pnpm run fmt:check && pnpm run lint && pnpm run build
```
