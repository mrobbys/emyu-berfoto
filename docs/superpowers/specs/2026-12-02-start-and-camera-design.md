# Design Spec: Task 1 (Layar Awal & Setting Kamera)

- **Tanggal:** 2026-12-02
- **Status:** Disetujui dengan penyesuaian (tanpa tombol retry; instruksi izin + reload halaman)
- **Acuan Utama:**
  - `docs/design/layout-spec.md` (Bagian 1, 2, dan 3)
  - `docs/brief.md`
  - `.design/DESIGN.md` (RawBlock)
  - `AGENTS.md`

---

## 1. Tujuan & Alasan (Intent & Why)

Task 1 membangun pintu masuk utama **EMYU BERFOTO** sekaligus fondasi manajemen kamera client-side yang dipakai bersama oleh layar berikutnya:

1. Mengganti tampilan smoke-test di `src/app.tsx` dengan arsitektur navigasi tunggal berbasis state `activeTab` (tanpa router).
2. Membangun **Halaman 1 (`start`: Layar Awal)** dengan auto-prompt izin kamera saat aplikasi dibuka, indikator status kamera 2-warna yang bisa diklik, logo MU di tengah, dan tombol aksi utama.
3. Membangun **Halaman 2 (`camera`: Pilih / Setting Kamera)** dengan live preview `4:3`, dropdown `videoinput` instan (instant apply), pembaruan otomatis saat kamera USB/virtual dipasang atau dicabut (`devicechange`), serta penanganan penuh untuk state loading, empty, dan error.

Data `FRAMES` dan implementasi **Halaman 3 (`select-frame`)** sampai **Halaman 5 (`result`)** sengaja ditunda ke task berikutnya agar setiap tahap terfokus dan mudah diverifikasi.

---

## 2. Design Read & Aturan Desain (`antislop` DURING + RawBlock)

> Reading this as: client-side photo booth web app untuk fans Manchester United, dalam gaya brutalist RawBlock (hitam-putih, border tebal 3px/5px, sudut 0px), dial **ENERGY 3 / RHYTHM 2 / MOTION 1**.

### Alasan 1 Baris Keputusan Desain (R-31 & Purpose-Gate)

- **Palet Warna:** Hitam (`#000000`) dan putih (`#FFFFFF`) dengan aksen status fungsional `#008000` (kamera siap) dan `#FF0000` (kamera nonaktif/error) mengikuti `.design/DESIGN.md` agar fokus visual tetap kuat tanpa warna dekoratif berlebih.
- **Resolusi Kontras Error (R-25 + R-37):** `#FF0000` di atas `#FFFFFF` memiliki rasio **4.00:1** (lolos 3.0:1 untuk border, ikon, dan judul bold `>= 18px`, tetapi tidak lolos 4.5:1 untuk teks biasa). Pada blok error Halaman 2, `#FF0000` dipakai untuk border, ikon `CameraOff`, dan judul error (`>= 18px` bold), sedangkan teks instruksi memakai `#000000` di atas `#FFFFFF` (21.00:1).
- **Tipografi:** `Archivo Black` untuk judul halaman dan label struktural, `Work Sans` untuk tombol dan instruksi, `Space Mono` untuk dropdown perangkat dan tooltip, sesuai identitas brutalist `.design/DESIGN.md`.
- **Ikon (`lucide-react`, R-04):** Hanya memakai 3 ikon fungsional yang relevan langsung dengan kontrolnya: `Camera` (status siap), `CameraOff` (status nonaktif/error), dan `ArrowLeft` (tombol `Kembali`). Semua ikon memakai `aria-hidden="true"` karena fungsi sudah dijelaskan label teks atau `aria-label`.
- **Komposisi & Ritme (RHYTHM 2):** Top bar konsisten di kedua layar dengan pemisahan struktur yang sengaja berbeda: layar `start` memakai fokus tunggal terpusat (crest MU + 2 CTA), sedangkan layar `camera` memakai tata letak asimetris 2 kolom (`Preview Kamera` lebih dominan dibanding `Daftar Kamera`) pada layar lebar dan tumpukan vertikal prioritas preview di atas pada mobile.
- **Gerakan (MOTION 1):** Hanya inversi warna instan pada hover/active dan perubahan state kontrol, tanpa animasi dekoratif (bounce, fade-up, floating) agar setia pada karakter mentah RawBlock.

