# Design Spec: Task 4 (Halaman 4: Sesi Foto / Capture)

- **Tanggal:** 2026-12-05
- **Status:** Draft untuk review (menunggu persetujuan user sebelum `writing-plans`)
- **Acuan Utama:**
  - `docs/design/layout-spec.md` (Bagian 1, 5, dan 7)
  - `docs/brief.md`
  - `.design/DESIGN.md` (RawBlock)
  - `AGENTS.md`

---

## 1. Tujuan & Alasan (Intent & Why)

Task 4 membangun **Halaman 4 (`capture`: Sesi Foto)** sebagai inti pengalaman photo booth **EMYU BERFOTO** (100% client-side, pure foto diam 2 pose):

1. Membangun utilitas capture kanvas `src/utils/image.ts` yang mengambil snapshot dari `<video>` aktif dengan center-crop presisi rasio `4:3` (`920x690 px`, identik dengan resolusi native slot frame) serta sinkron penuh dengan pengaturan `Mirror`.
2. Membangun hook state machine `src/hooks/use-capture-sequence.ts` untuk mengelola alur hitung mundur `3 / 5 / 10` detik, efek suara `beep.wav` dan `shutter.wav` lewat `use-sound`, jeda otomatis `~1.5 detik` antar Pose 1 dan Pose 2, pemicu flash `250ms`, `Retake 1` / `Retake 2`, serta pembatalan (`Batalkan`) tanpa timer bocor.
3. Membangun komponen `FlashOverlay` (`src/components/flash-overlay.tsx`) yang berkedip putih pekat hanya di dalam kotak kamera dan menghormati `prefers-reduced-motion`.
4. Membangun `CaptureScreen` (`src/components/capture-screen.tsx`) dengan tata letak desktop asimetris `3 : 6 : 3` (`lg:grid-cols-12`), reflow prioritas mobile (`Kamera + Aksi -> Pengaturan -> Preview Frame + Retake`), kontrol `Countdown` & `Mirror` (tanpa tombol mute), pratinjau langsung lewat `FramePreview`, dan penanganan error kamera runtime konsisten dengan `CameraSettingsScreen`.
5. Menyambungkan state `photos`, `delaySeconds`, dan `isMirrored` di `src/app.tsx` beserta placeholder jujur sementara untuk `activeTab === 'result'` (`// TODO(task-5)`) agar alur `Lihat Hasil Foto -> Foto Ulang` bisa diuji end-to-end.

Filter warna `Normal` / `Hitam Putih`, pre-bake grayscale kanvas, dan ekspor `.jpg` `1200x1800 px` via `html-to-image` ditunda ke Task 5.

---

## 2. Design Read & Aturan Desain (`antislop` DURING + RawBlock)

> Reading this as: workspace pemotretan photo booth fans Manchester United bergaya brutalist RawBlock (kanvas putih `#FFFFFF`, sudut `0px`, tanpa shadow, border `3px`/`5px` tajam, inversi warna kontras penuh), dial **ENERGY 3 / RHYTHM 3 / MOTION 1**.

### Alasan 1 Baris Keputusan Desain (R-31 & Purpose-Gate)

- **Palet & Kontras Terukur (`contrast-check.py`, R-25):**
  - Kanvas `#FFFFFF` + teks/border `#000000` = `21.00:1` (PASS).
  - Overlay di atas live video kamera (badge `POSE 1/2`, angka countdown raksasa `3 / 2 / 1`, dan pesan jeda `SIAP POSE 2...`) selalu memakai blok solid `#000000` + teks `#FFFFFF` (`21.00:1` worst-case meski kamera menghadap cahaya terang) dengan border putih kontras, bukan teks melayang di atas video.
  - Tombol `Batalkan` saat countdown aktif memakai `.rb-btn-destructive .rb-btn-lg` (`18px` bold): `#FFFFFF` di atas `#FF0000` = `4.00:1` (PASS WCAG AA large text `>= 3.0:1`), dan hover `#FF0000` di atas `#000000` = `5.25:1` (PASS normal & large text).
  - Chip pengaturan (`Countdown` & `Mirror`): aktif `#FFFFFF` di atas `#000000` (`21.00:1`), tidak aktif `#000000` di atas `#FFFFFF` (`21.00:1`), hover `#000000` di atas `#E8E8E8` (`17.14:1`).
  - Status error kamera runtime memakai border & judul `18px` bold `#FF0000` di atas `#FFFFFF` (`4.00:1` AA large text) + deskripsi `#000000` (`21.00:1`), konsisten dengan `CameraSettingsScreen`.
