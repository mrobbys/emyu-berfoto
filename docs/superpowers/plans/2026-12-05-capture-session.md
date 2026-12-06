# Task 4 (Halaman 4: Sesi Foto / Capture) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (Native inline execution — dikunci user untuk proyek ini) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun **Halaman 4 (`capture`: Sesi Foto)** lengkap dengan utilitas center-crop kanvas `4:3` (`920x690 px`) + mirror sync, state machine sekuens otomatis 2 pose + audio `beep.wav`/`shutter.wav` + `Retake 1`/`Retake 2` + `Batalkan`, `FlashOverlay` terbatas di kotak kamera, tata letak desktop `3:6:3` + reflow mobile 3-state, serta integrasi state di `src/app.tsx` menuju placeholder jujur `'result'` (`// TODO(task-5)`).

**Architecture:** Logika dibagi bersih sesuai Pendekatan 1 yang disepakati: `src/utils/image.ts` menangani perhitungan center-crop murni dan ekspor snapshot kanvas `920x690`; `src/utils/camera-error.ts` menyatukan copy error kamera antara `CameraSettingsScreen` dan `CaptureScreen`; `src/hooks/use-capture-sequence.ts` mengelola antrean slot terpadu (`[0, 1]`, `[0]`, `[1]`), timer countdown/jeda `1.5s`, audio `use-sound`, flash `250ms`, dan pembersihan timer anti-bocor; `src/components/flash-overlay.tsx` dan `src/components/capture-screen.tsx` fokus murni pada UI RawBlock dan aksesibilitas.

**Tech Stack:** React 19.3, TypeScript 7 (Vite 8.4 + `babel-plugin-react-compiler`), Tailwind CSS v4.3, `react-webcam`, `use-sound`, `lucide-react`, `oxfmt`, `oxlint`, `pnpm`.

**Spec:** `docs/superpowers/specs/2026-12-05-capture-session-design.md`

---

## Global Constraints

- **Tema Terang Wajib:** Latar utama `#FFFFFF` (`bg-rb-surface-base`) dengan teks `#000000` (`text-rb-content-primary`).
- **RawBlock Design System:** Sudut `0px`, tanpa shadow, border tegas `3px`/`5px`, inversi warna penuh saat aktif/hover, font `Archivo Black` / `Work Sans` / `Space Mono`, tanpa `opacity` untuk status disabled.
- **TypeScript (`tsconfig.app.json`):** Wajib `import type` (`verbatimModuleSyntax: true`), tanpa `enum` (`erasableSyntaxOnly: true`), `noUnusedLocals: true`, `noUnusedParameters: true`.
- **React 19 + React Compiler:** Jangan memutasi `.current` milik `useRef` saat fase render; sinkronkan ref di `useEffect` atau event handler; gunakan updater fungsional `setPhotos((prev) => ...)` dan ternary eksplisit (bukan `&&`).
- **Linter & Formatter:** 0 error & 0 warning `oxlint` (`react/rules-of-hooks`, `react/only-export-components`), lolos `oxfmt --check`.
- **Modular & Tanpa Barrel:** Penamaan file `kebab-case`, impor langsung ke file tanpa `index.ts`.
- **Aset Statis Final:** Gunakan langsung `/sounds/beep.wav`, `/sounds/shutter.wav`, `/frames/frame-1.png`, dan `/frames/frame-2.png` tanpa mengubah/menimpa aset tersebut.
- **Aturan Produk Terkunci:** Label tombol utama `Ambil Foto 0/2` -> `Ambil Foto 1/2` -> `Foto Ulang Semua` (dan `Batalkan` saat aktif); tanpa tombol mute audio; `Ganti Frame` mempertahankan `photos`; `Foto Ulang Semua` langsung countdown tanpa menghapus foto lama sebelum shutter menembak; tetap bertahan di `'capture'` setelah `2/2`; `Lihat Hasil Foto` menuju placeholder jujur `'result'` (`// TODO(task-5)`).
- **Antislop DURING (Mode 1) + Human + Layoutmobile + Code:** Zero em dash (`—`) di UI/kode; kontras WCAG AA terverifikasi (`21:1` overlay solid `#000000/#FFFFFF`, `4.00:1` `.rb-btn-destructive .rb-btn-lg` `18px` bold, `5.25:1` hover `#FF0000/#000000`, `17.14:1` `#000000/#E8E8E8`); touch target `>= 44x44 px` dengan gap `>= 8px`; reflow 3-state (phone/tablet/desktop) tanpa overflow horizontal; `FlashOverlay` `absolute inset-0` + `motion-safe:block`; komentar 1 baris khusus menjelaskan _mengapa_.
- **Git Commit Policy:** Jangan menjalankan `git commit` otomatis saat eksekusi; commit dilakukan terpisah via `caveman-commit` setelah verifikasi selesai.

---

## Review Focus