---

## 3. Goals, Non-Goals, & Anti-Goals

### Goals

- Navigasi zero-router via `activeTab` bekerja mulus antara `'start'`, `'camera'`, dan placeholder sementara `'select-frame'`.
- Auto-prompt izin kamera berjalan sekali saat aplikasi pertama dibuka (aman terhadap double-mount `<StrictMode>`), daftar perangkat `videoinput` tersimpan sebelum `track.stop()` agar label kamera tidak hilang di Firefox dan lampu LED webcam mati di Layar Awal.
- Halaman 2 menerapkan pemilihan kamera secara instan, auto-refresh saat `devicechange`, dan memiliki state loading, empty (tidak ada kamera), serta error/denied yang jelas beserta instruksi mengaktifkan izin kamera dan memuat ulang halaman.
- Responsif bersih pada rentang mobile (`320px-767px`), tablet (`768px-1023px`), hingga desktop (`>= 1024px`) tanpa horizontal overflow, tanpa klip teks pada zoom 200%, dan dapat dioperasikan penuh dengan keyboard.

### Non-Goals (Ditunda ke Task Berikutnya)

- Data `FRAMES`, konfigurasi koordinat slot, dan UI `Pilih Frame` (Task 3).
- Layar `capture` (countdown, audio `use-sound`, mirror toggle, flash, retake) dan layar `result` (filter & ekspor `.jpg` via `html-to-image`).
- Penghapusan aset starter bawaan Vite di `src/assets/` (`hero.png`, `react.svg`, `vite.svg`).

### Anti-Goals

- Menambahkan tombol mati atau interaksi palsu di Layar Awal atau Setting Kamera.
- Membiarkan LED webcam tetap menyala di Layar Awal setelah auto-prompt selesai.
- Membuat abstraksi premature (Context/Reducer/store global, atau tipe `FrameConfig`/`Filter` yang belum dipakai di Task 1).
- Menggunakan `100vh` (rawan potong di mobile browser), sudut melengkung (`border-radius > 0`), atau bayangan (`box-shadow`).

---

## 4. Batasan Teknis (Constraints)

- **TypeScript (`tsconfig.app.json`):** `verbatimModuleSyntax: true` (wajib `import type` untuk impor tipe) dan `erasableSyntaxOnly: true` (dilarang `enum`, gunakan union type atau `as const`).
- **Linter & Formatter:** Patuhi `.oxlintrc.json` (`react/rules-of-hooks`, `react/only-export-components`) dan `.oxfmtrc.json` (tab 2, single quote, 1 atribut per baris, sort class Tailwind v4).
- **Modular & Tanpa Barrel File:** Penamaan file `kebab-case` di bawah `src/`, impor langsung ke file tujuan tanpa `index.ts` re-export.
- **StrictMode & Firefox:** `src/main.tsx` membungkus `<App />` dengan `<StrictMode>`. Inisialisasi auto-prompt kamera harus memakai guard agar tidak memicu request ganda, dan `enumerateDevices()` wajib dipanggil sebelum `track.stop()` agar label kamera tetap terbaca di Firefox.
- **Aset Statis Final:** Jangan mengubah atau menghapus file di `public/frames/` dan `public/sounds/`.

---

## 5. Pendekatan Arsitektur & Keputusan

| Pendekatan                                          | Ringkasan                                                                                                                                                                 | Trade-off                                                                                                                                                          | Keputusan   |
| :-------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------- |
| **1. Custom Hook `useCameraDevices` + Props Datar** | State kamera & browser API di `src/hooks/use-camera-devices.ts`; `src/app.tsx` memegang `activeTab` dan mengoper props 1 level ke `StartScreen` & `CameraSettingsScreen`. | Props dioper eksplisit 1 level di `app.tsx`, tetapi nol boilerplate Context, mudah dilacak, sesuai batas modular `AGENTS.md`, dan siap dipakai ulang di `capture`. | **Dipilih** |
| **2. `CameraProvider` (React Context)**             | Membungkus aplikasi dengan Context agar layar membaca state kamera tanpa props.                                                                                           | Mengurangi operan props di `app.tsx`, tetapi menambah lapisan Provider yang berlebihan untuk hierarki 1 level.                                                     | Ditolak     |
| **3. Logika Kamera Langsung di `src/app.tsx`**      | Menaruh `getUserMedia`, `enumerateDevices`, dan `devicechange` langsung di `app.tsx`.                                                                                     | Lebih hemat 1 file di awal, tetapi cepat menumpuk logika di `app.tsx` saat Task 3 sampai 5 masuk.                                                                  | Ditolak     |

