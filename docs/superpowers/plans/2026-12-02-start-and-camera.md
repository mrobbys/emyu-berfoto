# Task 1 (Layar Awal & Setting Kamera) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun fondasi navigasi tunggal `activeTab`, manajemen perangkat kamera client-side (`useCameraDevices`), Halaman 1 (`start`: Layar Awal), dan Halaman 2 (`camera`: Pilih / Setting Kamera) sesuai desain RawBlock tema terang (latar putih `#FFFFFF`).

**Architecture:** Logika browser API kamera (`getUserMedia`, `enumerateDevices`, `devicechange`, dan pemetaan error) diisolasi di `src/hooks/use-camera-devices.ts` menggunakan _in-flight probe promise_ bersama agar aman terhadap `<StrictMode>` dan Firefox. `src/app.tsx` berperan sebagai orkestrator tipis yang memegang `activeTab` dan mengoper props datar 1 level ke `StartScreen`, `CameraSettingsScreen`, dan placeholder jujur sementara untuk `'select-frame'`.

**Tech Stack:** React 19.3, TypeScript 7 (Vite 8.4 + `babel-plugin-react-compiler`), Tailwind CSS v4.3, `react-webcam`, `lucide-react`, `oxfmt`, `oxlint`, `pnpm`.

**Spec:** `docs/superpowers/specs/2026-12-02-start-and-camera-design.md`

---

## Global Constraints

- **Tema Terang Wajib:** Latar utama aplikasi selalu putih (`#FFFFFF` / `bg-rb-surface-base`) dengan teks hitam (`#000000` / `text-rb-content-primary`), tanpa mode gelap dan tanpa toggle tema.
- **RawBlock Design System:** Sudut `0px` (`border-radius: 0px`), tanpa bayangan (`box-shadow: none`), border tegas `2px`/`3px`/`5px`, inversi warna instan saat hover/active, font `Archivo Black` / `Work Sans` / `Space Mono`.
- **TypeScript (`tsconfig.app.json`):** Wajib `import type` (`verbatimModuleSyntax: true`), dilarang `enum` (`erasableSyntaxOnly: true`, pakai union type), `noUnusedLocals: true`, `noUnusedParameters: true`.
- **Linter & Formatter:** 0 error & 0 warning di `oxlint` (`react/rules-of-hooks`, `react/only-export-components`), lolos `oxfmt --check .` (tab 2, single quote, 1 atribut per baris, sort class Tailwind v4).
- **Modular & Tanpa Barrel:** Penamaan file `kebab-case` di bawah `src/`, impor langsung ke file tujuan tanpa `index.ts`.
- **Aset Statis Final:** Jangan mengubah atau menghapus `public/frames/*`, `public/sounds/*`, maupun aset starter `src/assets/{hero.png,react.svg,vite.svg}`.
- **Antislop DURING (Mode 1):** Dilarang em dash (`—`) di teks UI/kode; kontras WCAG AA (`>= 4.5:1` teks normal, `>= 3.0:1` teks besar `>= 18px` & kontrol non-teks); tidak ada tombol mati (placeholder `'select-frame'` wajib memiliki komentar `// TODO(task-3)` + label jujur); seluruh kontrol interaktif `>= 44x44 px`, `cursor: pointer`, dapat diakses keyboard dengan `:focus-visible` jelas; `min-h-dvh` (jangan `100vh`); komentar kode hanya menjelaskan _mengapa_.
- **Git Commit Policy:** Jangan menjalankan `git commit` otomatis di tengah eksekusi; commit dilakukan terpisah via `caveman-commit` setelah verifikasi manual selesai dan disetujui user.

---

## Review Focus