- **Hierarki Aksi Utama (`0/2 -> 2/2`):**
  - Sebelum lengkap (`0/2` atau `1/2`): tombol atas `Ambil Foto 0/2` / `Ambil Foto 1/2` memakai `.rb-btn-primary` (hitam pekat) sementara `Lihat Hasil Foto` berstatus `disabled`.
  - Saat lengkap (`2/2`): `Lihat Hasil Foto` menjadi satu-satunya CTA `.rb-btn-primary` hitam pekat, sedangkan tombol atas berganti ke `Foto Ulang Semua` bergaya `.rb-btn-secondary` agar fokus mata langsung mengarah ke langkah berikutnya.
- **Tipografi (R-06):** `Archivo Black` untuk judul `<AppHeader>`, sub-judul panel (`.rb-label`), dan digit countdown raksasa (`72px`-`96px`); `Work Sans` uppercase tebal untuk tombol & kontrol; `Space Mono` untuk badge status `POSE 1/2`, sub-label `Countdown`/`Mirror`, dan status kamera.
- **Ikon (`lucide-react`, R-04):** Hanya ikon fungsional (`ArrowLeft` pada `Ganti Frame`, `Camera` pada `Ambil Foto`, `X` pada `Batalkan`, `RotateCcw` pada `Foto Ulang Semua` / `Retake`, `CameraOff` pada fallback error kamera), semuanya diberi `aria-hidden="true"`.
- **Komposisi & Ritme (RHYTHM 3):** Desktop memakai grid asimetris `3 : 6 : 3` sehingga viewfinder `4:3` dominan di tengah, diapit kontrol kiri dan pratinjau frame kanan; Mobile `< 1024px` melakukan reflow prioritas (Kamera + Aksi -> Pengaturan ringkas -> Preview Frame + Retake) agar tombol jepret langsung terjangkau tanpa scroll.
- **Gerakan & Reduced Motion (MOTION 1 + WCAG 2.3.1):** Flash `250ms` muncul maksimal 1 kali per jepretan (jeda antar pose `>= 4.5 detik`, jauh di bawah batas 3 kedipan/detik WCAG 2.3.1) dan dibatasi `motion-safe:` (`@media (prefers-reduced-motion: no-preference)`) sehingga pengguna `prefers-reduced-motion: reduce` tidak terkena kilatan cahaya putih.

---

## 3. Keputusan Produk yang Sudah Disepakati

| Topik                                  | Keputusan Final                                                                                                                                |
| :------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| **Label tombol utama sebelum `2/2`**   | Menampilkan progres jumlah foto terisi: `Ambil Foto 0/2` -> `Ambil Foto 1/2` -> `Foto Ulang Semua` (dan `Batalkan` saat countdown/jeda aktif). |
| **Nasib foto saat klik `Ganti Frame`** | Foto di `photos` tetap dipertahankan karena koordinat slot Frame 1 & Frame 2 identik (`920x690`); ganti frame langsung memperbarui preview.    |
| **Klik `Foto Ulang Semua` (`2/2`)**    | Langsung memulai countdown Pose 1 -> jeda `1.5s` -> Pose 2; foto lama baru tertimpa saat jepret sehingga klik `Batalkan` menjaga foto lama.    |
| **Kontrol Audio**                      | Tidak ada tombol Mute/Unmute; `beep.wav` & `shutter.wav` selalu aktif lewat `use-sound`.                                                       |
| **Placeholder `'result'` Task 4**      | Tombol `Lihat Hasil Foto` menuju layar placeholder jujur (`// TODO(task-5)`) dengan preview frame dan tombol `Foto Ulang` balik ke `capture`.  |

---

## 4. Goals, Non-Goals, & Anti-Goals

### Goals

