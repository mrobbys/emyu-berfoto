# Task 5 (Halaman 5: Hasil Foto & Ekspor JPG 1200x1800) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (Native inline execution — dikunci user untuk proyek ini) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun **Halaman 5 (`result`: Hasil Foto)** lengkap dengan toggle `Filter Warna` (`Normal` & `Hitam Putih` kontras ringan `1.08` khusus pada foto slot), pre-bake piksel B&W + ekspor `.jpg` native `1200x1800 px` via `toJpeg` (`html-to-image`), tombol `Foto Ulang` & `Mulai Lagi`, serta menghapus placeholder terakhir di `src/app.tsx` sehingga seluruh 5 layar MVP lengkap end-to-end.

**Architecture:** Memperluas `src/types/photobooth.ts` (`FilterMode`), `src/utils/image.ts` (pre-bake piksel BT.709 + kontras `1.08`, generator nama file `emyu-berfoto-YYYYMMDD-HHmm.jpg`, dan `exportNodeToJpeg` memakai `toJpeg` `skipFonts: true`), serta `src/components/frame-preview.tsx` (`filterMode?: FilterMode` khusus pada `<img>` slot `z-[1]`). `src/components/result-screen.tsx` menampilkan layout responsif desktop `7:5` (`calc(76dvh * 2 / 3)`) & mobile stack vertikal sekaligus off-screen native export stage 2-lapis `1200x1800 px`. `src/app.tsx` mengelola state `filter` dan alur `Foto Ulang` / `Mulai Lagi`.

**Tech Stack:** React 19.3, TypeScript 7 (Vite 8.4 + `babel-plugin-react-compiler`), Tailwind CSS v4.3, `html-to-image`, `lucide-react`, `oxfmt`, `oxlint`, `pnpm`.

**Spec:** `docs/superpowers/specs/2026-12-06-result-and-export-design.md`

---

## Global Constraints

- **Tema Terang Wajib:** Latar utama `#FFFFFF` (`bg-rb-surface-base`) dengan teks `#000000` (`text-rb-content-primary`).
- **RawBlock Design System:** Sudut `0px`, tanpa shadow, border tegas `3px`/`5px`, inversi warna penuh saat aktif/hover, font `Archivo Black` / `Work Sans` / `Space Mono`, tanpa `opacity` untuk status disabled.
- **TypeScript (`tsconfig.app.json`):** Wajib `import type` (`verbatimModuleSyntax: true`), tanpa `enum` (`erasableSyntaxOnly: true`), `noUnusedLocals: true`, `noUnusedParameters: true`.
- **React 19 + React Compiler:** Jangan memutasi `.current` milik `useRef` saat fase render; pakai ternary eksplisit (bukan `&&`); bersihkan async effect dengan flag `cancelled`.
- **Linter & Formatter:** 0 error & 0 warning `oxlint` (`react/rules-of-hooks`, `react/only-export-components`), lolos `oxfmt --check`.
- **Modular & Tanpa Barrel:** Penamaan file `kebab-case`, impor langsung tanpa `index.ts`.
- **Aturan Produk Terkunci:** Filter `Hitam Putih` (luminance BT.709 + kontras `1.08`) hanya berlaku pada 2 foto slot sementara bingkai PNG MU tetap berwarna asli; ekspor `.jpg` tepat `1200x1800 px` (`quality: 0.95`, `pixelRatio: 1`, `backgroundColor: '#ffffff'`, `skipFonts: true`) via `toJpeg` `html-to-image` bernama `emyu-berfoto-YYYYMMDD-HHmm.jpg`; `Foto Ulang` kembali ke `'capture'` mempertahankan 2 foto; `Mulai Lagi` langsung reset (`photos`, `selectedFrameId`, `filter`) kembali ke `'start'` dalam 1 klik.
- **Antislop DURING (Mode 1) + Human + Layoutmobile + Code:** Zero em dash (`—`) dan zero `TODO` placeholder tersisa di `src/`; kontras WCAG AA (`21:1` teks utama, `17.14:1` chip hover, `5.14:1` sukses `#008000/#FFFFFF`, `4.00:1` judul error `18px` bold `#FF0000/#FFFFFF`); tap target `>= 44x44 px` dengan gap `>= 8px`; zero horizontal overflow; komentar 1 baris khusus menjelaskan _mengapa_.
- **Git Commit Policy:** Jangan menjalankan `git commit` otomatis saat eksekusi; commit dilakukan terpisah via `caveman-commit` setelah verifikasi selesai.