1. **Double-mount `<StrictMode>` saat load awal (`pnpm dev`):** Jika probe awal tidak berbagi satu promise yang sama antar mount, aplikasi bisa memicu popup izin ganda atau terjebak permanen di status `'pending'` saat cleanup mount pertama membatalkan update state. (Dikunci di **Task 2** lewat `initialProbePromise` tingkat modul + non-throwing `probeCameraAccess()`.)
2. **Kehilangan `device.label` di Firefox setelah `track.stop()`:** Mematikan track kamera sebelum `enumerateDevices()` membuat Firefox mengosongkan label perangkat. (Dikunci di **Task 2** dengan `try { enumerateDevices() } finally { stopTracks() }`.)
3. **Ekspektasi popup palsu saat izin kamera diblokir permanen:** Saat user menolak izin di browser dan membuka Setting Kamera, tombol retry tidak akan memunculkan ulang popup browser sehingga berisiko menyesatkan; menggantinya dengan instruksi aktifkan izin + muat ulang halaman selaras dengan banner `Reload` milik browser. (Dikunci di **Task 4**.)
4. **Kamera aktif dicabut mendadak (`devicechange` / `OverconstrainedError`):** `selectedDeviceId` lama dapat menjadi tidak valid dan memicu error di `<Webcam>`. (Dikunci di **Task 2** via fallback `resolveSelectedDeviceId()` saat `devicechange`, transisi ke `denied` + `'not-found'` bila 0 kamera tersisa, serta pemetaan `OverconstrainedError` pada `handleCameraRuntimeError`.)
5. **Konteks non-HTTPS (`navigator.mediaDevices` undefined) & klip teks pada zoom 200% di mobile (`320px-375px`):** Mengakses `navigator.mediaDevices` tanpa guard melempar `TypeError`, dan `overflow-hidden aspect-[4/3]` pada blok error akan memotong instruksi saat di-zoom. (Dikunci di **Task 2** dengan cek ketersediaan `mediaDevices` -> `'unsupported'`, serta di **Task 4** dengan memisahkan kontainer `aspect-[4/3] overflow-hidden` khusus video aktif dari kontainer `min-h-[260px]` fleksibel untuk state loading/empty/error.)

---

## File Map