- Pengguna dapat mengambil 2 pose otomatis dalam 1 klik (`Ambil Foto 0/2`: countdown -> jepret Slot 1 -> flash `250ms` -> jeda `~1.5s` -> countdown -> jepret Slot 2 -> flash `250ms` -> tetap di halaman `Sesi Foto`).
- Hasil tangkapan kanvas selalu berasio tepat `4:3` (`920x690 px`) sesuai tampilan center-crop `object-cover` di viewfinder, baik pada webcam `16:9`, `4:3`, maupun kamera ponsel portrait, dan sinkron penuh dengan toggle `Mirror` (`ON` / `OFF`).
- Jika user membatalkan di tengah Pose 2 (`Batalkan`), Slot 1 tetap tersimpan (`1/2`) dan klik `Ambil Foto 1/2` berikutnya hanya mengambil Slot 2.
- Tombol `Retake 1` dan `Retake 2` nonaktif jika slotnya kosong; saat diklik, hanya menghitung mundur dan menimpa slot tersebut tanpa menghapus slot lainnya.
- Selama countdown/jeda berjalan, tombol `Ganti Frame`, kontrol `Countdown` & `Mirror`, `Retake 1`/`Retake 2`, dan `Lihat Hasil Foto` terkunci sementara, sementara tombol utama berubah menjadi `Batalkan`.
- Jika kamera mengalami error runtime atau izin dicabut di tengah sesi, countdown otomatis dibatalkan dan kotak kamera menampilkan alert error RawBlock yang jelas tanpa memicu crash.

### Non-Goals (Ditunda ke Task 5)

- Filter `Normal` vs `Hitam Putih`, utilitas pre-bake grayscale kanvas, dan ekspor `.jpg` `1200x1800 px` via `html-to-image`.
- Tombol `Mulai Lagi` untuk reset sesi penuh ke `'start'`.

### Anti-Goals

- Menaruh `FlashOverlay` secara `fixed inset-0` menutupi seluruh viewport (wajib `absolute inset-0` hanya di dalam kotak kamera).
- Menambahkan tombol Mute/Unmute audio atau tombol ganti kamera di halaman `Sesi Foto`.
- Melakukan redirect otomatis ke `'result'` begitu Pose 2 terjepret (user wajib tetap di `'capture'` untuk meninjau & memakai `Retake 1`/`Retake 2`).
- Membiarkan `setTimeout` tetap berjalan setelah `Batalkan`, error kamera, atau unmount komponen.
- Menggunakan `animationend`/`transitionend` untuk mengakhiri flash (durasi flash dikendalikan timer JS agar tidak macet saat `prefers-reduced-motion: reduce`).

---

## 5. Batasan Teknis (Constraints)

- **TypeScript (`tsconfig.app.json`):** `verbatimModuleSyntax: true` (`import type`), `erasableSyntaxOnly: true` (tanpa `enum`), `noUnusedLocals: true`, `noUnusedParameters: true`.
- **React 19 + React Compiler (`babel-plugin-react-compiler`):** Jangan memutasi `.current` dari `useRef` saat fase render; sinkronisasi callback/nilai ke ref selalu dilakukan di dalam `useEffect` atau event handler.
- **Linter & Formatter:** 0 error & 0 warning `oxlint` (`react/only-export-components`, `react/rules-of-hooks`), lolos `oxfmt --check`.
- **No Barrel Files & `kebab-case`:** Impor langsung ke tiap file modul.
- **Aset Statis Final:** Gunakan langsung `/sounds/beep.wav` dan `/sounds/shutter.wav` tanpa memodifikasi atau menimpa aset tersebut.
- **Guardrail Mobile (`layout-spec.md` §7B):** Semua tombol/chip minimal `44x44 px` dengan jarak antar kontrol `>= 8px`, zero horizontal overflow (`overflow-x-clip` + `min-w-0`), dan rasio intrinsik `aspect-[4/3]` + `aspect-[2/3]`.

---

## 6. Pendekatan Arsitektur & Keputusan