---

## 6. Spesifikasi Arsitektur & Detail Komponen

### A. Struktur File Task 1

```text
index.html                                  [MODIFY] ubah lang="en" -> lang="id"
src/index.css                               [MODIFY] tambah base cursor: pointer / not-allowed & focus-visible pada .rb-input
src/types/photobooth.ts                     [NEW]    union type ActiveTab, CameraPermissionStatus, CameraErrorReason
src/hooks/use-camera-devices.ts             [NEW]    auto-prompt, Firefox-safe enumerateDevices, devicechange, runtime error handler
src/components/app-header.tsx             [NEW]    header sticky top-0 z-20 terpadu lintas layar
src/components/start-screen.tsx             [NEW]    Halaman 1 (activeTab === 'start')
src/components/camera-settings-screen.tsx   [NEW]    Halaman 2 (activeTab === 'camera')
src/app.tsx                                 [MODIFY] orkestrator activeTab + hook kamera + placeholder 'select-frame'
```

### B. Perubahan Base Shell (`index.html` & `src/index.css`)

1. **`index.html`:** Ubah `<html lang="en">` menjadi `<html lang="id">` agar sesuai dengan bahasa antarmuka (R-39).
2. **`src/index.css`:**
   - Pada `@layer base`, tetapkan `cursor: pointer` untuk kontrol interaktif aktif (`a[href], button, summary, select, label[for], [role="button"]`) dan `cursor: not-allowed` untuk `:disabled, [aria-disabled="true"]` (R-39, menimpa reset `cursor: default` dari Tailwind preflight).
   - Pada `.rb-input:focus-visible`, pastikan indikator fokus keyboard terlihat jelas dan kontras minimal 3:1 (pertahankan `outline: 3px solid var(--color-rb-black); outline-offset: 2px;` dan tidak mengandalkan perubahan ketebalan border yang menggeser layout).

### C. Tipe Minimal (`src/types/photobooth.ts`)

```ts
export type ActiveTab = 'start' | 'camera' | 'select-frame' | 'capture' | 'result';

export type CameraPermissionStatus = 'pending' | 'granted' | 'denied';

export type CameraErrorReason = 'denied' | 'not-found' | 'in-use' | 'unsupported' | 'unknown';
```

Tipe yang belum dipakai di Task 1 (seperti frame, timer, filter) sengaja belum ditambahkan agar tidak ada kode menganggur.

### D. Custom Hook (`src/hooks/use-camera-devices.ts`)

**Kontrak nilai balik:**

- `permissionStatus: CameraPermissionStatus` (default `'pending'`)
- `errorReason: CameraErrorReason | null` (default `null`)
- `devices: MediaDeviceInfo[]` (hanya `kind === 'videoinput'`, default `[]`)
- `selectedDeviceId: string` (default `''`)
- `setSelectedDeviceId: (deviceId: string) => void`
- `handleCameraRuntimeError: (error: string | DOMException) => void` (diteruskan ke `onUserMediaError` milik `<Webcam>` di Halaman 2)

**Aturan perilaku wajib:**