1. **Distorsi rasio atau mismatch crop pada webcam `16:9` desktop & kamera portrait mobile `9:16`:** Tanpa center-crop `4:3` yang meniru `object-cover`, hasil foto bisa gepeng atau berbeda dari viewfinder. (Dikunci di **Task 1** pada `computeCenterCropRect` + `captureVideoFrame` dan diuji lewat assert Node 24 + verifikasi dimensi aktual `920x690` di **Task 4**.)
2. **Timer bocor / menimpa foto lama setelah klik `Batalkan`, `Ganti Frame`, unmount, atau kamera error:** Callback `setTimeout` yang tidak dijaga token `runIdRef` + `clearTimeout` akan tetap menembak shutter di latar belakang. (Dikunci di **Task 2** via `runIdRef`, cleanup unmount, dan `cancel()`, serta diuji di **Task 4** pada skenario klik `Batalkan` saat `Foto Ulang Semua` agar foto lama tetap utuh.)
3. **Capture gagal / blank bila tombol `Ambil Foto` diklik saat `<Webcam>` masih inisialisasi (`readyState < 2`):** Transisi masuk ke `capture` atau ganti kamera butuh jeda singkat sebelum frame video tersedia. (Dikunci di **Task 1** lewat guard `video.readyState < 2 -> null`, **Task 2** abort aman ke `'idle'` bila `onCaptureSlot` return `false`, dan **Task 3** gate `isVideoReady` dari `onUserMedia`.)
4. **Kontras teks overlay gagal di atas latar kamera terang & flash macet saat `prefers-reduced-motion: reduce`:** Teks putih tanpa latar solid hilang di atas cahaya terang, dan mengandalkan `animationend` membuat overlay tersangkut saat reduced motion aktif. (Dikunci di **Task 2** & **Task 3** lewat blok solid `#000000/#FFFFFF` `21:1` dan `FlashOverlay` `hidden motion-safe:block` + timer JS `250ms`, diuji di **Task 4** dengan emulasi `prefers-reduced-motion: reduce`.)
5. **Layout meluber atau tap target `< 44px` di layar sempit `320px` & tablet `768px`:** Baris chip padat di `320px` rawan terpotong atau melanggar target sentuh, sedangkan kamera tanpa batas lebar di `768px` bisa terlalu tinggi. (Dikunci di **Task 3** lewat reflow 3-state `grid-cols-1` / `sm:grid-cols-2 max-w-2xl` / `lg:grid-cols-12 max-w-7xl` + `min-h-[44px] min-w-[44px]` dan diverifikasi di **Task 4** pada `320px`, `375px`, `768px`, `1024px`, `1280px`, dan `200%` zoom.)

---

## File Map

| File                                        | Aksi   | Tanggung Jawab                                                                                                                  |
| :------------------------------------------ | :----- | :------------------------------------------------------------------------------------------------------------------------------ |
| `src/types/photobooth.ts`                   | Modify | Tambah `DelaySeconds`, `PhotoSlotIndex`, dan `CapturePhase`.                                                                    |
| `src/index.css`                             | Modify | Tambah `:hover`, `:focus-visible`, dan `:disabled` pada `.rb-chip` agar kontrol pengaturan & filter nanti aksesibel penuh.      |
| `src/utils/camera-error.ts`                 | Create | Helper bersama `getCameraErrorCopy(reason)` untuk `CameraSettingsScreen` dan `CaptureScreen`.                                   |
| `src/components/camera-settings-screen.tsx` | Modify | Pakai `getCameraErrorCopy` dari `src/utils/camera-error.ts` untuk menghapus duplikasi.                                          |
| `src/utils/image.ts`                        | Create | `CAPTURE_SLOT_WIDTH`, `CAPTURE_SLOT_HEIGHT`, `computeCenterCropRect`, dan `captureVideoFrame` (`920x690` `4:3` + mirror sync).  |
| `src/hooks/use-capture-sequence.ts`         | Create | `resolveAutoCaptureQueue` dan hook `useCaptureSequence` (countdown, jeda `1.5s`, `use-sound`, flash `250ms`, cancel, live msg). |
| `src/components/flash-overlay.tsx`          | Create | Overlay flash putih `absolute inset-0` khusus di kotak kamera dengan `motion-safe:block`.                                       |
| `src/components/capture-screen.tsx`         | Create | Halaman 4 (`capture`): `<AppHeader>`, live region tunggal, kamera + overlay + 2 CTA, panel pengaturan, `FramePreview` + retake. |
| `src/app.tsx`                               | Modify | Tambah state `photos`, `delaySeconds`, `isMirrored`; hubungkan `CaptureScreen`; tambah placeholder jujur `'result'` (Task 5).   |

---

### Task 1: Fondasi Tipe, Aksesibilitas `.rb-chip`, Error Kamera Bersama, & Utilitas Capture `4:3`

**Files:**

- Modify: `src/types/photobooth.ts:1-23`
- Modify: `src/index.css:325-349`
- Create: `src/utils/camera-error.ts`
- Modify: `src/components/camera-settings-screen.tsx:1-51`
- Create: `src/utils/image.ts`

**Interfaces:**

- Consumes: `src/types/photobooth.ts` (`CameraErrorReason`), `src/index.css` (`.rb-chip` tokens)
- Produces:
  - `src/types/photobooth.ts`:
    - `export type DelaySeconds = 3 | 5 | 10;`
    - `export type PhotoSlotIndex = 0 | 1;`
    - `export type CapturePhase = 'idle' | 'countdown' | 'intermission';`
  - `src/utils/camera-error.ts`:
    - `export interface CameraErrorCopy { title: string; description: string; }`
    - `export const getCameraErrorCopy = (reason: CameraErrorReason | null): CameraErrorCopy => ...`
  - `src/utils/image.ts`:
    - `export const CAPTURE_SLOT_WIDTH = 920;`
    - `export const CAPTURE_SLOT_HEIGHT = 690;`
    - `export interface CropRect { sx: number; sy: number; sw: number; sh: number; }`
    - `export interface CaptureVideoFrameOptions { mirror: boolean; width?: number; height?: number; quality?: number; }`
    - `export const computeCenterCropRect = (sourceWidth: number, sourceHeight: number, targetAspect?: number): CropRect | null => ...`
    - `export const captureVideoFrame = (video: HTMLVideoElement | null, options: CaptureVideoFrameOptions): string | null => ...`