| Pendekatan                                                                            | Ringkasan                                                                                                                                               | Trade-off                                                                                                                                           | Keputusan   |
| :------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------- | :---------- |
| **1. `useCaptureSequence` + `src/utils/image.ts` + `FlashOverlay` + `CaptureScreen`** | Pisahkan crop kanvas murni, state machine timer/audio/cancel, komponen flash terisolasi, dan layar `CaptureScreen` (plus ekstrak `getCameraErrorCopy`). | Menambah 1 file hook dan 2 utilitas kecil, tetapi timer cleanup, antrean slot `[0, 1]` / `[0]` / `[1]`, dan crop `4:3` terpisah rapi & mudah diuji. | **Dipilih** |
| **2. Logika Timer & Audio Inline di `CaptureScreen`**                                 | Menaruh semua `setTimeout`, `use-sound`, antrean pose, dan cancel langsung di dalam `CaptureScreen`.                                                    | Lebih sedikit 1 file, tetapi `CaptureScreen` menumpuk layout 3-kolom + error kamera + timer sekuens sehingga rawan stale state & sulit diuji.       | Ditolak     |

---

## 7. Spesifikasi Arsitektur & Detail Komponen

### A. Struktur File Task 4

```text
src/types/photobooth.ts                    [MODIFY] tambah DelaySeconds, PhotoSlotIndex, CapturePhase
src/index.css                              [MODIFY] tambah .rb-chip:focus-visible dan .rb-chip:disabled
src/utils/camera-error.ts                  [NEW]    ekstrak getCameraErrorCopy (dipakai CameraSettingsScreen & CaptureScreen)
src/utils/image.ts                         [NEW]    computeCenterCropRect & captureVideoFrame (4:3 920x690 + mirror sync)
src/hooks/use-capture-sequence.ts          [NEW]    state machine countdown/intermission/flash/audio/cancel & resolveAutoCaptureQueue
src/components/flash-overlay.tsx           [NEW]    overlay flash putih 250ms terbatas di kotak kamera (motion-safe)
src/components/camera-settings-screen.tsx  [MODIFY] gunakan getCameraErrorCopy dari src/utils/camera-error.ts
src/components/capture-screen.tsx          [NEW]    Halaman 4 (activeTab === 'capture') desktop 3:6:3 & mobile priority reflow
src/app.tsx                                [MODIFY] state photos, delaySeconds, isMirrored; CaptureScreen; placeholder 'result'
```

### B. Penambahan Tipe (`src/types/photobooth.ts`)

```ts
export type DelaySeconds = 3 | 5 | 10;

export type PhotoSlotIndex = 0 | 1;

export type CapturePhase = 'idle' | 'countdown' | 'intermission';
```

### C. Aksesibilitas Primitif `.rb-chip` (`src/index.css`)

Tambahkan aturan `:focus-visible`, `:hover:not(:disabled)`, dan `:disabled` pada `.rb-chip` agar kontrol `Countdown` (`3 / 5 / 10`), `Mirror` (`ON / OFF`), dan nanti `Filter Warna` (Task 5) memiliki indikator fokus keyboard & status nonaktif RawBlock yang konsisten:

- `.rb-chip:hover:not(:disabled):not([data-active='true'])` -> `background-color: var(--color-rb-surface-hover)` (`#E8E8E8`, kontras `17.14:1` terhadap `#000000`).
- `.rb-chip:focus-visible` -> `outline: 3px solid var(--color-rb-black); outline-offset: 2px;`.
- `.rb-chip:disabled` -> `background-color: var(--color-rb-surface-sunken); color: var(--color-rb-content-tertiary); border-color: var(--color-rb-border-disabled); cursor: not-allowed;`.
- `.rb-chip[data-active='true']:disabled` -> tetap terlihat terkunci dengan `border-color: var(--color-rb-black)` atau warna netral nonaktif yang jelas (tetap mempertahankan perbedaan visual opsi terpilih bila diperlukan, atau memakai gaya nonaktif seragam `.rb-chip:disabled` karena seluruh panel pengaturan terkunci saat countdown).

### D. Utilitas Error Kamera Bersama (`src/utils/camera-error.ts`)

Memindahkan `getCameraErrorCopy(reason: CameraErrorReason | null)` dari `src/components/camera-settings-screen.tsx` agar `CameraSettingsScreen` dan `CaptureScreen` menampilkan pesan error izin/kamera yang 100% identik tanpa duplikasi.

### E. Utilitas Capture Kanvas `4:3` (`src/utils/image.ts`)

