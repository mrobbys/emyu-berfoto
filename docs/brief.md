# Project Brief: **EMYU BERFOTO** (MVP Photo Booth)

## 1. Ringkasan Eksekutif

**EMYU BERFOTO** adalah aplikasi web MVP (_Minimum Viable Product_) Photo Booth bertema klub sepakbola **Manchester United** yang berjalan **100% client-side** di browser. Aplikasi ini berfokus pada pengalaman foto diam 2 pose vertikal (tanpa _Live Photo_ atau perekaman video) yang menggabungkan antarmuka brutalist **RawBlock** (hitam–putih kontras tinggi, sudut `0px`, tanpa shadow) dengan 2 desain frame merah Manchester United eksklusif dan ekspor langsung ke perangkat dalam format **`.jpg`**.

---

## 2. Tujuan & Batasan Ruang Lingkup

### In-Scope (MVP)

1. **100% Client-Side & Privasi Aman:** Seluruh akses kamera, pemotretan, pemrosesan filter, dan ekspor berjalan lokal di browser tanpa server/backend maupun penyimpanan cloud.
2. **Zero-Router Single-Page Flow:** Seluruh 5 tampilan layar (`start`, `camera`, `select-frame`, `capture`, `result`) dikendalikan oleh 1 state `activeTab` di `src/app.tsx` dengan struktur kode tetap modular di bawah `src/`.
3. **2 Frame PNG Transparan Siap Pakai:** Kanvas `1200 × 1800 px` (rasio `2:3`, standar 4R) dengan masing-masing 2 slot vertikal rasio `4:3` (`920 × 690 px`) bertema Manchester United.
4. **Pengalaman Photo Booth Lengkap:** Auto-prompt izin kamera saat dibuka, pemilihan perangkat kamera (`videoinput`), countdown `3 / 5 / 10` detik dengan efek suara lokal (`beep.wav` & `shutter.wav`), toggle Mirror sinkron penuh, flash putih di dalam kotak kamera, sekuens otomatis 2 pose, `Retake 1` / `Retake 2` per slot, filter `Normal` & `Hitam Putih`, serta unduhan langsung `.jpg` resolusi native `1200 × 1800 px`.
5. **Responsif Desktop & Mobile:** Nyaman dipakai di laptop/desktop maupun ponsel dengan _mobile reflow_ yang terarah.

### Out-of-Scope (Non-Goals MVP)

- Tanpa `react-router` atau multi-page routing.
- Tanpa mode _Live Photo_ maupun ekspor video `.mp4` / `.gif`.
- Tanpa backend, database, cloud storage, autentikasi akun, atau fitur berbagi via server/QR kiosk.

---

## 3. Target Pengguna

- **Pendukung Manchester United (_Fans MU_):** Pengguna desktop dan mobile yang ingin berfoto cepat menggunakan frame bertema _Old Trafford Matchday_ dan _Champions Red & Gold (3x UCL)_ lalu langsung menyimpan hasil `.jpg` ke perangkat.
- **Pengguna Kasual Photo Booth Web:** Pengguna yang menginginkan pengalaman foto instan tanpa registrasi akun dan tanpa perlu memasang aplikasi tambahan.

---

## 4. Ringkasan Fitur 5 Layar

Detail blueprint ASCII Desktop & Mobile, transisi state, serta aturan interaksi setiap layar didokumentasikan penuh di **[docs/design/layout-spec.md](./design/layout-spec.md)**:

1. **Layar Awal (`start`):** Header `EMYU BERFOTO`, ikon status kamera 2-warna Merah/Hijau (pintasan klik ke Setting Kamera), auto-prompt izin kamera saat halaman dibuka, logo MU di tengah, serta tombol **`Mulai Berfoto`** dan **`Setting Kamera`**.
2. **Pilih / Setting Kamera (`camera`):** Halaman penuh tanpa modal berisi **`Preview Kamera`** (`4:3`) dan dropdown **`Daftar Kamera`** (`videoinput`) dengan simpan otomatis (_instant apply_) dan auto-update `devicechange`.
3. **Pilih Frame (`select-frame`):** 2 kartu gambar frame berbasis `<input type="radio" className="sr-only">` tanpa `<form>` dan tombol **`Lanjut Ke Sesi Foto`** (`disabled` sampai 1 frame dipilih; `sticky bottom-0` pada layar mobile).
4. **Sesi Foto (`capture`):** 3 kolom asimetris (`Pengaturan` `3/5/10s` & `Mirror` · `Tampilan Kamera` `4:3` + flash + `Ambil Foto 1/2 → Foto Ulang Semua` + `Lihat Hasil Foto` · `Preview Frame` + `Retake 1` & `Retake 2`).
5. **Hasil Foto (`result`):** Preview komposit akhir `2:3`, 2 pilihan **`Filter Warna`** (`Normal` & `Hitam Putih`), tombol **`Download Foto`** (`.jpg` `1200 × 1800 px`), **`Foto Ulang`** (mempertahankan 2 foto saat kembali ke Sesi Foto), dan **`Mulai Lagi`** (reset ke Layar Awal).

---

## 5. Stack Teknologi, Design System, & Aset Final

- **Core Stack:** React 19, Vite 8, TypeScript, Tailwind CSS v4.3 (`@tailwindcss/vite`), `pnpm`, `oxfmt`, dan `oxlint`.
- **Library Utama:** `react-webcam`, `html-to-image`, `lucide-react`, dan `use-sound`.
- **Design System:** **RawBlock** ([`.design/DESIGN.md`](../.design/DESIGN.md) & [`src/index.css`](../src/index.css)).
- **Aset Statis Final:**
  - Frame PNG (`1200 × 1800 px` RGBA): [`public/frames/frame-1.png`](../public/frames/frame-1.png) (_Old Trafford Brutal Ticket_) dan [`public/frames/frame-2.png`](../public/frames/frame-2.png) (_Champions Red & Gold_).
  - Efek Suara: [`public/sounds/beep.wav`](../public/sounds/beep.wav) dan [`public/sounds/shutter.wav`](../public/sounds/shutter.wav).
  - Logo Layar Awal: `logo-emyu.png` (sumber lokal `/home/mrobbys/Downloads/asset-emyu-berfoto/logo-emyu.png`, disalin ke `src/assets/` pada tahap implementasi).

---

## 6. Alur Kerja Pengembangan (_Workflow_)

Implementasi fitur dijalankan secara **bertahap per task** (bukan sekali eksekusi borongan) mengikuti disiplin berikut:

1. **Diskusi** ruang lingkup task berdasarkan [`docs/design/layout-spec.md`](./design/layout-spec.md).
2. **Menyusun Spec `.md`** menggunakan skill `brainstorming`.
3. **Menyusun Plan `.md`** terpecah per langkah menggunakan skill `writing-plans`.
4. **Implementasi & Verifikasi per Task** (`pnpm run fmt:check`, `pnpm run lint`, `pnpm run build`, serta uji langsung di browser).