---

## Review Focus

1. **`toJpeg` menghasilkan berkas putih kosong jika off-screen offset `-9999px` atau `opacity-0` ikut ter-clone:** Menempelkan `ref` langsung pada node `fixed left-[-9999px]` menyebabkan `html-to-image` menggeser konten keluar kanvas SVG. (Dikunci di **Task 2** memakai wrapper 2 lapis + `opacity: 1` dan diverifikasi lewat inspeksi piksel aktual `export_normal.jpg` & `export_bw.jpg` di **Task 3**.)
2. **Filter `Hitam Putih` gagal diekspor di Safari/Firefox atau ikut memudarkan warna merah/emas bingkai PNG:** CSS filter di dalam `<foreignObject>` tidak konsisten lintas browser, sedangkan filter pada kontainer luar ikut menggelapkan bingkai. (Dikunci di **Task 1** lewat pre-bake piksel BT.709 `applyBwContrastPixels` + `FramePreview` filter hanya pada slot `z-[1]` dan dibuktikan pada piksel `export_bw.jpg` di **Task 3**.)
3. **CORS error / lambat saat `html-to-image` memindai stylesheet Google Fonts:** Export stage tidak memuat teks sama sekali sehingga menyalin stylesheet eksternal tidak perlu dan rawan `SecurityError`. (Dikunci di **Task 1** lewat `skipFonts: true` dan diverifikasi `0` console errors di **Task 3**.)
4. **Race condition saat user klik `Hitam Putih` lalu seketika menekan `Download Foto`:** Jika `handleDownload` menembak `toJpeg` sebelum pre-bake selesai dan ter-commit ke DOM off-screen, hasil ekspor masih berwarna `Normal`. (Dikunci di **Task 2** lewat fallback pre-bake on-demand + tunggu animation frame & `waitForImagesReady` dan diverifikasi dengan klik cepat di **Task 3**.)
5. **Pratinjau `2:3` meluber tinggi layar desktop `800px` atau terdistorsi saat dibatasi `max-h-[76dvh]`:** Menyetel tinggi maksimum tanpa batas lebar proporsional memecahkan rasio `2:3`. (Dikunci di **Task 2** memakai `md:max-w-[min(100%,calc(76dvh*2/3))]` dan diverifikasi rasio `2:3` + fit viewport `1280x800` di **Task 3**.)

---

## File Map