- **Konstanta:** `CAPTURE_SLOT_WIDTH = 920`, `CAPTURE_SLOT_HEIGHT = 690`, `CAPTURE_JPEG_QUALITY = 0.92`.
- **`computeCenterCropRect(sourceWidth: number, sourceHeight: number, targetAspect = 4 / 3): CropRect | null`**
  - Mengembalikan `null` jika `sourceWidth <= 0 || sourceHeight <= 0 || targetAspect <= 0`.
  - Jika `sourceWidth / sourceHeight > targetAspect` (misal webcam `16:9` `1280x720`): `sh = sourceHeight`, `sw = sourceHeight * targetAspect`, `sx = (sourceWidth - sw) / 2`, `sy = 0`.
  - Jika `sourceWidth / sourceHeight <= targetAspect` (misal kamera portrait `720x1280` atau `4:3` murni): `sw = sourceWidth`, `sh = sourceWidth / targetAspect`, `sx = 0`, `sy = (sourceHeight - sh) / 2`.
  - Memastikan hasil capture identik dengan crop `object-cover` di elemen `<video>` rasio `aspect-[4/3]`.
- **`captureVideoFrame(video: HTMLVideoElement | null, options: { mirror: boolean; width?: number; height?: number; quality?: number }): string | null`**
  - Mengembalikan `null` jika `!video || video.readyState < 2 || video.videoWidth <= 0 || video.videoHeight <= 0`.
  - Membuat kanvas off-screen `width x height` (default `920x690`).
  - Jika `options.mirror === true`, menerapkan `ctx.translate(width, 0); ctx.scale(-1, 1);` sebelum `ctx.drawImage(...)`.
  - Mengembalikan `canvas.toDataURL('image/jpeg', quality)`.

### F. Hook Sekuens Pemotretan (`src/hooks/use-capture-sequence.ts`)

- **Pure Helper:**
  - `resolveAutoCaptureQueue(photos: PhotoPair): readonly PhotoSlotIndex[]`:
    - `[null, null]` -> `[0, 1]`
    - `[photo1, null]` -> `[1]`
    - `[null, photo2]` -> `[0]`
    - `[photo1, photo2]` -> `[0, 1]` (`Foto Ulang Semua`)
- **Konstanta Timing:**
  - `COUNTDOWN_TICK_MS = 1000`
  - `POSE_INTERMISSION_MS = 1500`
  - `FLASH_DURATION_MS = 250`
- **Kontrak Hook (`useCaptureSequence`):**
  - Input: `{ delaySeconds: DelaySeconds; onCaptureSlot: (slotIndex: PhotoSlotIndex) => boolean }`
  - Output:
    - `phase: CapturePhase` (`'idle' | 'countdown' | 'intermission'`)
    - `isCapturing: boolean` (`phase !== 'idle'`)
    - `activeSlot: PhotoSlotIndex | null`
    - `countdownValue: number | null`
    - `isRetakeMode: boolean`
    - `isFlashing: boolean`
    - `announcement: string` (untuk 1 live region terpusat `role="status" aria-live="polite"`)
    - `startAutoCapture: (photos: PhotoPair) => void`
    - `startRetake: (slotIndex: PhotoSlotIndex) => void`
    - `cancel: () => void`
- **Audio & Timer Safety:**
  - Menggunakan `useSound('/sounds/beep.wav', { volume: 0.8, interrupt: true })` (diputar pada tiap detik `delaySeconds..1`) dan `useSound('/sounds/shutter.wav', { volume: 0.9, interrupt: true })` (diputar tepat saat `onCaptureSlot` berhasil pada hitungan `0`). Pemanggilan audio dibungkus `try/catch` defensif agar lingkungan tanpa audio tetap berjalan lancar.
  - Seluruh callback (`onCaptureSlot`, `playBeep`, `playShutter`) dan `delaySeconds` disinkronkan ke ref di dalam `useEffect` (mematuhi React Compiler).
  - Memakai `runIdRef` monoton + `stepTimerRef` + `flashTimerRef`:
    - Setiap `cancel()`, `start*()`, atau cleanup unmount menaikkan `runIdRef` dan memanggil `window.clearTimeout(...)`, sehingga callback lama mustahil menimpa state baru.
    - Jika `onCaptureSlot(slot)` mengembalikan `false` (video belum siap / stream terputus), sekuens langsung berhenti aman ke `'idle'`.
    - Selama `startAutoCapture` dari `2/2` (`Foto Ulang Semua`) maupun `startRetake(slot)`, foto lama **tidak dikosongkan di awal** melainkan baru ditimpa ketika `onCaptureSlot` menembak pada hitungan `0`; jika user menekan `Batalkan` sebelum shutter berbunyi, foto sebelumnya tetap utuh.