1. **Inisialisasi sekali saat mount:** Gunakan guard di level modul (`initialProbePromise`) yang aman terhadap `<StrictMode>` agar `getUserMedia` tidak terpanggil dua kali saat dev server me-remount komponen.
2. **Urutan aman Firefox:** Di dalam `probeCameraAccess()` (dipanggil sekali saat mount):
   - Cek ketersediaan `navigator.mediaDevices?.getUserMedia`. Jika tidak tersedia (misalnya HTTP non-localhost), kembalikan `{ status: 'denied', reason: 'unsupported' }`.
   - Panggil `const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })`.
   - Di dalam blok `try / finally`, panggil `enumerateDevices()` **sebelum** menghentikan seluruh track (`stream.getTracks().forEach((track) => track.stop())`).
   - Filter `device.kind === 'videoinput'`. Jika jumlahnya `0`, set `permissionStatus = 'denied'`, `errorReason = 'not-found'`, `devices = []`, `selectedDeviceId = ''`. Jika `>= 1`, simpan `devices`, pertahankan `selectedDeviceId` lama bila masih ada di daftar, atau pilih `videoInputs[0].deviceId`, lalu set `permissionStatus = 'granted'`.
   - Tangkap error `getUserMedia` dan petakan `DOMException.name`:
     - `NotAllowedError` / `PermissionDeniedError` / `SecurityError` -> `'denied'`
     - `NotFoundError` / `DevicesNotFoundError` / `OverconstrainedError` -> `'not-found'`
     - `NotReadableError` / `TrackStartError` -> `'in-use'`
     - lainnya -> `'unknown'`
3. **Listener `devicechange`:** Daftarkan `navigator.mediaDevices.addEventListener('devicechange', handleDeviceChange)` (dengan pembersihan di `return () => ...`). Saat perangkat kamera ditambah/dicabut:
   - Refresh daftar `videoinput`.
   - Jika kamera yang sedang dipilih dicabut, otomatis fallback ke perangkat pertama yang tersedia (`nextDevices[0]?.deviceId ?? ''`).
   - Jika seluruh kamera dicabut (`nextDevices.length === 0`) saat sebelumnya `granted`, ubah state ke `permissionStatus = 'denied'` dan `errorReason = 'not-found'` agar Halaman 2 langsung menampilkan fallback yang jujur.
4. **Runtime error dari `<Webcam>`:** Jika `<Webcam>` di Halaman 2 gagal membuka stream (izin dicabut mendadak atau kamera dipakai aplikasi lain), `handleCameraRuntimeError` memetakan error tersebut ke `permissionStatus = 'denied'` + `errorReason` yang sesuai.

### E. Halaman 1: Layar Awal (`src/components/start-screen.tsx`)

**Props:**

- `permissionStatus: CameraPermissionStatus`
- `onStart: () => void`
- `onOpenCamera: () => void`

**Struktur & Tata Letak:**

- Kontainer halaman memakai `flex min-h-dvh flex-col overflow-x-clip bg-rb-surface-base text-rb-content-primary` (hindari `100vh` dan hindari `overflow-x-hidden` agar `sticky` header tetap aktif).
- **Header (`<AppHeader>`):**
  - Dirender lewat komponen bersama `src/components/app-header.tsx` (`sticky top-0 z-20 border-b-[3px] border-rb-black bg-rb-surface-base px-4 py-3 md:px-8 md:py-4`, baris dalam `flex min-h-12 items-center justify-between gap-3`) agar tinggi dan posisi menempel di atas seragam di semua tab.
  - Kiri (`titlePosition="left"`): `<h1>` bertuliskan **`EMYU BERFOTO`** (`font-display text-lg leading-none tracking-tight sm:text-2xl md:text-3xl`).
  - Kanan: wrapper `relative group` berisi `<button type="button">` kotak `44x44 px` (`h-11 w-11`, `border-2`, `0px` radius, `focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-rb-black`):
    - Status siap (`permissionStatus === 'granted'`): ikon `Camera` (`size={22}`, `aria-hidden="true"`), border & warna `#008000`, hover/active inversi ke latar `#008000` dengan ikon `#FFFFFF`. `aria-label="Kamera siap. Buka Setting Kamera"`. Tooltip: `Kamera siap`.
    - Status belum aktif / pending / ditolak: ikon `CameraOff` (`size={22}`, `aria-hidden="true"`), border & warna `#FF0000`, hover/active inversi ke latar `#FF0000` dengan ikon `#FFFFFF`. `aria-label="Kamera belum aktif. Buka Setting Kamera"`. Tooltip: `Kamera belum aktif`.
    - `.rb-tooltip`: berada di `pointer-events-none absolute right-0 top-full z-10 mt-2 hidden whitespace-nowrap group-hover:block group-focus-within:block` dengan `aria-hidden="true"` agar tidak dibaca ganda oleh screen reader dan tidak menghalangi tap di layar sentuh.
    - Klik tombol langsung memanggil `onOpenCamera()`.