- [ ] **Step 1: Tambahkan `DelaySeconds`, `PhotoSlotIndex`, dan `CapturePhase` di `src/types/photobooth.ts`**

Tambahkan 3 union type tersebut di bawah `PhotoPair` tanpa mengubah tipe yang sudah ada.

- [ ] **Step 2: Lengkapi state interaksi `.rb-chip` di `src/index.css`**

Tepat setelah blok `.rb-chip[data-active='true'], .rb-chip-active` di `src/index.css`, tambahkan:

- `.rb-chip:hover:not(:disabled):not([data-active='true'])` -> `background-color: var(--color-rb-surface-hover);`
- `.rb-chip:focus-visible` -> `outline: 3px solid var(--color-rb-black); outline-offset: 2px;`
- `.rb-chip:disabled` -> `background-color: var(--color-rb-surface-sunken); color: var(--color-rb-content-tertiary); border-color: var(--color-rb-border-disabled); cursor: not-allowed;`

- [ ] **Step 3: Ekstrak `getCameraErrorCopy` ke `src/utils/camera-error.ts` dan pakai di `src/components/camera-settings-screen.tsx`**

Pindahkan fungsi `getCameraErrorCopy` verbatim dari `src/components/camera-settings-screen.tsx` (beserta 5 case: `'not-found'`, `'denied'`, `'in-use'`, `'unsupported'`, `default`) ke `src/utils/camera-error.ts` memakai `import type { CameraErrorReason } from '../types/photobooth';`, lalu impor kembali di `src/components/camera-settings-screen.tsx`.

- [ ] **Step 4: Buat `src/utils/image.ts`**

Implementasikan `CAPTURE_SLOT_WIDTH = 920`, `CAPTURE_SLOT_HEIGHT = 690`, `CAPTURE_JPEG_QUALITY = 0.92`, `computeCenterCropRect`, dan `captureVideoFrame`:

- `computeCenterCropRect(sourceWidth, sourceHeight, targetAspect = 4 / 3)`:
  - Kembalikan `null` jika `sourceWidth <= 0 || sourceHeight <= 0 || targetAspect <= 0`.
  - Jika `sourceWidth / sourceHeight > targetAspect`: `sh = sourceHeight`, `sw = sourceHeight * targetAspect`, `sx = (sourceWidth - sw) / 2`, `sy = 0`.
  - Sebaliknya: `sw = sourceWidth`, `sh = sourceWidth / targetAspect`, `sx = 0`, `sy = (sourceHeight - sh) / 2`.
- `captureVideoFrame(video, options)`:
  - Guard `!video || video.readyState < 2 || video.videoWidth <= 0 || video.videoHeight <= 0` -> `return null`.
  - Ambil `width = options.width ?? CAPTURE_SLOT_WIDTH`, `height = options.height ?? CAPTURE_SLOT_HEIGHT`, `quality = options.quality ?? CAPTURE_JPEG_QUALITY`.
  - Hitung `crop = computeCenterCropRect(video.videoWidth, video.videoHeight, width / height)` -> jika `null`, kembalikan `null`.
  - Buat off-screen `<canvas>` ukuran `width x height`, ambil context `2d` (`null`-check).
  - Jika `options.mirror`: `ctx.save(); ctx.translate(width, 0); ctx.scale(-1, 1);`.
  - `ctx.drawImage(video, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, width, height);`
  - Jika `options.mirror`: `ctx.restore();`.
  - Kembalikan `canvas.toDataURL('image/jpeg', quality)`.

- [ ] **Step 5: Verifikasi pure helpers dengan Node 24, format, lint, dan build**

Run: `node -e "import('./src/utils/image.ts').then(async (m) => { const assert = await import('node:assert/strict'); assert.deepEqual(m.computeCenterCropRect(1280, 720), { sx: 160, sy: 0, sw: 960, sh: 720 }); assert.deepEqual(m.computeCenterCropRect(640, 480), { sx: 0, sy: 0, sw: 640, sh: 480 }); assert.deepEqual(m.computeCenterCropRect(720, 1280), { sx: 0, sy: 370, sw: 720, sh: 540 }); assert.equal(m.computeCenterCropRect(0, 480), null); assert.equal(m.captureVideoFrame(null, { mirror: true }), null); console.log('IMAGE_UTILS_OK'); })" && node -e "import('./src/utils/camera-error.ts').then(async (m) => { const assert = await import('node:assert/strict'); assert.equal(m.getCameraErrorCopy('denied').title, 'Izin kamera ditolak'); assert.equal(m.getCameraErrorCopy('not-found').title, 'Kamera tidak ditemukan'); console.log('CAMERA_ERROR_OK'); })" && pnpm exec oxfmt src/types/photobooth.ts src/index.css src/utils/camera-error.ts src/utils/image.ts src/components/camera-settings-screen.tsx && pnpm run fmt:check && pnpm run lint && pnpm run build`
Expected: `IMAGE_UTILS_OK`, `CAMERA_ERROR_OK`, dan seluruh pengecekan exit code `0` dengan `0` warning/error.