| File                                        | Aksi   | Tanggung Jawab                                                                                                                                                              |
| :------------------------------------------ | :----- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.html`                                | Modify | Ubah `lang="en"` menjadi `lang="id"`.                                                                                                                                       |
| `src/index.css`                             | Modify | Tambah base-layer `cursor: pointer` / `:disabled` `cursor: not-allowed` dan perbaiki `.rb-input:focus-visible` tanpa layout shift.                                          |
| `src/types/photobooth.ts`                   | Create | Union type minimal Task 1 (`ActiveTab`, `CameraPermissionStatus`, `CameraErrorReason`).                                                                                     |
| `src/hooks/use-camera-devices.ts`           | Create | Auto-prompt aman `<StrictMode>` & Firefox, manajemen `devices` & `selectedDeviceId`, `devicechange`, dan error handler runtime `<Webcam>`.                                  |
| `src/components/app-header.tsx`             | Create | Header terpadu `sticky top-0 z-20` lintas tab dengan tinggi minimum seragam (`min-h-12`) dan gaya `<h1>` konsisten.                                                         |
| `src/components/start-screen.tsx`           | Create | Halaman 1 (`start`): `<AppHeader>` `EMYU BERFOTO` + tombol ikon kamera 2-warna + `.rb-tooltip`, crest `logo-emyu.png`, `Mulai Berfoto`, `Setting Kamera`.                   |
| `src/components/camera-settings-screen.tsx` | Create | Halaman 2 (`camera`): header `Kembali` + `Pilih Kamera`, layout responsif Preview Kamera (atas di mobile, kiri di tablet/desktop) + Daftar Kamera `<select>` + 4 state UI.  |
| `src/app.tsx`                               | Modify | Ganti placeholder smoke-test gelap dengan orkestrator `activeTab`, `useCameraDevices()`, `StartScreen`, `CameraSettingsScreen`, dan placeholder sementara `'select-frame'`. |

---

### Task 1: Base Accessibility Shell & Tipe Minimal Task 1

**Files:**

- Modify: `index.html:1-3`
- Modify: `src/index.css:65-117,264-268`
- Create: `src/types/photobooth.ts`

**Interfaces:**

- Consumes: token CSS RawBlock di `src/index.css`
- Produces:
  - `src/types/photobooth.ts`:
    - `export type ActiveTab = 'start' | 'camera' | 'select-frame' | 'capture' | 'result';`
    - `export type CameraPermissionStatus = 'pending' | 'granted' | 'denied';`
    - `export type CameraErrorReason = 'denied' | 'not-found' | 'in-use' | 'unsupported' | 'unknown';`

- [ ] **Step 1: Ubah bahasa dokumen di `index.html`**

Ubah baris `<html lang="en">` menjadi `<html lang="id">` tanpa mengubah font, viewport meta, atau `<title>KING EMYU BERFOTO</title>`.

- [ ] **Step 2: Perbarui base cursor dan `:focus-visible` input di `src/index.css`**

1. Di dalam `@layer base` (setelah rule `code, pre, kbd, samp`), tambahkan aturan kursor global (R-39):
   - `a[href], button, summary, select, label[for], label:has(> input[type='checkbox'], > input[type='radio']), [role='button'], [role='link'], [role='tab'], [role='menuitem'], [role='option'], [role='switch'], input[type='checkbox'], input[type='radio']` -> `cursor: pointer;`
   - `:disabled, [aria-disabled='true']` -> `cursor: not-allowed;`
2. Di dalam `@layer components`, ganti blok `.rb-input:focus` (baris 264-267) yang menghapus outline dan menebalkan border menjadi indikator fokus konsisten tanpa pergeseran layout (R-32):
   - `.rb-input:focus-visible { outline: 3px solid var(--color-rb-black); outline-offset: 2px; }`

- [ ] **Step 3: Buat `src/types/photobooth.ts`**

Ekspor hanya 3 union type di blok **Interfaces** di atas (`ActiveTab`, `CameraPermissionStatus`, `CameraErrorReason`). Jangan tambahkan tipe `FrameConfig` atau `Filter` sebelum Task 3.

- [ ] **Step 4: Verifikasi format, lint, dan build**

Run: `pnpm run fmt && pnpm run fmt:check && pnpm run lint && pnpm run build`
Expected: Semua perintah exit code `0`, `oxlint` 0 error & 0 warning, `tsc -b && vite build` lulus.

---

### Task 2: Custom Hook Manajemen Kamera (`useCameraDevices`)

**Files:**

- Create: `src/hooks/use-camera-devices.ts`

**Interfaces:**

- Consumes: `import type { CameraErrorReason, CameraPermissionStatus } from '../types/photobooth';`
- Produces:
  - `export type CameraProbeResult = { status: 'granted'; devices: MediaDeviceInfo[] } | { status: 'denied'; reason: CameraErrorReason };`
  - `export interface UseCameraDevicesReturn`:
    - `permissionStatus: CameraPermissionStatus`
    - `errorReason: CameraErrorReason | null`
    - `devices: MediaDeviceInfo[]`
    - `selectedDeviceId: string`
    - `setSelectedDeviceId: (deviceId: string) => void`
    - `handleCameraRuntimeError: (error: string | DOMException) => void`
  - `export const mapCameraErrorReason = (error: unknown): CameraErrorReason`
  - `export const resolveSelectedDeviceId = (devices: MediaDeviceInfo[], currentId: string): string`
  - `export const useCameraDevices = (): UseCameraDevicesReturn`

- [ ] **Step 1: Implementasikan helper murni dan `probeCameraAccess()` di `src/hooks/use-camera-devices.ts`**

Aturan yang dikunci:

1. `mapCameraErrorReason(error: unknown): CameraErrorReason`:
   - Ekstrak `name` dari `error instanceof DOMException || error instanceof Error ? error.name : ''`.
   - `'NotAllowedError' | 'PermissionDeniedError' | 'SecurityError'` -> `'denied'`
   - `'NotFoundError' | 'DevicesNotFoundError' | 'OverconstrainedError'` -> `'not-found'`
   - `'NotReadableError' | 'TrackStartError'` -> `'in-use'`
   - Selain itu -> `'unknown'`.
2. `resolveSelectedDeviceId(devices: MediaDeviceInfo[], currentId: string): string`:
   - Jika `devices.length === 0`, kembalikan `''`.
   - Jika `currentId` masih ada di `devices` (`devices.some((d) => d.deviceId === currentId)`), pertahankan `currentId`.
   - Jika tidak, kembalikan `devices[0].deviceId`.
3. `probeCameraAccess(): Promise<CameraProbeResult>` (tidak pernah throw):
   - Jika `typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia`, kembalikan `{ status: 'denied', reason: 'unsupported' }`.
   - Panggil `const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })`.
   - **Urutan aman Firefox:** Di dalam `try`, panggil `const allDevices = await navigator.mediaDevices.enumerateDevices()` dan filter `kind === 'videoinput'`. Di dalam `finally`, selalu panggil `stream.getTracks().forEach((track) => track.stop())` agar LED webcam mati di Layar Awal.
   - Jika `videoInputs.length === 0`, kembalikan `{ status: 'denied', reason: 'not-found' }`.
   - Jika `>= 1`, kembalikan `{ status: 'granted', devices: videoInputs }`.
   - Di `catch (error)`, kembalikan `{ status: 'denied', reason: mapCameraErrorReason(error) }`.

- [ ] **Step 2: Implementasikan hook `useCameraDevices()` dengan guard `<StrictMode>` dan `devicechange`**

Aturan yang dikunci:

1. Simpan `let initialProbePromise: Promise<CameraProbeResult> | null = null;` di level modul.
2. Pada `useEffect` inisialisasi mount (dengan flag `let cancelled = false`):
   - Jika `initialProbePromise === null`, set `initialProbePromise = probeCameraAccess()`.
   - Await `initialProbePromise`; jika `!cancelled`, terapkan hasil ke state.
   - Cleanup mengeset `cancelled = true`. (Dengan ini, Mount #2 `<StrictMode>` menerima hasil promise yang sama tanpa memanggil `getUserMedia` dua kali dan tidak pernah stuck di `'pending'`.)
3. `useEffect` listener `devicechange` pada `navigator.mediaDevices` (jika tersedia):
   - Saat `devicechange` terpicu, panggil `enumerateDevices()`, filter `kind === 'videoinput'`.
   - Perbarui `devices` dan panggil `setSelectedDeviceId((prev) => resolveSelectedDeviceId(videoInputs, prev))`.
   - Jika `videoInputs.length === 0`, set `permissionStatus` ke `'denied'` dan `errorReason` ke `'not-found'` (hanya bila sebelumnya `'granted'`, gunakan ref status agar tidak menimpa error `'denied'` / `'unsupported'`).
   - Hapus listener di fungsi cleanup `useEffect`.
4. `handleCameraRuntimeError(error: string | DOMException)`:
   - Peta error memakai `mapCameraErrorReason(error)` (string error yang tidak cocok jatuh ke `'unknown'`).
   - Set `permissionStatus` ke `'denied'` dan `errorReason` ke hasil pemetaan.
5. Tambahkan komentar singkat hanya pada bagian _mengapa_: urutan `enumerateDevices` sebelum `track.stop()` (Firefox) dan berbagi `initialProbePromise` (`<StrictMode>`).

- [ ] **Step 3: Verifikasi logika helper murni & build**

1. Jalankan pemeriksaan cepat Node 24 pada helper murni:
   Run: `node -e "import('./src/hooks/use-camera-devices.ts').then(m => { console.assert(m.mapCameraErrorReason(new DOMException('', 'NotAllowedError')) === 'denied'); console.assert(m.mapCameraErrorReason(new DOMException('', 'NotFoundError')) === 'not-found'); console.assert(m.mapCameraErrorReason(new DOMException('', 'OverconstrainedError')) === 'not-found'); console.assert(m.mapCameraErrorReason(new DOMException('', 'NotReadableError')) === 'in-use'); console.assert(m.resolveSelectedDeviceId([{deviceId:'a'},{deviceId:'b'}], 'b') === 'b'); console.assert(m.resolveSelectedDeviceId([{deviceId:'a'},{deviceId:'b'}], 'gone') === 'a'); console.assert(m.resolveSelectedDeviceId([], 'a') === ''); console.log('HELPERS_OK'); })"`
   Expected: Output `HELPERS_OK` tanpa assertion error. (Jika impor TS extensionless di `use-camera-devices.ts` tidak perlu diubah untuk Node, cukup verifikasi lewat `tsc -b` + uji runtime browser di Task 5.)
2. Run: `pnpm run fmt && pnpm run fmt:check && pnpm run lint && pnpm run build`
   Expected: Semua perintah exit code `0`, 0 error & 0 warning.

---

### Task 3: Halaman 1 (`StartScreen`: Layar Awal)

**Files:**

- Create: `src/components/start-screen.tsx`

**Interfaces:**

- Consumes:
  - `import type { CameraPermissionStatus } from '../types/photobooth';`
  - `import logoEmyu from '../assets/logo-emyu.png';`
  - `import { Camera, CameraOff } from 'lucide-react';`
- Produces:
  - `export interface StartScreenProps { permissionStatus: CameraPermissionStatus; onStart: () => void; onOpenCamera: () => void; }`
  - `export const StartScreen = ({ permissionStatus, onStart, onOpenCamera }: StartScreenProps) => ...`

- [ ] **Step 1: Implementasikan `StartScreen` di `src/components/start-screen.tsx`**

Detail yang dikunci dari spec:

1. Root wrapper: `<div className="flex min-h-dvh flex-col overflow-x-clip bg-rb-surface-base text-rb-content-primary">`.
2. `<AppHeader title="EMYU BERFOTO" titlePosition="left" right={...} />` (`sticky top-0 z-20 border-b-[3px] border-rb-black bg-rb-surface-base px-4 py-3 md:px-8 md:py-4`, baris `min-h-12`):
   - Kiri: `<h1>EMYU BERFOTO</h1>` (`font-display text-lg leading-none tracking-tight sm:text-2xl md:text-3xl`).
   - Kanan: wrapper `<div className="group relative shrink-0">` berisi:
     - `<button type="button" onClick={onOpenCamera} aria-label={isCameraReady ? 'Kamera siap. Buka Setting Kamera' : 'Kamera belum aktif. Buka Setting Kamera'}>`
       - Ukuran wajib `h-11 w-11` (`44x44 px`), `inline-flex items-center justify-center border-2 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-rb-black`.
       - Bila `isCameraReady` (`permissionStatus === 'granted'`): `border-rb-success bg-rb-white text-rb-success hover:bg-rb-success hover:text-rb-white active:bg-rb-success active:text-rb-white` + `<Camera size={22} aria-hidden="true" />`.
       - Bila belum aktif (`'pending'` atau `'denied'`): `border-rb-error bg-rb-white text-rb-error hover:bg-rb-error hover:text-rb-white active:bg-rb-error active:text-rb-white` + `<CameraOff size={22} aria-hidden="true" />`.
     - Tooltip: `<span aria-hidden="true" className="rb-tooltip pointer-events-none absolute top-full right-0 z-10 mt-2 hidden whitespace-nowrap group-hover:block group-focus-within:block">{isCameraReady ? 'Kamera siap' : 'Kamera belum aktif'}</span>`.
3. `<main className="flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6 md:py-12">`:
   - Logo: `<img src={logoEmyu} alt="Logo EMYU BERFOTO" width={1280} height={1297} fetchPriority="high" className="mb-8 h-auto w-40 select-none sm:w-48 md:mb-10 md:w-56" />`.
   - Stack tombol (`flex w-full max-w-xs flex-col gap-3 sm:max-w-sm sm:gap-4`):
     - `<button type="button" onClick={onStart} className="rb-btn rb-btn-primary rb-btn-lg w-full">Mulai Berfoto</button>`
     - `<button type="button" onClick={onOpenCamera} className="rb-btn rb-btn-secondary rb-btn-md w-full">Setting Kamera</button>`

- [ ] **Step 2: Verifikasi format, lint, dan build**

Run: `pnpm run fmt && pnpm run fmt:check && pnpm run lint && pnpm run build`
Expected: Semua perintah exit code `0`, 0 error & 0 warning.

---

### Task 4: Halaman 2 (`CameraSettingsScreen`: Pilih / Setting Kamera)

**Files:**

- Create: `src/components/camera-settings-screen.tsx`

**Interfaces:**

- Consumes:
  - `import type { CameraErrorReason, CameraPermissionStatus } from '../types/photobooth';`
  - `import Webcam from 'react-webcam';`
  - `import { ArrowLeft, CameraOff } from 'lucide-react';`
- Produces:
  - `export interface CameraSettingsScreenProps`:
    - `permissionStatus: CameraPermissionStatus`
    - `errorReason: CameraErrorReason | null`
    - `devices: MediaDeviceInfo[]`
    - `selectedDeviceId: string`
    - `onSelectDevice: (deviceId: string) => void`
    - `onCameraRuntimeError: (error: string | DOMException) => void`
    - `onBack: () => void`
  - `export const CameraSettingsScreen = (props: CameraSettingsScreenProps) => ...`

- [ ] **Step 1: Definisikan pemetaan copy error (konstanta di luar komponen) di `src/components/camera-settings-screen.tsx`**

Buat helper privat (tidak diekspor agar lulus `react/only-export-components`) `getCameraErrorCopy(reason: CameraErrorReason | null): { title: string; description: string }` dengan copy pasti berikut (bebas em dash):

- `'not-found'`:
  - `title`: `'Kamera tidak ditemukan'`
  - `description`: `'Hubungkan kamera ke perangkat Anda, lalu muat ulang (reload) halaman ini.'`
- `'denied'`:
  - `title`: `'Izin kamera ditolak'`
  - `description`: `'Aktifkan izin kamera melalui ikon kamera atau gembok di address bar browser, lalu muat ulang (reload) halaman ini.'`
- `'in-use'`:
  - `title`: `'Kamera sedang dipakai aplikasi lain'`
  - `description`: `'Tutup aplikasi lain yang sedang menggunakan kamera, lalu muat ulang (reload) halaman ini.'`
- `'unsupported'`:
  - `title`: `'Browser tidak mendukung akses kamera'`
  - `description`: `'Buka aplikasi ini melalui HTTPS atau localhost pada browser modern (Firefox, Chrome, Edge, atau Safari).'`
- default / `'unknown'` / `null`:
  - `title`: `'Gagal mengakses kamera'`
  - `description`: `'Periksa izin kamera di pengaturan browser Anda, lalu muat ulang (reload) halaman ini.'`

- [ ] **Step 2: Implementasikan layout & 4 state UI `CameraSettingsScreen`**

Detail yang dikunci dari spec:

1. Root wrapper: `<div className="flex min-h-dvh flex-col overflow-x-clip bg-rb-surface-base text-rb-content-primary">`.
2. `<AppHeader title="Pilih Kamera" left={...} />` dengan tombol `← Kembali` (`.rb-btn rb-btn-secondary rb-btn-md shrink-0`) di prop `left`.
3. `<main className="mx-auto flex w-full max-w-5xl flex-1 items-start px-4 py-6 sm:px-6 md:items-center md:py-10 lg:px-8">`:
   - Grid 3-band (`grid w-full grid-cols-1 gap-6 md:grid-cols-12 md:gap-8 lg:gap-10`):
   - **Kolom 1: Preview Kamera** (`min-w-0 md:col-span-7`):
     - `<h2 className="rb-label mb-2">Preview Kamera</h2>`
     - Derive kondisi render secara eksplisit (tanpa short-circuit `&&` ambigu):
       - **State 1 (`permissionStatus === 'pending'`):** Kotak `flex min-h-[260px] w-full items-center justify-center border-[5px] border-rb-black bg-rb-surface-sunken p-6 text-center md:aspect-[4/3]` dengan `role="status" aria-live="polite"` dan teks `<p className="font-mono text-sm font-bold text-rb-content-primary">Meminta izin akses kamera...</p>`.
       - **State 2 (`permissionStatus === 'granted' && devices.length > 0`):** Kontainer `aspect-[4/3] w-full overflow-hidden border-[5px] border-rb-black bg-rb-black` berisi:
         - `<Webcam key={selectedDeviceId || 'default'} audio={false} mirrored={true} videoConstraints={selectedDeviceId ? { deviceId: { exact: selectedDeviceId }, aspectRatio: 4 / 3 } : { aspectRatio: 4 / 3 }} onUserMediaError={onCameraRuntimeError} className="h-full w-full object-cover" />`
       - **State 3 & 4 (Empty `devices.length === 0` atau `permissionStatus === 'denied'`):** Kotak fleksibel tanpa `overflow-hidden` (`flex min-h-[260px] w-full flex-col items-center justify-center gap-4 border-[5px] border-rb-error bg-rb-white p-6 text-center md:aspect-[4/3]`) dengan `role="alert"`:
         - `<CameraOff size={36} aria-hidden="true" className="shrink-0 text-rb-error" />`
         - `<p className="text-lg font-bold text-rb-error">{errorCopy.title}</p>` (ukuran `18px` bold, kontras 4.00:1 PASS untuk large text)
         - `<p className="max-w-md text-sm text-rb-content-primary">{errorCopy.description}</p>` (`#000000` di atas `#FFFFFF`, kontras 21.00:1 PASS)
         - Pastikan saat `permissionStatus === 'granted' && devices.length === 0`, `getCameraErrorCopy('not-found')` yang dipakai. Tanpa tombol retry karena browser sudah memunculkan banner `Reload` saat izin diubah.
   - **Kolom 2: Daftar Kamera** (`min-w-0 md:col-span-5`):
     - `<label htmlFor="camera-device-select" className="rb-label mb-2">Daftar Kamera</label>`
     - `<select id="camera-device-select" className="rb-input min-h-[44px]" value={selectedDeviceId} onChange={(event) => onSelectDevice(event.target.value)} disabled={permissionStatus !== 'granted' || devices.length === 0}>`:
       - Jika `permissionStatus === 'pending'`: `<option value="">Memuat daftar kamera...</option>`
       - Jika `permissionStatus !== 'granted' || devices.length === 0`: `<option value="">Kamera tidak tersedia</option>`
       - Jika siap: `devices.map((device, index) => <option key={device.deviceId || index} value={device.deviceId}>{device.label || \`Kamera ${index + 1}\`}</option>)`
     - Helper text `<p className="rb-helper mt-2">`:
       - Pending: `'Menunggu izin kamera dari browser...'`
       - Ready: `'Pilihan kamera langsung diterapkan otomatis.'`
       - Lainnya: `'Izinkan akses kamera terlebih dahulu untuk memilih perangkat.'`