### G. Komponen Flash Terisolasi (`src/components/flash-overlay.tsx`)

- **Props:** `{ active: boolean }`
- **Rendering:**
  - Jika `!active`, kembalikan `null`.
  - Render `<div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 hidden bg-rb-white motion-safe:block" />`.
  - **Alasan:** Terbatas mutlak di dalam kotak `Tampilan Kamera` (`relative overflow-hidden`), tidak menghalangi klik, dan otomatis tidak berkedip ketika pengguna mengaktifkan `prefers-reduced-motion: reduce`. Durasi `250ms` dikendalikan penuh oleh state JS `isFlashing` sehingga tidak bergantung pada event `animationend`.

### H. Halaman 4: Sesi Foto (`src/components/capture-screen.tsx`)

**Props:**

- `frame: FrameConfig`
- `permissionStatus: CameraPermissionStatus`
- `errorReason: CameraErrorReason | null`
- `hasCameraDevice: boolean`
- `selectedDeviceId: string`
- `photos: PhotoPair`
- `delaySeconds: DelaySeconds`
- `isMirrored: boolean`
- `onSelectDelay: (seconds: DelaySeconds) => void`
- `onToggleMirror: (mirrored: boolean) => void`
- `onCapturePhoto: (slotIndex: PhotoSlotIndex, dataUrl: string) => void`
- `onCameraRuntimeError: (error: string | DOMException) => void`
- `onChangeFrame: () => void`
- `onViewResult: () => void`

**Struktur & Tata Letak:**

- **Root:** `flex min-h-dvh flex-col overflow-x-clip bg-rb-surface-base text-rb-content-primary`.
- **Header (`<AppHeader>`):**
  - `title="Sesi Foto"`
  - `left`: tombol `<button type="button" onClick={onChangeFrame} disabled={isCapturing} className="rb-btn rb-btn-secondary rb-btn-md shrink-0"><ArrowLeft size={18} aria-hidden="true" /><span>Ganti Frame</span></button>`.
- **Live Region Terpusat:** Satu `<p role="status" aria-live="polite" aria-atomic="true" className="sr-only">{announcement}</p>` di dalam `<main>` (mengikuti pola `modern-web-guidance` agar pengumuman screen reader tidak bertabrakan).
- **Grid Utama (`<main>`):**
  - `<main className="mx-auto flex w-full max-w-7xl flex-1 items-start px-4 py-5 sm:px-6 lg:items-center lg:px-8 lg:py-8">`
  - `<div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">`
  - **Catatan Urutan DOM vs Visual:** Urutan DOM mengikuti alur prioritas utama (`[1] Kamera + Aksi`, `[2] Pengaturan`, `[3] Preview Frame + Retake`) dengan `lg:order-2`, `lg:order-1`, `lg:order-3` pada desktop (`>= 1024px`) sesuai blueprint reflow mobile di `docs/design/layout-spec.md` §5B.