---

### Task 2: Hook Sekuens Pemotretan (`useCaptureSequence`) & `FlashOverlay`

**Files:**

- Create: `src/hooks/use-capture-sequence.ts`
- Create: `src/components/flash-overlay.tsx`

**Interfaces:**

- Consumes:
  - `import useSound from 'use-sound';`
  - `import type { CapturePhase, DelaySeconds, PhotoPair, PhotoSlotIndex } from '../types/photobooth';`
- Produces:
  - `src/hooks/use-capture-sequence.ts`:
    - `export const COUNTDOWN_TICK_MS = 1000;`
    - `export const POSE_INTERMISSION_MS = 1500;`
    - `export const FLASH_DURATION_MS = 250;`
    - `export const resolveAutoCaptureQueue = (photos: PhotoPair): readonly PhotoSlotIndex[] => ...`
    - `export interface UseCaptureSequenceOptions { delaySeconds: DelaySeconds; onCaptureSlot: (slotIndex: PhotoSlotIndex) => boolean; }`
    - `export interface UseCaptureSequenceReturn { phase: CapturePhase; isCapturing: boolean; activeSlot: PhotoSlotIndex | null; countdownValue: number | null; isRetakeMode: boolean; isFlashing: boolean; announcement: string; startAutoCapture: (photos: PhotoPair) => void; startRetake: (slotIndex: PhotoSlotIndex) => void; cancel: () => void; }`
    - `export const useCaptureSequence = (options: UseCaptureSequenceOptions): UseCaptureSequenceReturn => ...`
  - `src/components/flash-overlay.tsx`:
    - `export interface FlashOverlayProps { active: boolean; }`
    - `export const FlashOverlay = ({ active }: FlashOverlayProps) => ...`

- [ ] **Step 1: Implementasikan `src/hooks/use-capture-sequence.ts`**

Aturan state machine dan safety yang dikunci:

1. `resolveAutoCaptureQueue(photos)`:
   - Jika `photos[0] === null && photos[1] === null` -> `[0, 1]`
   - Jika `photos[0] !== null && photos[1] === null` -> `[1]`
   - Jika `photos[0] === null && photos[1] !== null` -> `[0]`
   - Jika `photos[0] !== null && photos[1] !== null` -> `[0, 1]` (`Foto Ulang Semua`)
2. Audio:
   - `const [playBeep] = useSound('/sounds/beep.wav', { volume: 0.8, interrupt: true });`
   - `const [playShutter] = useSound('/sounds/shutter.wav', { volume: 0.9, interrupt: true });`
   - Buat helper privat `safePlay(fn)` dengan `try { fn(); } catch { /* Ignore audio playback blocks in restricted environments. */ }`.
3. Sinkronisasi ref aman React Compiler:
   - Simpan `delaySeconds`, `onCaptureSlot`, `playBeep`, dan `playShutter` pada ref yang diperbarui di dalam `useEffect` (jangan mutasi `.current` saat render).
   - Simpan `runIdRef = useRef(0)`, `stepTimerRef = useRef<number | null>(null)`, dan `flashTimerRef = useRef<number | null>(null)`.
4. Alur `runQueue(slots: readonly PhotoSlotIndex[], isRetake: boolean)`:
   - Naikkan `runIdRef.current += 1` dan bersihkan `stepTimerRef`. Simpan `const runId = runIdRef.current`.
   - Fungsi rekursif `runSlotAt(queueIndex: number)`:
     - `const slot = slots[queueIndex];`
     - `const initialCount = delaySecondsRef.current;`
     - Set `phase = 'countdown'`, `activeSlot = slot`, `countdownValue = initialCount`, `isRetakeMode = isRetake`, `announcement = isRetake ? \`Ulangi Pose ${slot + 1}, hitung mundur ${initialCount}\` : \`Pose ${slot + 1}, hitung mundur ${initialCount}\``.
     - Panggil `safePlay(playBeepRef.current)`.
     - Jadwalkan `stepTick(remaining: number)` setiap `COUNTDOWN_TICK_MS` (`1000ms`):
       - Jika `runIdRef.current !== runId`, berhenti seketika.
       - Jika `remaining > 1`:
         - `const next = remaining - 1;`
         - Set `countdownValue = next`, `announcement = String(next)`.
         - Panggil `safePlay(playBeepRef.current)`.
         - Jadwalkan `stepTick(next)` lagi setelah `COUNTDOWN_TICK_MS`.
       - Jika `remaining <= 1` (momen jepret `0`):
         - Panggil `const captured = onCaptureSlotRef.current(slot);`.
         - Jika `!captured`: reset ke `'idle'` (`activeSlot = null`, `countdownValue = null`, `isRetakeMode = false`, `announcement = 'Gagal mengambil foto. Kamera tidak siap.'`) dan berhenti.
         - Panggil `safePlay(playShutterRef.current)` dan nyalakan flash: bersihkan `flashTimerRef`, set `isFlashing = true`, jadwalkan `flashTimerRef = window.setTimeout(() => setIsFlashing(false), FLASH_DURATION_MS)`.
         - Cek apakah masih ada slot berikutnya (`queueIndex + 1 < slots.length`):
           - Jika YA: `const nextSlot = slots[queueIndex + 1];` -> set `phase = 'intermission'`, `activeSlot = nextSlot`, `countdownValue = null`, `announcement = \`Pose ${slot + 1} tersimpan. Siap untuk Pose ${nextSlot + 1}.\``. Jadwalkan `stepTimerRef = window.setTimeout(() => { if (runIdRef.current === runId) runSlotAt(queueIndex + 1); }, POSE_INTERMISSION_MS)`.
           - Jika TIDAK: reset `phase = 'idle'`, `activeSlot = null`, `countdownValue = null`, `isRetakeMode = false`, `announcement = isRetake ? \`Pose ${slot + 1} berhasil diambil ulang.\` : \`Pose ${slot + 1} tersimpan. Sesi foto selesai.\``.