- [ ] **Step 3: Verifikasi format, lint, dan build**

Run: `pnpm run fmt && pnpm run fmt:check && pnpm run lint && pnpm run build`
Expected: Semua perintah exit code `0`, 0 error & 0 warning.

---

### Task 5: Root Orchestrator (`src/app.tsx`), Uji Browser, & Delivery Gate

**Files:**

- Modify: `src/app.tsx:1-23`

**Interfaces:**

- Consumes:
  - `import type { ActiveTab } from './types/photobooth';`
  - `import { useCameraDevices } from './hooks/use-camera-devices';`
  - `import { StartScreen } from './components/start-screen';`
  - `import { CameraSettingsScreen } from './components/camera-settings-screen';`
  - `import { ArrowLeft } from 'lucide-react';`
- Produces:
  - `export default App;` (root SPA zero-router dengan state `activeTab`)

- [ ] **Step 1: Ganti isi `src/app.tsx` dengan orkestrator `activeTab`**

Aturan yang dikunci:

1. Hapus seluruh markup placeholder lama (`bg-neutral-950 text-white`).
2. Simpan `const [activeTab, setActiveTab] = useState<ActiveTab>('start');` dan panggil `useCameraDevices()`.
3. `handleStart`: pindah ke `'select-frame'` jika `permissionStatus === 'granted'`, selain itu pindah ke `'camera'`.
4. Render kondisional eksplisit berbasis `activeTab`:
   - `activeTab === 'camera'` -> `<CameraSettingsScreen ... onBack={() => setActiveTab('start')} />`
   - `activeTab === 'select-frame'` -> placeholder sementara jujur (Opsi A, R-26):
     - Komentar wajib: `// TODO(task-3): replace placeholder with SelectFrameScreen`
     - Layout putih RawBlock (`flex min-h-dvh flex-col bg-rb-surface-base text-rb-content-primary`), `<header>` dengan tombol `← Kembali` (`.rb-btn rb-btn-secondary rb-btn-md`) + `<h1>Pilih Frame</h1>`, dan `<main>` berisi `.rb-card` dengan pesan `"Halaman Pilih Frame segera hadir di Task 3."` + tombol `Kembali ke Layar Awal`.
   - Default (`'start'` atau tab yang belum dibangun): `<StartScreen permissionStatus={permissionStatus} onStart={handleStart} onOpenCamera={() => setActiveTab('camera')} />`.