- **Section 1 — Tampilan Kamera & Aksi Utama (`min-w-0 lg:order-2 lg:col-span-6`):**
  - **Kotak Kamera (`relative aspect-[4/3] w-full overflow-hidden border-[5px] border-rb-black bg-rb-black` saat siap):**
    - State `pending`: blok `role="status"` `aspect-[4/3]` latar `#F0F0F0` border `5px solid #000000` bertuliskan `Meminta izin akses kamera...`.
    - State error / kamera tidak tersedia (`!isCameraReady`): blok `role="alert"` `aspect-[4/3]` border `5px solid #FF0000` latar `#FFFFFF` memakai `CameraOff` + `getCameraErrorCopy(resolvedErrorReason)`. Jika kamera mendadak error saat `isCapturing === true`, `useEffect` segera memanggil `cancel()`.
    - State siap (`isCameraReady`):
      - `<Webcam ref={webcamRef} key={selectedDeviceId || 'default'} audio={false} mirrored={isMirrored} videoConstraints={...} onUserMedia={() => setIsVideoReady(true)} onUserMediaError={handleWebcamError} className="h-full w-full object-cover" />`
      - Badge kanan atas (`absolute top-3 right-3 z-10 border-2 border-rb-white bg-rb-black px-2.5 py-1 font-mono text-xs font-bold tracking-wider text-rb-white uppercase`): menampilkan `POSE 1/2`, `POSE 2/2`, `RETAKE 1/2`, `RETAKE 2/2`, atau `SELESAI 2/2`.
      - Overlay tengah saat `phase === 'countdown'` (`countdownValue !== null`): kotak solid `#000000` dengan `border-[5px] border-rb-white px-7 py-4` berisi digit `Archivo Black` `text-7xl sm:text-8xl leading-none text-rb-white`.
      - Overlay tengah saat `phase === 'intermission'`: kotak solid `#000000` dengan `border-[3px] border-rb-white px-5 py-3` berisi teks `font-display text-xl sm:text-2xl tracking-wider text-rb-white uppercase` `SIAP POSE 2...`.
      - `<FlashOverlay active={isFlashing} />` (`z-20`, `absolute inset-0`).
  - **2 Tombol Aksi Utama (`mt-4 flex flex-col gap-3`):**
    - **Tombol Atas (`.rb-btn-lg w-full`):**
      - Saat `isCapturing`: `.rb-btn rb-btn-destructive rb-btn-lg w-full` -> ikon `X` + `Batalkan` (`onClick={cancel}`).
      - Saat idle & `filledCount < 2`: `.rb-btn rb-btn-primary rb-btn-lg w-full` -> ikon `Camera` + `Ambil Foto ${filledCount}/2` (`disabled={!canCapture}`, `onClick={() => startAutoCapture(photos)}`).
      - Saat idle & `filledCount === 2`: `.rb-btn rb-btn-secondary rb-btn-lg w-full` -> ikon `RotateCcw` + `Foto Ulang Semua` (`disabled={!canCapture}`, `onClick={() => startAutoCapture(photos)}`).
    - **Tombol Bawah (`Lihat Hasil Foto`):**
      - `.rb-btn rb-btn-primary rb-btn-lg w-full`, `disabled={filledCount < 2 || isCapturing}`, `onClick={onViewResult}`.
- **Section 2 — Pengaturan (`min-w-0 lg:order-1 lg:col-span-3`):**
  - Kartu `.rb-card p-4 lg:p-5`:
    - `<h2 className="rb-label mb-3">Pengaturan</h2>`
    - Wrapper `grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1`:
      - **Countdown:** `<p id="capture-countdown-label" className="mb-2 font-mono text-xs font-bold tracking-wider text-rb-content-secondary uppercase">Countdown</p>` + `<div role="group" aria-labelledby="capture-countdown-label" className="grid grid-cols-3 gap-2">` berisi 3 `<button type="button">` untuk `3`, `5`, `10` (`.rb-chip min-h-[44px] min-w-[44px] border-[3px] px-2 text-sm font-bold`, `data-active={delaySeconds === option}`, `aria-pressed={delaySeconds === option}`, `disabled={isCapturing}`, konten `{option}<span className="sr-only"> detik</span>`).
      - **Mirror:** `<p id="capture-mirror-label" className="mb-2 font-mono text-xs font-bold tracking-wider text-rb-content-secondary uppercase">Mirror</p>` + `<div role="group" aria-labelledby="capture-mirror-label" className="grid grid-cols-2 gap-2">` berisi 2 `<button type="button">` untuk `ON` (`isMirrored === true`) dan `OFF` (`isMirrored === false`) dengan gaya `.rb-chip` identik (`min-h-[44px]`, `aria-pressed`, `data-active`, `disabled={isCapturing}`).
- **Section 3 — Preview Frame & Retake (`min-w-0 lg:order-3 lg:col-span-3`):**
  - `<h2 className="rb-label mb-2 text-center lg:text-left">Preview Frame</h2>`
  - Kontainer `mx-auto w-full max-w-[260px] lg:max-w-none`:
    - `<div className="border-[3px] border-rb-black bg-rb-white p-2"><FramePreview frame={frame} photos={photos} /></div>`
    - `<div className="mt-3 grid grid-cols-2 gap-2">`
      - `Retake 1`: `<button type="button" onClick={() => startRetake(0)} disabled={photos[0] === null || isCapturing || !canCapture} className="rb-btn rb-btn-secondary min-h-[44px] px-2 py-2 text-xs tracking-wider">` -> `<RotateCcw size={14} aria-hidden="true" /><span>Retake 1</span>`
      - `Retake 2`: `<button type="button" onClick={() => startRetake(1)} disabled={photos[1] === null || isCapturing || !canCapture} className="rb-btn rb-btn-secondary min-h-[44px] px-2 py-2 text-xs tracking-wider">` -> `<RotateCcw size={14} aria-hidden="true" /><span>Retake 2</span>`