5. `cancel` dibungkus `useCallback(..., [])` agar stabil sebagai dependensi `useEffect`:
   - Naikkan `runIdRef.current += 1`, bersihkan `stepTimerRef`, reset `phase = 'idle'`, `activeSlot = null`, `countdownValue = null`, `isRetakeMode = false`, dan set `announcement = 'Sesi foto dibatalkan.'` hanya bila sebelumnya sedang berjalan (atau via parameter opsional `silent?: boolean` sehingga pembersihan internal tidak memicu pengumuman palsu saat idle).
6. Cleanup unmount (`useEffect(() => () => { runIdRef.current += 1; clearStepTimer(); clearFlashTimer(); }, [])`).

- [ ] **Step 2: Buat `src/components/flash-overlay.tsx`**

Kembalikan `null` saat `!active`. Saat `active`, render `<div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 hidden bg-rb-white motion-safe:block" />` dengan 1 komentar singkat menjelaskan mengapa flash dikontrol timer JS + `motion-safe:block` (agar tidak bergantung pada `animationend` saat reduced motion aktif).

- [ ] **Step 3: Verifikasi `resolveAutoCaptureQueue` di Node 24, format, lint, dan build**

Run: `node -e "import('./src/hooks/use-capture-sequence.ts').then(async (m) => { const assert = await import('node:assert/strict'); assert.deepEqual(m.resolveAutoCaptureQueue([null, null]), [0, 1]); assert.deepEqual(m.resolveAutoCaptureQueue(['p1', null]), [1]); assert.deepEqual(m.resolveAutoCaptureQueue([null, 'p2']), [0]); assert.deepEqual(m.resolveAutoCaptureQueue(['p1', 'p2']), [0, 1]); console.log('QUEUE_OK'); })" && pnpm exec oxfmt src/hooks/use-capture-sequence.ts src/components/flash-overlay.tsx && pnpm run fmt:check && pnpm run lint && pnpm run build`
Expected: `QUEUE_OK`, exit code `0`, `0` warning/error.

---

### Task 3: Halaman 4 (`CaptureScreen`: Sesi Foto)

**Files:**

- Create: `src/components/capture-screen.tsx`

**Interfaces:**

- Consumes:
  - `import { ArrowLeft, Camera, CameraOff, RotateCcw, X } from 'lucide-react';`
  - `import { useEffect, useRef, useState } from 'react';`
  - `import Webcam from 'react-webcam';`
  - `import { useCaptureSequence } from '../hooks/use-capture-sequence';`
  - `import type { CameraErrorReason, CameraPermissionStatus, DelaySeconds, FrameConfig, PhotoPair, PhotoSlotIndex } from '../types/photobooth';`
  - `import { getCameraErrorCopy } from '../utils/camera-error';`
  - `import { captureVideoFrame } from '../utils/image';`
  - `import { AppHeader } from './app-header';`
  - `import { FlashOverlay } from './flash-overlay';`
  - `import { FramePreview } from './frame-preview';`
- Produces:
  - `export interface CaptureScreenProps { frame: FrameConfig; permissionStatus: CameraPermissionStatus; errorReason: CameraErrorReason | null; hasCameraDevice: boolean; selectedDeviceId: string; photos: PhotoPair; delaySeconds: DelaySeconds; isMirrored: boolean; onSelectDelay: (seconds: DelaySeconds) => void; onToggleMirror: (mirrored: boolean) => void; onCapturePhoto: (slotIndex: PhotoSlotIndex, dataUrl: string) => void; onCameraRuntimeError: (error: string | DOMException) => void; onChangeFrame: () => void; onViewResult: () => void; }`
  - `export const CaptureScreen = (props: CaptureScreenProps) => ...`

- [ ] **Step 1: Implementasikan `src/components/capture-screen.tsx`**

Detail yang dikunci dari spec:

1. Konstanta modul `const DELAY_OPTIONS: readonly DelaySeconds[] = [3, 5, 10];`.
2. State & derived values (tanpa redundant effect):
   - `const webcamRef = useRef<Webcam>(null);`
   - `const [readyDeviceKey, setReadyDeviceKey] = useState<string | null>(null);` (lebih bersih dari `useEffect` reset boolean: `const activeDeviceKey = selectedDeviceId || 'default'; const isVideoReady = isCameraReady && readyDeviceKey === activeDeviceKey;` — ketika `selectedDeviceId` berubah atau kamera error, `isVideoReady` otomatis `false` saat render tanpa `setState` di dalam `useEffect`!).
   - `const isPending = permissionStatus === 'pending';`
   - `const isCameraReady = permissionStatus === 'granted' && hasCameraDevice;`
   - `const canCapture = isCameraReady && isVideoReady;`
   - `const filledCount = (photos[0] !== null ? 1 : 0) + (photos[1] !== null ? 1 : 0);`
   - `const resolvedErrorReason: CameraErrorReason | null = permissionStatus === 'granted' && !hasCameraDevice ? 'not-found' : errorReason;`
   - `const errorCopy = getCameraErrorCopy(resolvedErrorReason);`
3. Hook `useCaptureSequence`:
   - `onCaptureSlot: (slotIndex) => { const dataUrl = captureVideoFrame(webcamRef.current?.video ?? null, { mirror: isMirrored }); if (!dataUrl) return false; onCapturePhoto(slotIndex, dataUrl); return true; }`
   - `useEffect` pembatalan otomatis bila kamera error di tengah sesi: `if (!isCameraReady && isCapturing) { cancel(); }`.
   - `handleWebcamError = (error: string | DOMException) => { setReadyDeviceKey(null); cancel(); onCameraRuntimeError(error); };`
4. Label badge kanan atas kotak kamera (derived saat render):
   - Jika `isCapturing && activeSlot !== null`: `isRetakeMode ? \`RETAKE ${activeSlot + 1}/2\` : \`POSE ${activeSlot + 1}/2\``
   - Else jika `filledCount === 2`: `'SELESAI 2/2'`
   - Else jika `photos[0] === null`: `'POSE 1/2'`
   - Else: `'POSE 2/2'`
5. Tata letak responsif 3-state (Phone `< 640px` / Tablet `640px-1023px` / Desktop `>= 1024px`):
   - Root: `<div className="flex min-h-dvh flex-col overflow-x-clip bg-rb-surface-base text-rb-content-primary">`
   - `<AppHeader title="Sesi Foto" left={<button type="button" onClick={onChangeFrame} disabled={isCapturing} className="rb-btn rb-btn-secondary rb-btn-md shrink-0"><ArrowLeft size={18} aria-hidden="true" /><span>Ganti Frame</span></button>} />`
   - `<main className="mx-auto flex w-full max-w-xl flex-1 items-start px-4 py-5 sm:max-w-2xl sm:px-6 lg:max-w-7xl lg:items-center lg:px-8 lg:py-8">`
   - Live region tunggal di dalam `<main>`: `<p role="status" aria-live="polite" aria-atomic="true" className="sr-only">{announcement}</p>`
   - Grid: `<div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">` (1 komentar singkat menjelaskan urutan DOM mobile-first dengan `lg:order-*` untuk desktop `3:6:3`).
   - **Section 1 — Kamera & Aksi (`min-w-0 lg:order-2 lg:col-span-6`):**
     - Kotak kamera (`aspect-[4/3]`) dengan 3 state (`isPending` -> `role="status"`, `isCameraReady` -> `<Webcam>` + badge solid `#000000/#FFFFFF` + overlay countdown solid `#000000/#FFFFFF` `border-[5px] border-rb-white` + overlay jeda `SIAP POSE 2...` solid `#000000/#FFFFFF` `border-[3px] border-rb-white` + `<FlashOverlay active={isFlashing} />`, error -> `role="alert"` `border-[5px] border-rb-error bg-rb-white`).
     - 2 tombol aksi vertikal (`mt-4 flex flex-col gap-3`):
       - Tombol atas (`.rb-btn-lg w-full`):
         - `isCapturing` -> `.rb-btn rb-btn-destructive rb-btn-lg w-full`, `<X size={20} aria-hidden="true" />`, `Batalkan`, `onClick={cancel}`.
         - `!isCapturing && filledCount < 2` -> `.rb-btn rb-btn-primary rb-btn-lg w-full`, `<Camera size={20} aria-hidden="true" />`, `Ambil Foto ${filledCount}/2`, `disabled={!canCapture}`, `onClick={() => startAutoCapture(photos)}`.
         - `!isCapturing && filledCount === 2` -> `.rb-btn rb-btn-secondary rb-btn-lg w-full`, `<RotateCcw size={20} aria-hidden="true" />`, `Foto Ulang Semua`, `disabled={!canCapture}`, `onClick={() => startAutoCapture(photos)}`.
       - Tombol bawah (`Lihat Hasil Foto`): `.rb-btn rb-btn-primary rb-btn-lg w-full`, `disabled={filledCount < 2 || isCapturing}`, `onClick={onViewResult}`.
   - **Section 2 — Pengaturan (`min-w-0 lg:order-1 lg:col-span-3`):**
     - `.rb-card p-4 lg:p-5`: `<h2 className="rb-label mb-3">Pengaturan</h2>` + `<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">`:
       - Countdown: `<p id="capture-countdown-label" className="mb-2 font-mono text-xs font-bold tracking-wider text-rb-content-secondary uppercase">Countdown</p>` + `<div role="group" aria-labelledby="capture-countdown-label" className="grid grid-cols-3 gap-2">` + 3 tombol `.rb-chip min-h-[44px] min-w-[44px] border-[3px] px-2 text-sm font-bold` (`aria-pressed`, `data-active`, `disabled={isCapturing}`, `{seconds}<span className="sr-only"> detik</span>`).
       - Mirror: `<p id="capture-mirror-label" className="mb-2 font-mono text-xs font-bold tracking-wider text-rb-content-secondary uppercase">Mirror</p>` + `<div role="group" aria-labelledby="capture-mirror-label" className="grid grid-cols-2 gap-2">` + 2 tombol `ON` & `OFF` (`.rb-chip min-h-[44px] min-w-[44px] border-[3px] px-2 text-sm font-bold`, `aria-pressed`, `data-active`, `disabled={isCapturing}`).
   - **Section 3 — Preview Frame & Retake (`min-w-0 lg:order-3 lg:col-span-3`):**
     - `<h2 className="rb-label mb-2 text-center lg:text-left">Preview Frame</h2>`
     - `<div className="mx-auto w-full max-w-[260px] sm:max-w-[300px] lg:max-w-none">`:
       - `<div className="border-[3px] border-rb-black bg-rb-white p-2"><FramePreview frame={frame} photos={photos} /></div>`
       - `<div className="mt-3 grid grid-cols-2 gap-2">` berisi `Retake 1` (`disabled={photos[0] === null || isCapturing || !canCapture}`, `onClick={() => startRetake(0)}`) dan `Retake 2` (`disabled={photos[1] === null || isCapturing || !canCapture}`, `onClick={() => startRetake(1)}`) masing-masing `.rb-btn rb-btn-secondary min-h-[44px] px-2 py-2 text-xs tracking-wider` dengan `<RotateCcw size={14} aria-hidden="true" />`.