- [ ] **Step 2: Jalankan pengecekan otomatis penuh**

1. Run: `pnpm run fmt && pnpm run fmt:check && pnpm run lint && pnpm run build`
   Expected: Semua exit code `0`, 0 error, 0 warning.
2. Cek tidak ada em dash (`—`) di `index.html` & `src/`:
   Run: `grep -rn "—" index.html src/ || echo "ZERO_EM_DASH"`
   Expected: `ZERO_EM_DASH`.

- [ ] **Step 3: Verifikasi runtime & click-through di browser (R-35)**

Jalankan `pnpm dev` dan verifikasi setiap item berikut (catat bukti hasil setiap klik untuk laporan akhir):

1. **Load awal (`start`):** Latar putih `#FFFFFF`, teks `#000000`, popup izin browser muncul 1 kali (bukan 2x meski `<StrictMode>`).
2. **Saat izin diterima (`granted`):** Ikon kanan atas berubah jadi `Camera` hijau (`#008000`), tooltip `"Kamera siap"` tampil saat hover/fokus, LED webcam mati di Layar Awal.
3. **Klik `Setting Kamera` / ikon kamera:** Pindah ke `camera`, `<Webcam>` menyala 4:3 mirrored, dropdown `<select>` menampilkan nama kamera (bukan string kosong di Firefox), ganti opsi langsung mengganti preview, klik `← Kembali` balik ke `start` dan LED webcam mati lagi.
4. **Saat izin ditolak (`denied`) / tidak ada kamera:** Ikon kanan atas `CameraOff` merah (`#FF0000`), klik `Mulai Berfoto` mengarahkan ke `camera` yang menampilkan kotak error `#FF0000` (border + ikon + judul bold `>= 18px`) + instruksi `#000000` untuk mengaktifkan izin & memuat ulang halaman (tanpa tombol retry), dan `<select>` nonaktif (`cursor: not-allowed`).
5. **Klik `Mulai Berfoto` saat `granted`:** Pindah ke layar placeholder `'select-frame'` dan tombol `← Kembali` kembali ke `'start'`.
6. **Responsif & Aksesibilitas:** Cek lebar `375px` (Preview di atas, Daftar Kamera di bawah, 0 horizontal scroll, semua tombol `>= 44x44 px`), `768px` (2 kolom proporsional), `1280px` (2 kolom lega), zoom `200%` (tanpa klip teks error/header), dan navigasi keyboard penuh (`Tab`, `Shift+Tab`, `Enter`, `Space`, fokus terlihat jelas).
7. **Console bersih:** 0 error / warning React di DevTools Console.

- [ ] **Step 4: Jalankan `antislop` Delivery Gate & perbarui `walkthrough.md`**

Laporkan status PASS/FAIL lengkap (Block 1-4 + Human Checklist + Layoutmobile Checklist) beserta catatan click-through (R-35) sebelum menyatakan Task 1 selesai.