- **Area Tengah (`<main>`):**
  - `flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6 md:py-12`.
  - Logo MU: impor statis `src/assets/logo-emyu.png`, `<img src={logoEmyu} alt="Logo EMYU BERFOTO" width={1280} height={1297} fetchPriority="high" className="mb-8 h-auto w-40 select-none sm:w-48 md:mb-10 md:w-56" />`.
  - Stack tombol (`flex w-full max-w-xs flex-col gap-3 sm:max-w-sm sm:gap-4`):
    - **`Mulai Berfoto`:** `<button type="button" onClick={onStart} className="rb-btn rb-btn-primary rb-btn-lg w-full">Mulai Berfoto</button>`
    - **`Setting Kamera`:** `<button type="button" onClick={onOpenCamera} className="rb-btn rb-btn-secondary rb-btn-md w-full">Setting Kamera</button>`

### F. Halaman 2: Pilih / Setting Kamera (`src/components/camera-settings-screen.tsx`)

**Props:**

- `permissionStatus: CameraPermissionStatus`
- `errorReason: CameraErrorReason | null`
- `devices: MediaDeviceInfo[]`
- `selectedDeviceId: string`
- `onSelectDevice: (deviceId: string) => void`
- `onCameraRuntimeError: (error: string | DOMException) => void`
- `onBack: () => void`

**Struktur & Tata Letak:**

- Kontainer halaman: `flex min-h-dvh flex-col overflow-x-clip bg-rb-surface-base text-rb-content-primary`.
- **Header (`<AppHeader>`):**
  - Menggunakan komponen bersama `src/components/app-header.tsx` (`sticky top-0 z-20`, tinggi baris minimum `min-h-12`, border bawah `3px solid #000000`).
  - Kiri (`left`): tombol **`Kembali`** (`<button type="button" onClick={onBack} className="rb-btn rb-btn-secondary rb-btn-md shrink-0">`) berisi ikon `ArrowLeft` (`size={18}`, `aria-hidden="true"`) + teks `Kembali`.
  - Kanan (`title="Pilih Kamera"`): `<h1>` rata kanan dengan ukuran font seragam (`font-display text-lg leading-none tracking-tight sm:text-2xl md:text-3xl`).
- **Konten Utama (`<main>`):**
  - `mx-auto flex w-full max-w-5xl flex-1 items-start px-4 py-6 sm:px-6 md:items-center md:py-10 lg:px-8`.
  - Grid responsif 3 rentang lebar (`grid w-full grid-cols-1 gap-6 md:grid-cols-12 md:gap-8 lg:gap-10`):
    - **Kolom 1 (Atas di Mobile, Kiri di Tablet/Desktop): `Preview Kamera`** (`min-w-0 md:col-span-7`)
      - Heading: `<h2 className="rb-label mb-2">Preview Kamera</h2>`.
      - Kotak preview: rasio `4:3` saat stream aktif (`aspect-[4/3] w-full border-[5px] border-rb-black bg-rb-surface-sunken overflow-hidden`) dan kontainer fleksibel `min-h-[260px] aspect-[4/3]` untuk state loading/error agar teks tetap terbaca dan tidak terpotong pada zoom 200%.
      - **4 State UI (R-27):**
        1. **Pending (Loading):** `role="status" aria-live="polite"`, menampilkan teks jelas `"Meminta izin akses kamera..."` (warna `#000000` di atas `#F0F0F0`, rasio 18.43:1).
        2. **Granted & `devices.length > 0`:** Merender `<Webcam key={selectedDeviceId || 'default'} audio={false} mirrored={true} videoConstraints={selectedDeviceId ? { deviceId: { exact: selectedDeviceId }, aspectRatio: 4 / 3 } : { aspectRatio: 4 / 3 }} onUserMediaError={onCameraRuntimeError} className="h-full w-full object-cover" />`.
        3. **Empty / Tidak Ada Kamera (`errorReason === 'not-found'` atau `devices.length === 0`):** Border `5px` `#FF0000`, latar `#FFFFFF`, `role="alert"`, ikon `CameraOff` `#FF0000`, judul `text-lg font-bold text-rb-error` (`>= 18px`, 4.00:1 PASS): `"Kamera tidak ditemukan"`, dan paragraf instruksi `#000000`: `"Hubungkan kamera ke perangkat Anda, lalu muat ulang (reload) halaman ini."` (tanpa tombol retry agar selaras dengan mekanisme reload browser).
        4. **Denied / Error lainnya (`denied`, `in-use`, `unsupported`, `unknown`):** Border `5px` `#FF0000`, latar `#FFFFFF`, `role="alert"`, ikon `CameraOff` `#FF0000`, judul `text-lg font-bold text-rb-error` (`>= 18px`, 4.00:1 PASS) sesuai penyebabnya, dan paragraf instruksi `#000000` untuk mengaktifkan izin kamera di pengaturan browser (ikon kamera/gembok pada address bar) lalu memuat ulang (reload) halaman (tanpa tombol retry agar tidak memberi ekspektasi palsu saat izin diblokir permanen).
    - **Kolom 2 (Bawah di Mobile, Kanan di Tablet/Desktop): `Daftar Kamera`** (`min-w-0 md:col-span-5`)
      - Label terhubung: `<label htmlFor="camera-device-select" className="rb-label mb-2">Daftar Kamera</label>`.
      - Dropdown: `<select id="camera-device-select" className="rb-input min-h-[44px]" value={selectedDeviceId} onChange={(e) => onSelectDevice(e.target.value)} disabled={permissionStatus !== 'granted' || devices.length === 0}>`:
        - Pending: `<option value="">Memuat daftar kamera...</option>`
        - Denied / kosong: `<option value="">Kamera tidak tersedia</option>`
        - Ready: daftar `devices` dengan fallback label `Kamera ${index + 1}` bila `device.label` kosong.
      - Teks bantu (`.rb-helper`, `#4A4A4A` di atas `#FFFFFF` = 8.86:1 PASS): menjelaskan bahwa pilihan kamera langsung diterapkan otomatis saat dipilih, atau meminta user mengizinkan akses kamera terlebih dahulu jika status ditolak.