### I. Pembaruan Root (`src/app.tsx`)

- Tambahkan state di `App`:
  - `const [photos, setPhotos] = useState<PhotoPair>([null, null]);`
  - `const [delaySeconds, setDelaySeconds] = useState<DelaySeconds>(3);`
  - `const [isMirrored, setIsMirrored] = useState<boolean>(true);`
- Helper updater fungsional:
  ```ts
  const handleCapturePhoto = (slotIndex: PhotoSlotIndex, dataUrl: string) => {
  	setPhotos((prev) => (slotIndex === 0 ? [dataUrl, prev[1]] : [prev[0], dataUrl]));
  };
  ```
- Saat `activeTab === 'capture'`:
  - Jika `selectedFrame !== null`, render `<CaptureScreen ... />` dengan `onChangeFrame={() => setActiveTab('select-frame')}` (tanpa mereset `photos`) dan `onViewResult={() => setActiveTab('result')}`.
  - Jika `selectedFrame === null`, fallback aman ke `<SelectFrameScreen ... />`.
- Saat `activeTab === 'result'`:
  - Render placeholder jujur sementara (`// TODO(task-5): replace placeholder with ResultScreen`):
    - `<AppHeader title="Hasil Foto" />`
    - `<main>` berisi `.rb-card`: preview `FramePreview` (jika `selectedFrame !== null`), teks `"Halaman Hasil Foto dan unduh .jpg segera hadir di Task 5."`, dan tombol `Foto Ulang` (`onClick={() => setActiveTab('capture')}`) yang mempertahankan kedua foto.

### J. Kebersihan Komentar Kode (`antislop-code`)

- Komentar singkat 1 baris hanya untuk alasan non-obvious: kompensasi `order` desktop vs mobile, sinkronisasi ref di `useEffect` agar timer tidak restart, alasan `motion-safe:block` pada `FlashOverlay`, dan `// TODO(task-5)` di placeholder `'result'`.

---

## 8. Ruang Lingkup Builder & Verifikasi di Tahap Plan

Detail langkah implementasi dan uji otomatis disusun pada tahap `writing-plans` Task 4:

- Format, lint, TypeScript build (`pnpm run fmt:check`, `pnpm run lint`, `pnpm run build`) + cek zero em dash (`grep -rn "—" index.html src/`).
- Uji unit Node 24 untuk pure helpers (`computeCenterCropRect` pada `16:9`, `4:3`, portrait `9:16`, dan input invalid; `resolveAutoCaptureQueue` pada 4 kombinasi `PhotoPair`).
- Uji integrasi headless Chromium (`320px`, `375px`, `768px`, `1024px`, `1280px`) dengan fake video stream:
  - Cek grid `3:6:3` di desktop dan urutan reflow mobile (`Kamera + Aksi` -> `Pengaturan` -> `Preview Frame + Retake`), zero horizontal overflow, tap target `>= 44x44 px`.
  - Cek sekuens otomatis penuh `Ambil Foto 0/2` -> countdown -> `FlashOverlay` terbatas di kotak kamera -> Slot 1 terisi -> jeda `~1.5s` -> Slot 2 terisi -> tetap di `'capture'` -> tombol berubah jadi `Foto Ulang Semua` & `Lihat Hasil Foto` aktif.
  - Cek dimensi foto hasil capture (`920x690` `4:3` JPEG non-empty) dan sinkronisasi toggle `Mirror` (`ON`/`OFF`).
  - Cek `Batalkan` saat countdown (Slot lama tetap utuh, timer berhenti bersih), `Retake 1`/`Retake 2`, retensi `photos` saat `Ganti Frame`, dan transisi `Lihat Hasil Foto -> placeholder 'result' -> Foto Ulang`.
  - Cek fallback error kamera runtime (`role="alert"`) dan `prefers-reduced-motion: reduce`.