- [ ] **Step 2: Verifikasi format, lint, dan build**

Run: `pnpm exec oxfmt src/components/capture-screen.tsx && pnpm run fmt:check && pnpm run lint && pnpm run build`
Expected: Exit code `0`, `0` warning/error.

---

### Task 4: Integrasi Root (`src/app.tsx`), Uji Browser End-to-End, & Delivery Gate

**Files:**

- Modify: `src/app.tsx:1-115`

**Interfaces:**

- Consumes:
  - `import { CaptureScreen } from './components/capture-screen';`
  - `import { FramePreview } from './components/frame-preview';`
  - `import type { ActiveTab, DelaySeconds, PhotoPair, PhotoSlotIndex } from './types/photobooth';`
- Produces:
  - Root `App` dengan state `photos`, `delaySeconds`, `isMirrored`, layar penuh `'capture'`, dan placeholder jujur sementara `'result'` (`// TODO(task-5)`).

- [ ] **Step 1: Perbarui `src/app.tsx`**

Aturan yang dikunci:

1. Hapus impor `ArrowLeft` yang tidak lagi dipakai di `src/app.tsx` setelah placeholder `'capture'` diganti `CaptureScreen`.
2. Tambahkan state:
   - `const [photos, setPhotos] = useState<PhotoPair>([null, null]);`
   - `const [delaySeconds, setDelaySeconds] = useState<DelaySeconds>(3);`
   - `const [isMirrored, setIsMirrored] = useState<boolean>(true);`
3. Tambahkan updater fungsional:
   - `const handleCapturePhoto = (slotIndex: PhotoSlotIndex, dataUrl: string) => { setPhotos((prev) => (slotIndex === 0 ? [dataUrl, prev[1]] : [prev[0], dataUrl])); };`
4. Ganti blok `if (activeTab === 'capture')`:
   - Jika `selectedFrame !== null`: render `<CaptureScreen frame={selectedFrame} permissionStatus={permissionStatus} errorReason={errorReason} hasCameraDevice={devices.length > 0} selectedDeviceId={selectedDeviceId} photos={photos} delaySeconds={delaySeconds} isMirrored={isMirrored} onSelectDelay={setDelaySeconds} onToggleMirror={setIsMirrored} onCapturePhoto={handleCapturePhoto} onCameraRuntimeError={handleCameraRuntimeError} onChangeFrame={() => setActiveTab('select-frame')} onViewResult={() => setActiveTab('result')} />`.
   - Jika `selectedFrame === null`: fallback render `<SelectFrameScreen ... />`.
5. Tambahkan blok `if (activeTab === 'result')` (`// TODO(task-5): replace placeholder with ResultScreen`):
   - `<AppHeader title="Hasil Foto" />`
   - `<main className="mx-auto flex w-full max-w-md flex-1 items-center justify-center px-4 py-8 sm:px-6">` berisi `.rb-card w-full text-center`:
     - Jika `selectedFrame !== null`, tampilkan `<div className="mx-auto mb-4 w-40 border-[3px] border-rb-black bg-rb-white p-1.5"><FramePreview frame={selectedFrame} photos={photos} /></div>`.
     - `<h2>Segera Hadir</h2>`, teks `"Halaman Hasil Foto dan unduh .jpg segera hadir di Task 5."`, dan tombol `Foto Ulang` (`.rb-btn rb-btn-primary rb-btn-md mt-5 w-full`, `onClick={() => setActiveTab('capture')}`) yang mempertahankan `photos`.

- [ ] **Step 2: Jalankan pengecekan statis penuh**