| File                               | Aksi   | Tanggung Jawab                                                                                                                                                              |
| :--------------------------------- | :----- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/types/photobooth.ts`          | Modify | Tambah union type `FilterMode = 'normal'                                                                                                                                    | 'bw'`. |
| `src/utils/image.ts`               | Modify | Tambah `BW_CONTRAST_FACTOR`, `EXPORT_JPEG_QUALITY`, `applyBwContrastPixels`, `applyBwFilterToDataUrl`, `buildExportFilename`, `waitForImagesReady`, dan `exportNodeToJpeg`. |
| `src/components/frame-preview.tsx` | Modify | Tambah prop opsional `filterMode?: FilterMode` (terapkan `grayscale contrast-[1.08]` hanya pada `<img>` slot foto `z-[1]`).                                                 |
| `src/components/result-screen.tsx` | Create | Halaman 5 (`result`): `<AppHeader>`, desktop `7:5` + mobile stack, `Filter Warna`, 3 CTA, feedback status, off-screen stage `1200x1800`.                                    |
| `src/app.tsx`                      | Modify | Tambah state `filter`, `handleRestart`, hubungkan `ResultScreen`, hapus placeholder `'result'` dan import tidak terpakai.                                                   |

---

### Task 1: Tipe `FilterMode`, Utilitas B&W & Ekspor JPG (`src/utils/image.ts`), dan Perluasan `FramePreview`

**Files:**

- Modify: `src/types/photobooth.ts:20-29`
- Modify: `src/utils/image.ts:1-84`
- Modify: `src/components/frame-preview.tsx:1-59`

**Interfaces:**

- Consumes: `import { toJpeg } from 'html-to-image';`, `src/types/photobooth.ts` (`FrameConfig`, `PhotoPair`)
- Produces:
  - `src/types/photobooth.ts`:
    - `export type FilterMode = 'normal' | 'bw';`
  - `src/utils/image.ts`:
    - `export const BW_CONTRAST_FACTOR = 1.08;`
    - `export const EXPORT_JPEG_QUALITY = 0.95;`
    - `export interface ExportNodeToJpegOptions { width: number; height: number; filename: string; }`
    - `export const applyBwContrastPixels = (data: Uint8ClampedArray, contrast?: number): Uint8ClampedArray => ...`
    - `export const applyBwFilterToDataUrl = (dataUrl: string, contrast?: number): Promise<string> => ...`
    - `export const buildExportFilename = (date?: Date): string => ...`
    - `export const waitForImagesReady = (container: HTMLElement): Promise<void> => ...`
    - `export const exportNodeToJpeg = (node: HTMLElement, options: ExportNodeToJpegOptions): Promise<string> => ...`
  - `src/components/frame-preview.tsx`:
    - `export interface FramePreviewProps { frame: FrameConfig; photos?: PhotoPair; filterMode?: FilterMode; className?: string; }`

- [ ] **Step 1: Tambahkan `FilterMode` di `src/types/photobooth.ts`**

Tambahkan `export type FilterMode = 'normal' | 'bw';` di bagian bawah `src/types/photobooth.ts`.

- [ ] **Step 2: Tambahkan utilitas pre-bake B&W, filename, dan `exportNodeToJpeg` di `src/utils/image.ts`**

Tambahkan tanpa mengubah fungsi capture Task 4 (`CAPTURE_SLOT_WIDTH`, `CAPTURE_SLOT_HEIGHT`, `computeCenterCropRect`, `captureVideoFrame`):

1. `import { toJpeg } from 'html-to-image';`
2. Konstanta `export const BW_CONTRAST_FACTOR = 1.08;` dan `export const EXPORT_JPEG_QUALITY = 0.95;`.
3. `applyBwContrastPixels(data, contrast = BW_CONTRAST_FACTOR)`:
   - Loop `for (let i = 0; i < data.length; i += 4)`:
     - `const lum = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];`
     - `const value = Math.max(0, Math.min(255, Math.round((lum - 128) * contrast + 128)));`
     - Set `data[i] = value; data[i + 1] = value; data[i + 2] = value;` (biarkan `data[i + 3]` alpha tetap utuh).
   - Kembalikan `data`.
4. `applyBwFilterToDataUrl(dataUrl, contrast = BW_CONTRAST_FACTOR)`:
   - Muat `dataUrl` ke `new Image()`, tunggu `onload` / `onerror`.
   - Gambar ke off-screen `<canvas>` ukuran `img.naturalWidth x img.naturalHeight`, ambil `ImageData`, jalankan `applyBwContrastPixels(imageData.data, contrast)`, tulis balik dengan `ctx.putImageData(imageData, 0, 0)`, lalu kembalikan `canvas.toDataURL('image/jpeg', EXPORT_JPEG_QUALITY)` (komentar 1 baris menjelaskan pre-bake piksel menghindari inkonsistensi CSS filter SVG `<foreignObject>` di Safari).
5. `buildExportFilename(date = new Date())`:
   - Zero-pad 2 digit `month`, `day`, `hours`, `minutes` dari waktu lokal (`getFullYear`, `getMonth() + 1`, `getDate`, `getHours`, `getMinutes`) -> kembalikan `` `emyu-berfoto-${year}${month}${day}-${hours}${minutes}.jpg` ``.
6. `waitForImagesReady(container)`:
   - Ambil semua `<img>` di `container`, tunggu tiap gambar `complete && naturalWidth > 0` (pasang listener `load`/`error` bila belum `complete`), lalu jalankan `img.decode?.().catch(() => undefined)` secara paralel, dilanjutkan menunggu 2 `requestAnimationFrame` agar browser selesai paint.
7. `exportNodeToJpeg(node, { width, height, filename })`:
   - `await waitForImagesReady(node);`
   - Panggil `toJpeg(node, { width, height, canvasWidth: width, canvasHeight: height, pixelRatio: 1, quality: EXPORT_JPEG_QUALITY, backgroundColor: '#ffffff', skipFonts: true })` (komentar 1 baris menjelaskan `skipFonts: true` menghindari CORS stylesheet eksternal karena export stage hanya berisi gambar).
   - Buat `<a href={dataUrl} download={filename}>`, klik secara terprogram, lalu kembalikan `dataUrl`.

- [ ] **Step 3: Perluas `FramePreview` di `src/components/frame-preview.tsx`**

Tambahkan prop opsional `filterMode = 'normal'` pada `FramePreviewProps` (`import type { FilterMode, FrameConfig, PhotoPair } from '../types/photobooth';`). Pada `<img src={photoSrc} ... />` di dalam slot `z-[1]`, terapkan kelas ternary eksplisit:

- `filterMode === 'bw' ? 'h-full w-full object-cover grayscale contrast-[1.08]' : 'h-full w-full object-cover'`
- Pastikan `<img src={frame.imageUrl} ... />` di `z-[2]` tidak disentuh filter agar bingkai PNG MU selalu berwarna penuh.

- [ ] **Step 4: Verifikasi pure helpers di Node 24, format, lint, dan build**

Run: `node -e "import('./src/utils/image.ts').then(async (m) => { const assert = await import('node:assert/strict'); const px = new Uint8ClampedArray([0, 255, 0, 255, 255, 255, 255, 128, 0, 0, 0, 255]); m.applyBwContrastPixels(px, 1.08); assert.equal(px[0], px[1]); assert.equal(px[1], px[2]); assert.equal(px[3], 255); assert.ok(px[0] > 180 && px[0] < 200); assert.deepEqual([...px.slice(4, 8)], [255, 255, 255, 128]); assert.deepEqual([...px.slice(8, 12)], [0, 0, 0, 255]); assert.equal(m.buildExportFilename(new Date(2026, 11, 6, 9, 5)), 'emyu-berfoto-20261206-0905.jpg'); console.log('RESULT_UTILS_OK'); })" && pnpm exec oxfmt src/types/photobooth.ts src/utils/image.ts src/components/frame-preview.tsx && pnpm run fmt:check && pnpm run lint && pnpm run build`
Expected: `RESULT_UTILS_OK`, exit code `0`, `0` warning/error.

---

### Task 2: Halaman 5 (`ResultScreen`: Hasil Foto, Filter Warna, & Off-screen Export Stage `1200x1800`)

**Files:**

- Create: `src/components/result-screen.tsx`

**Interfaces:**

- Consumes:
  - `import { Camera, Download, RotateCcw } from 'lucide-react';`
  - `import { useEffect, useRef, useState } from 'react';`
  - `import type { FilterMode, FrameConfig } from '../types/photobooth';`
  - `import { applyBwFilterToDataUrl, buildExportFilename, exportNodeToJpeg } from '../utils/image';`
  - `import { AppHeader } from './app-header';`
  - `import { FramePreview } from './frame-preview';`
- Produces:
  - `export interface ResultScreenProps { frame: FrameConfig; photos: readonly [string, string]; filter: FilterMode; onSelectFilter: (filter: FilterMode) => void; onRetake: () => void; onRestart: () => void; }`
  - `export const ResultScreen = (props: ResultScreenProps) => ...`

- [ ] **Step 1: Implementasikan `ResultScreen` di `src/components/result-screen.tsx`**

Detail yang dikunci dari spec:

1. State & cache pre-bake anti-race:
   - `const exportStageRef = useRef<HTMLDivElement>(null);`
   - `const [bwCache, setBwCache] = useState<{ source0: string; source1: string; pair: readonly [string, string] } | null>(null);`
   - `const [exportStatus, setExportStatus] = useState<'idle' | 'exporting' | 'success' | 'error'>('idle');`
   - `const [lastFilename, setLastFilename] = useState<string>('');`
   - Derived saat render:
     - `const isExporting = exportStatus === 'exporting';`
     - `const photo0 = photos[0]; const photo1 = photos[1];`
     - `const activeBwPhotos = bwCache !== null && bwCache.source0 === photo0 && bwCache.source1 === photo1 ? bwCache.pair : null;`
2. Background pre-bake `useEffect([filter, photo0, photo1, activeBwPhotos])`:
   - Jika `filter !== 'bw' || activeBwPhotos !== null`, langsung return.
   - Jalankan `Promise.all([applyBwFilterToDataUrl(photo0), applyBwFilterToDataUrl(photo1)])` dengan flag `cancelled = false`, lalu simpan `setBwCache({ source0: photo0, source1: photo1, pair: [bw0, bw1] })` jika `!cancelled`.
3. Handler `handleSelectFilter(nextFilter: FilterMode)`:
   - Jika `isExporting`, return.
   - Reset `exportStatus` ke `'idle'` bila sebelumnya `'success'` atau `'error'`, lalu panggil `onSelectFilter(nextFilter)`.
4. Handler `handleDownload()`:
   - Jika `isExporting || exportStageRef.current === null`, return.
   - `setExportStatus('exporting');`
   - Di dalam `try`:
     - Jika `filter === 'bw' && activeBwPhotos === null`:
       - Hitung on-demand `const [bw0, bw1] = await Promise.all([applyBwFilterToDataUrl(photo0), applyBwFilterToDataUrl(photo1)]);`
       - Simpan `setBwCache({ source0: photo0, source1: photo1, pair: [bw0, bw1] });`
       - Tunggu 2 `requestAnimationFrame` (`await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));`) agar React selesai menempelkan `src` B&W baru pada off-screen stage sebelum `exportNodeToJpeg` membaca elemen `<img>`.
     - Ambil `const stageNode = exportStageRef.current;` (guard `if (stageNode === null) throw new Error('Export stage unavailable');`).
     - `const filename = buildExportFilename();`
     - `await exportNodeToJpeg(stageNode, { width: frame.nativeWidth, height: frame.nativeHeight, filename });`
     - `setLastFilename(filename); setExportStatus('success');`
   - Di `catch`: `setExportStatus('error');`.
5. Tata letak responsif & aksesibilitas:
   - Root: `<div className="flex min-h-dvh flex-col overflow-x-clip bg-rb-surface-base text-rb-content-primary">`
   - `<AppHeader title="Hasil Foto" />` (kiri kosong, kanan `Hasil Foto`).
   - `<main className="mx-auto flex w-full max-w-5xl flex-1 items-start px-4 py-5 sm:px-6 sm:py-6 md:items-center md:py-8 lg:px-8">`
   - `<div className="grid w-full grid-cols-1 gap-6 md:grid-cols-12 md:items-center md:gap-8 lg:gap-10">`
   - **Kolom Kiri (`min-w-0 md:col-span-7`):**
     - `<h2 className="rb-label mb-3 text-center">Hasil Foto</h2>`
     - `<div className="mx-auto w-full max-w-[340px] border-[5px] border-rb-black bg-rb-white p-2 sm:max-w-[380px] md:max-w-[min(100%,calc(76dvh*2/3))]">`
       - `<FramePreview frame={frame} photos={photos} filterMode={filter} />`
     - `</div>`
   - **Kolom Kanan (`min-w-0 md:col-span-5`):**
     - `.rb-card p-4 md:p-5`:
       - `<h2 id="result-filter-label" className="rb-label mb-3">Filter Warna</h2>`
       - `<div role="group" aria-labelledby="result-filter-label" className="grid grid-cols-2 gap-2">`
         - Tombol `Normal` & `Hitam Putih`: `.rb-chip min-h-[44px] min-w-[44px] border-[3px] px-3 text-sm font-bold`, `data-active`, `aria-pressed`, `disabled={isExporting}`.
     - 3 tombol vertikal (`mt-5 flex flex-col gap-3`):
       - `Download Foto` (`.rb-btn rb-btn-primary rb-btn-lg w-full`, `<Download size={20} aria-hidden="true" />`, `disabled={isExporting}`, teks `isExporting ? 'Menyimpan...' : 'Download Foto'`).
       - `Foto Ulang` (`.rb-btn rb-btn-secondary rb-btn-lg w-full`, `<Camera size={20} aria-hidden="true" />`, `disabled={isExporting}`, `onClick={onRetake}`).
       - `Mulai Lagi` (`.rb-btn rb-btn-secondary rb-btn-lg w-full`, `<RotateCcw size={20} aria-hidden="true" />`, `disabled={isExporting}`, `onClick={onRestart}`).
     - Feedback status (ternary eksplisit):
       - `isExporting`: `<p role="status" aria-live="polite" className="sr-only">Sedang menyiapkan file foto JPG...</p>`
       - `exportStatus === 'success'`: `<p role="status" aria-live="polite" className="mt-3 border-2 border-rb-success bg-rb-white px-3 py-2 font-mono text-xs font-bold break-all text-rb-success">Mengunduh foto: {lastFilename}</p>` (auto-hide setelah `3 detik` lewat `useEffect` + `clearTimeout`).
       - `exportStatus === 'error'`: `<div role="alert" className="mt-3 border-[3px] border-rb-error bg-rb-white px-3 py-2.5"><p className="text-lg font-bold text-rb-error">Gagal menyimpan foto</p><p className="mt-1 text-sm text-rb-content-primary">Coba tekan Download Foto sekali lagi.</p></div>`
   - **Off-screen Native Export Stage (`1200x1800`):**
     - Wrapper luar `aria-hidden="true" className="pointer-events-none fixed top-0 left-[-9999px] z-[-1] overflow-hidden"` (komentar 1 baris menjelaskan pemisahan wrapper agar `toJpeg` tidak meng-clone offset `-9999px`).
     - Div dalam `<div ref={exportStageRef} style={{ width: frame.nativeWidth, height: frame.nativeHeight }}>` berisi `<FramePreview frame={frame} photos={filter === 'bw' && activeBwPhotos !== null ? activeBwPhotos : photos} filterMode="normal" />`.

- [ ] **Step 2: Verifikasi format, lint, dan build**

Run: `pnpm exec oxfmt src/components/result-screen.tsx && pnpm run fmt:check && pnpm run lint && pnpm run build`
Expected: Exit code `0`, `0` warning/error.

---

### Task 3: Integrasi Root (`src/app.tsx`), Uji End-to-End 5 Layar + Piksel `.jpg` `1200x1800`, & Delivery Gate

**Files:**

- Modify: `src/app.tsx:1-130`

**Interfaces:**

- Consumes:
  - `import { ResultScreen } from './components/result-screen';`
  - `import type { ActiveTab, DelaySeconds, FilterMode, PhotoPair, PhotoSlotIndex } from './types/photobooth';`
- Produces:
  - Root `App` lengkap 5 layar (`start`, `camera`, `select-frame`, `capture`, `result`) tanpa placeholder tersisa.

- [ ] **Step 1: Perbarui `src/app.tsx`**

Aturan yang dikunci:

1. Hapus impor `AppHeader` dan `FramePreview` yang tidak lagi dibutuhkan langsung di `src/app.tsx`.
2. Tambah `const [filter, setFilter] = useState<FilterMode>('normal');`.
3. Tambah `handleRestart`:
   - `setPhotos([null, null]); setSelectedFrameId(null); setFilter('normal'); setActiveTab('start');`
4. Ganti blok `if (activeTab === 'result')`:
   - Jika `selectedFrame !== null && photos[0] !== null && photos[1] !== null`: render `<ResultScreen frame={selectedFrame} photos={[photos[0], photos[1]]} filter={filter} onSelectFilter={setFilter} onRetake={() => setActiveTab('capture')} onRestart={handleRestart} />`.
   - Jika tidak terpenuhi (defensif): fallback ke `<CaptureScreen ... />` (jika `selectedFrame !== null`) atau `<SelectFrameScreen ... />`.

- [ ] **Step 2: Jalankan pengecekan statis penuh**

Run: `pnpm exec oxfmt index.html src/ docs/superpowers/ && pnpm run fmt:check && pnpm run lint && pnpm run build && (grep -rn "—" index.html src/ || echo "ZERO_EM_DASH") && (grep -rn "TODO" src/ || echo "ZERO_TODO")`
Expected: Semua exit code `0`, `0` warning/error, `ZERO_EM_DASH`, `ZERO_TODO`.

- [ ] **Step 3: Verifikasi end-to-end 5 layar + kualitas file `.jpg` `1200x1800` di Chromium headless (R-35)**

Jalankan skrip `scratch/verify_task5.mjs` (menggunakan `http://localhost:5173/` atau fallback server lokal + fake camera stream) yang memverifikasi seluruh poin berikut (`0` console errors):