### G. Orkestrator Root (`src/app.tsx`)

- Menyimpan `const [activeTab, setActiveTab] = useState<ActiveTab>('start')`.
- Memanggil `useCameraDevices()`.
- `handleStart`:
  - Jika `permissionStatus === 'granted'`, pindah ke `setActiveTab('select-frame')`.
  - Selain itu (`'pending'` atau `'denied'`), pindah ke `setActiveTab('camera')`.
- Render kondisional eksplisit berbasis `activeTab` (tanpa short-circuit `&&` yang rentan bug, sesuai `vercel-react-best-practices`):
  - `'start'` -> `<StartScreen ... />`
  - `'camera'` -> `<CameraSettingsScreen ... />`
  - `'select-frame'` (sementara untuk Task 1, diberi komentar `// TODO(task-3): replace placeholder with SelectFrameScreen` dan label jujur di UI `"Halaman Pilih Frame (Segera hadir di Task 3)"` + tombol `Kembali` ke `'start'`, mematuhi R-26).

### H. Kebersihan Komentar Kode (`antislop-code`)

- Hanya tulis komentar yang menjelaskan _mengapa_ (misalnya urutan `enumerateDevices` sebelum `track.stop()` untuk Firefox, guard `<StrictMode>`, dan `// TODO(task-3)` pada placeholder `'select-frame'`).
- Jangan menulis komentar penjelas kode yang sudah jelas terbaca, banner `===`, atau penomoran langkah yang meniru prompt.

---

## 7. Ruang Lingkup Builder & Verifikasi di Tahap Plan

Detail berikut diselesaikan pada dokumen `writing-plans` dan eksekusi Task 1:

- Penyesuaian detail utility Tailwind v4 dan pengecekan `pnpm run fmt:check`, `pnpm run lint`, serta `pnpm run build`.
- Pemeriksaan langsung di browser (Firefox/Chrome) pada skenario: izin diterima (LED webcam mati di `start`, aktif di `camera`), izin ditolak (pesan error & instruksi reload tanpa tombol retry), perpindahan kamera di `<select>`, cabut/pasang perangkat (`devicechange`), tombol `Mulai Berfoto` saat granted vs denied, reflow mobile/tablet/desktop tanpa horizontal scroll, zoom 200%, navigasi keyboard (`Tab`/`Enter`/`Space`), dan laporan Delivery Gate `antislop`.