Run: `pnpm exec oxfmt index.html src/ docs/superpowers/ && pnpm run fmt:check && pnpm run lint && pnpm run build && (grep -rn "—" index.html src/ || echo "ZERO_EM_DASH")`
Expected: Semua exit code `0`, `0` warning/error, `ZERO_EM_DASH`.

- [ ] **Step 3: Verifikasi runtime & click-through penuh di Chromium headless (R-35)**

Jalankan skrip verifikasi browser (`scratch/verify_task4.mjs`, cek `http://localhost:5173/` dulu sebelum fallback server lokal) dengan `--use-fake-ui-for-media-stream --use-fake-device-for-media-stream` dan pastikan semua skenario PASS (`0` console errors):

1. **Masuk ke Sesi Foto:** Start (`Mulai Berfoto`) -> Pilih Frame 1 -> `Lanjut Ke Sesi Foto` -> masuk `'capture'`.
2. **State awal (`0/2`):** Header `Sesi Foto` + tombol `Ganti Frame`; `<video>` live memiliki `videoWidth > 0`; badge `POSE 1/2`; tombol atas `Ambil Foto 0/2` (aktif setelah `onUserMedia`); `Lihat Hasil Foto`, `Retake 1`, `Retake 2` semuanya `disabled`; Countdown `3` aktif (`aria-pressed="true"`), Mirror `ON` aktif (`aria-pressed="true"`), tanpa tombol Mute/Unmute.
3. **Sekuens otomatis 2 pose + FlashOverlay + dimensi foto:** Klik `Ambil Foto 0/2`:
   - Selama countdown: tombol atas berubah menjadi `Batalkan`, kontrol `Ganti Frame` / `3/5/10` / `ON/OFF` / `Retake 1/2` / `Lihat Hasil Foto` terkunci (`disabled`), digit countdown muncul di dalam blok solid `#000000` di kotak kamera.
   - Tepat saat jepret Slot 1: `FlashOverlay` terbatasi di dalam bounding box kotak kamera (bukan full-viewport), Slot 1 di `FramePreview` langsung terisi `<img>` `data:image/jpeg;base64,...` berdimensi natural `920x690`, lalu tampil `SIAP POSE 2...`.
   - Setelah jeda `~1.5s` & countdown Pose 2 selesai: Slot 2 terisi `920x690`, tetap bertahan di `'capture'`, badge menjadi `SELESAI 2/2`, tombol atas menjadi `Foto Ulang Semua`, dan `Lihat Hasil Foto` + `Retake 1` + `Retake 2` aktif.
4. **Batalkan saat `Foto Ulang Semua`:** Simpan `src` Slot 1 & Slot 2, klik `Foto Ulang Semua`, lalu segera klik `Batalkan` di tengah countdown -> kembali `'idle'`, status tetap `2/2`, dan kedua `src` foto sebelumnya **tidak berubah/hilang**.
5. **Mirror toggle + `Retake 1`:** Klik Mirror `OFF` (`aria-pressed="true"`), klik `Retake 1` -> tunggu selesai -> `src` Slot 1 berubah (foto baru), `src` Slot 2 tetap persis sama.
6. **Retensi `photos` saat `Ganti Frame`:** Klik `Ganti Frame` -> pilih Frame 2 -> `Lanjut Ke Sesi Foto` -> kedua foto tetap terpasang di `FramePreview` Frame 2 (`2/2` langsung siap!).
7. **Transisi `Lihat Hasil Foto` -> placeholder `'result'` -> `Foto Ulang`:** Klik `Lihat Hasil Foto` -> masuk placeholder `Hasil Foto` dengan preview 2 foto -> klik `Foto Ulang` -> kembali ke `'capture'` dengan 2 foto tetap utuh.
8. **Emulasi `prefers-reduced-motion: reduce`:** Pastikan `FlashOverlay` tersembunyi (`display: none`) saat shutter menembak sementara capture tetap sukses penuh.
9. **Responsif 3-state, tap target, & zoom 200%:**
   - Desktop `1280x800` & `1024x768`: 3 kolom sejajar (`Pengaturan` kiri < `Kamera` tengah < `Preview Frame` kanan), `0` horizontal overflow.
   - Tablet `768x1024`: `Pengaturan` side-by-side (`Countdown` kiri < `Mirror` kanan), urutan vertikal `Kamera < Pengaturan < Preview Frame`, `0` horizontal overflow.
   - Mobile `375x667` & `320x640`: urutan vertikal `Kamera < Pengaturan < Preview Frame`, seluruh tombol interaktif `height >= 44px` & `width >= 44px`, `0` horizontal overflow, dan `200%` font resize tanpa klip.
10. **Error kamera fallback:** Buka sesi dengan permission denied / runtime error -> kotak error `role="alert"` tampil di `CaptureScreen` tanpa crash dan tombol capture `disabled`.
11. **Inspeksi visual screenshot:** Ambil screenshot Desktop `1280x800`, Tablet `768x1024`, dan Mobile `375x667` lalu periksa langsung lewat `read_file`.

- [ ] **Step 4: Jalankan `antislop` Delivery Gate & perbarui `walkthrough.md`**

Laporkan status PASS/FAIL Delivery Gate (termasuk checklist `antislop-human`, `antislop-layoutmobile`, `antislop-code`, dan evidence R-35) serta tambahkan entri Task 4 di `walkthrough.md`.