1. **Alur lengkap 5 layar:** `start` -> `camera` -> `Kembali` (`start`) -> `Mulai Berfoto` (`select-frame`, pilih Frame 1) -> `Lanjut Ke Sesi Foto` (`capture`, sekuens otomatis 2 pose `920x690`) -> `Lihat Hasil Foto` (`result`).
2. **State awal `result` (`1280x800`):** Header `Hasil Foto` (tanpa tombol kiri), layout desktop `7:5` (`leftPreview < leftControls`), rasio preview tepat `2:3` dan tinggi muat di viewport `800px`, `Normal` aktif (`aria-pressed="true"`), `Hitam Putih` tidak aktif, 3 tombol aksi (`Download Foto`, `Foto Ulang`, `Mulai Lagi`).
3. **Ekspor `.jpg` mode `Normal`:** Intercept `HTMLAnchorElement.prototype.click`, klik `Download Foto` -> nama file cocok `/^emyu-berfoto-\d{8}-\d{4}\.jpg$/`, status sukses tampil (`Foto tersimpan: ...`, warna `#008000`), simpan ke `scratch/export_normal.jpg`, verifikasi dengan Python PIL: format `JPEG`, ukuran tepat **`1200 x 1800 px`**, dan piksel di Slot 1 `(600, 475)` berwarna hijau (non-grayscale: `G - R > 40`).
4. **Toggle `Hitam Putih` + klik cepat `Download Foto` (uji anti-race):**
   - Klik `Hitam Putih` -> cek di DOM bahwa `<img>` foto di Slot 1/2 memiliki CSS filter `grayscale`, sementara `<img>` overlay `frame-1.png` memiliki `filter === 'none'`.
   - Langsung klik `Download Foto` -> simpan ke `scratch/export_bw.jpg`, verifikasi dengan Python PIL:
     - Format `JPEG`, ukuran tepat **`1200 x 1800 px`**.
     - Piksel tengah Slot 1 `(600, 475)` dan Slot 2 `(600, 1205)` bersifat grayscale (`max(R,G,B) - min(R,G,B) <= 6`).
     - Piksel merah pada bingkai MU (misal `x=70, y=500`) tetap berwarna merah penuh (`R - B > 40`, membuktikan bingkai frame tidak ikut hitam-putih!).
5. **Uji `Foto Ulang`:** Klik `Foto Ulang` -> kembali ke `'capture'` dengan kedua foto tetap terpasang (`SELESAI 2/2`, `Lihat Hasil Foto` aktif) -> klik `Lihat Hasil Foto` kembali ke `'result'`.
6. **Uji responsif & zoom 200%:** Verifikasi `1280x800`, `768x1024`, `375x667`, `320x640`, dan `200%` font resize (`32px` di `375px`): `0` horizontal overflow, semua tombol `>= 44x44 px`.
7. **Uji `Mulai Lagi` (1-klik reset penuh):** Klik `Mulai Lagi` -> kembali ke `'start'` (`EMYU BERFOTO`) -> klik `Mulai Berfoto` -> masuk `'select-frame'` dengan `selectedFrameId === null` (`Lanjut Ke Sesi Foto` kembali `disabled`, 0 badge `TERPILIH`) -> pilih Frame 2 -> masuk `'capture'` dengan `Ambil Foto 0/2` (`photos` ter-reset).
8. **Inspeksi visual (`read_file`):** Ambil dan periksa langsung screenshot Desktop `Normal`, Desktop `Hitam Putih`, Mobile `375px`, serta file asli `scratch/export_normal.jpg` dan `scratch/export_bw.jpg`.

- [ ] **Step 4: Jalankan `antislop` Delivery Gate final seluruh aplikasi & perbarui `walkthrough.md`**

Laporkan status PASS/FAIL Delivery Gate (termasuk bukti R-35 seluruh 5 layar dan verifikasi file `.jpg` aktual) serta tambahkan entri Task 5 di `walkthrough.md`.
