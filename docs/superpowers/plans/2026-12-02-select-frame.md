# Task 3 (Pilih Frame, Data FRAMES, & FramePreview) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun sumber data `FRAMES` (`1200x1800 px`), komponen reusable `FramePreview` (`2:3`), **Halaman 3 (`select-frame`: Pilih Frame)** beserta sticky CTA mobile dan radio group tanpa `<form>`, serta menyambungkan state `selectedFrameId` di `src/app.tsx` menuju placeholder jujur `'capture'`.

**Architecture:** Konstanta tipe dan koordinat frame didefinisikan terpusat di `src/types/photobooth.ts` dan `src/constants/frames.ts` berdasarkan dimensi terukur `public/frames/frame-1.png` dan `frame-2.png`. `FramePreview` merender slot `z-[1]` memakai konversi persentase relatif di bawah overlay PNG `z-[2]` (`pointer-events-none`), sehingga siap dipakai ulang oleh `CaptureScreen` dan `ResultScreen` pada task berikutnya. `SelectFrameScreen` memanfaatkan `<AppHeader>` dan bar CTA `sticky bottom-0` di mobile.

**Tech Stack:** React 19.3, TypeScript 7 (Vite 8.4 + `babel-plugin-react-compiler`), Tailwind CSS v4.3, `lucide-react`, `oxfmt`, `oxlint`, `pnpm`.

**Spec:** `docs/superpowers/specs/2026-12-02-select-frame-design.md`

---

## Global Constraints

- **Tema Terang Wajib:** Latar utama `#FFFFFF` (`bg-rb-surface-base`) dengan teks `#000000` (`text-rb-content-primary`).
- **RawBlock Design System:** Sudut `0px`, tanpa shadow, border tegas `3px`/`5px`, inversi penuh saat hover/active, font `Archivo Black` / `Work Sans` / `Space Mono`, tanpa `opacity` untuk status disabled.
- **TypeScript (`tsconfig.app.json`):** Wajib `import type` (`verbatimModuleSyntax: true`), tanpa `enum` (`erasableSyntaxOnly: true`), `noUnusedLocals: true`, `noUnusedParameters: true`.
- **Linter & Formatter:** 0 error & 0 warning `oxlint` (`react/rules-of-hooks`, `react/only-export-components`), lolos `oxfmt --check`.
- **Modular & Tanpa Barrel:** Penamaan file `kebab-case`, impor langsung tanpa `index.ts`.
- **Aset Statis Final:** Jangan memodifikasi/menghapus `public/frames/frame-1.png` maupun `public/frames/frame-2.png` (keduanya `1200x1800` RGBA dengan lubang `alpha === 0` di `{ x: 140, y: 130, width: 920, height: 690 }` dan `{ x: 140, y: 860, width: 920, height: 690 }`).
- **Layout & Copy Halaman 3 (`layout-spec.md`):** Tanpa tag `<form>`, tanpa teks judul nama frame di bawah gambar, default `selectedFrameId = null`, border `5px solid #000000` + badge kotak hitam `TERPILIH` di sudut atas kartu aktif, dan placeholder `POSE 1`/`POSE 2` pada slot kosong.
- **Antislop DURING (Mode 1):** Dilarang em dash (`—`) di teks UI/kode; kontras WCAG AA (`7.78:1` `#4A4A4A/#F0F0F0`, `21.00:1` `#FFFFFF/#000000`, `3.99:1` untuk disabled `.rb-btn-lg` `18px` >= `3.0:1`); placeholder `'capture'` wajib punya `// TODO(task-4)` + label jujur; touch target `>= 44x44 px`; `min-h-dvh` & `overflow-x-clip`; komentar hanya menjelaskan _mengapa_.
- **Git Commit Policy:** Jangan menjalankan `git commit` otomatis saat eksekusi; commit dilakukan terpisah via `caveman-commit` setelah verifikasi selesai.

---

## Review Focus

1. **Interaksi `sticky top-0` `<AppHeader>` dan `sticky bottom-0` CTA di mobile (`< 768px`):** Jika kontainer halaman memakai `overflow-hidden` atau tinggi `<main>` tidak memisahkan bar CTA sebagai saudara di bawahnya, bar tombol `Lanjut Ke Sesi Foto` dapat menempel salah atau menutupi bagian bawah Frame 2 saat di-scroll habis. (Dikunci di **Task 3** dengan `overflow-x-clip`, `<main className="flex-1 ...">`, dan uji scroll Chromium `375x667` bahwa dasar Frame 2 terlihat penuh di atas bar CTA.)
2. **Fokus keyboard tersembunyi karena `<input type="radio" className="sr-only">`:** Tanpa indikator fokus pada `<label>`, pengguna keyboard tidak dapat melihat kartu yang aktif saat `Tab` atau menekan `ArrowRight`/`ArrowLeft`. (Dikunci di **Task 3** lewat `has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-rb-black` dan uji keyboard headless.)
3. **Pergeseran ukuran 2px saat border menebal (`3px` ke `5px`):** Mengganti border tanpa kompensasi padding menggeser posisi kartu lain saat diklik. (Dikunci di **Task 3** dengan `border-[3px] p-[10px]` vs `border-[5px] p-2` sehingga total `13px` tetap identik.)
4. **Kolaps tinggi kartu / terhalangnya klik oleh PNG overlay saat load lambat:** Tanpa `aspect-[2/3]`, `width`/`height` eksplisit, dan `pointer-events-none`, gambar bisa menyebabkan layout shift (`CLS`) atau menghalangi event pointer. (Dikunci di **Task 2** dan diverifikasi dari ukuran ter-render `2:3` & rasio bounding box slot di browser.)
5. **Navigasi `'capture'` tidak aman bila `selectedFrame` null:** Klik paksa atau kondisi tak terduga dengan `selectedFrameId === null` tidak boleh memicu error runtime. (Dikunci di **Task 3** lewat `disabled={selectedFrameId === null}` dan di **Task 4** lewat guard sebelum `setActiveTab('capture')` plus fallback aman bila `selectedFrame === null`.)

---

## File Map

| File                                     | Aksi   | Tanggung Jawab                                                                                                                                |
| :--------------------------------------- | :----- | :-------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/types/photobooth.ts`                | Modify | Tambah tipe `FrameSlot`, `FrameConfig`, dan `PhotoPair`.                                                                                      |
| `src/constants/frames.ts`                | Create | Definisikan `FRAME_NATIVE_SIZE` (`1200x1800`) dan `FRAMES` (`frame-1`, `frame-2`).                                                            |
| `src/components/frame-preview.tsx`       | Create | Komponen reusable `FramePreview` (`aspect-[2/3]`, layer slot `z-[1]`, overlay PNG `z-[2]`).                                                   |
| `src/components/select-frame-screen.tsx` | Create | Halaman 3 (`select-frame`): `<AppHeader>`, `<div role="radiogroup">`, kartu radio tanpa `<form>`, badge `TERPILIH`, sticky bottom CTA mobile. |
| `src/app.tsx`                            | Modify | Tambah state `selectedFrameId`, hubungkan `SelectFrameScreen`, dan placeholder jujur `'capture'` (`// TODO(task-4)`).                         |

---

### Task 1: Tipe Frame & Konstanta `FRAMES`

**Files:**

- Modify: `src/types/photobooth.ts:1-5`
- Create: `src/constants/frames.ts`

**Interfaces:**

- Consumes: `src/types/photobooth.ts` (yang sudah berisi `ActiveTab`, `CameraPermissionStatus`, `CameraErrorReason`)
- Produces:
  - `src/types/photobooth.ts`:
    - `export interface FrameSlot { x: number; y: number; width: number; height: number; }`
    - `export interface FrameConfig { id: string; name: string; imageUrl: string; nativeWidth: number; nativeHeight: number; slots: readonly [FrameSlot, FrameSlot]; }`
    - `export type PhotoPair = readonly [string | null, string | null];`
  - `src/constants/frames.ts`:
    - `export const FRAME_NATIVE_SIZE = { width: 1200, height: 1800 } as const;`
    - `export const FRAMES: readonly FrameConfig[]`

- [ ] **Step 1: Tambahkan `FrameSlot`, `FrameConfig`, dan `PhotoPair` di `src/types/photobooth.ts`**

Tambahkan ketiga deklarasi tipe di bawah `CameraErrorReason` tanpa mengubah 3 union type Task 1 yang sudah ada.

- [ ] **Step 2: Buat `src/constants/frames.ts`**

Definisikan `FRAME_NATIVE_SIZE`, konstanta privat `DEFAULT_FRAME_SLOTS: readonly [FrameSlot, FrameSlot]` (`{ x: 140, y: 130, width: 920, height: 690 }` dan `{ x: 140, y: 860, width: 920, height: 690 }`), serta `FRAMES` berisi:

1. `{ id: 'frame-1', name: 'Old Trafford Matchday', imageUrl: '/frames/frame-1.png', nativeWidth: FRAME_NATIVE_SIZE.width, nativeHeight: FRAME_NATIVE_SIZE.height, slots: DEFAULT_FRAME_SLOTS }`
2. `{ id: 'frame-2', name: 'Champions Red & Gold', imageUrl: '/frames/frame-2.png', nativeWidth: FRAME_NATIVE_SIZE.width, nativeHeight: FRAME_NATIVE_SIZE.height, slots: DEFAULT_FRAME_SLOTS }`

Gunakan `import type { FrameConfig, FrameSlot } from '../types/photobooth';` agar lulus `verbatimModuleSyntax`.

- [ ] **Step 3: Verifikasi data `FRAMES` dengan Node 24, format, lint, dan build**

Run: `node -e "import('./src/constants/frames.ts').then(async (m) => { const assert = await import('node:assert/strict'); assert.equal(m.FRAMES.length, 2); assert.equal(m.FRAME_NATIVE_SIZE.width, 1200); assert.equal(m.FRAME_NATIVE_SIZE.height, 1800); for (const f of m.FRAMES) { assert.equal(f.slots.length, 2); assert.deepEqual(f.slots[0], { x: 140, y: 130, width: 920, height: 690 }); assert.deepEqual(f.slots[1], { x: 140, y: 860, width: 920, height: 690 }); } console.log('FRAMES_OK'); })" && pnpm exec oxfmt src/types/photobooth.ts src/constants/frames.ts && pnpm exec oxfmt --check src/types/photobooth.ts src/constants/frames.ts && pnpm run lint && pnpm run build`
Expected: `FRAMES_OK`, seluruh cek exit code `0`, `0` warning/error.

---

### Task 2: Komponen Reusable `FramePreview`

**Files:**

- Create: `src/components/frame-preview.tsx`

**Interfaces:**

- Consumes: `import type { FrameConfig, PhotoPair } from '../types/photobooth';`
- Produces:
  - `export interface FramePreviewProps { frame: FrameConfig; photos?: PhotoPair; className?: string; }`
  - `export const FramePreview = ({ frame, photos, className }: FramePreviewProps) => ...`

- [ ] **Step 1: Implementasikan `FramePreview` di `src/components/frame-preview.tsx`**

Aturan yang dikunci:

1. Kontainer luar: `<div className={className ? \`relative aspect-[2/3] w-full overflow-hidden bg-rb-surface-base select-none ${className}\` : 'relative aspect-[2/3] w-full overflow-hidden bg-rb-surface-base select-none'}>`.
2. Render `frame.slots.map((slot, index) => ...)`:
   - `const photoSrc = photos?.[index] ?? null;`
   - Wrapper slot: `key={index}` dengan kelas `'absolute z-[1] flex items-center justify-center overflow-hidden bg-rb-surface-sunken'` dan `style`:
     - `left: \`${(slot.x / frame.nativeWidth) * 100}%\``
     - `top: \`${(slot.y / frame.nativeHeight) * 100}%\``
     - `width: \`${(slot.width / frame.nativeWidth) * 100}%\``
     - `height: \`${(slot.height / frame.nativeHeight) * 100}%\``
   - Isi slot (pakai ternary eksplisit):
     - Jika `photoSrc`: `<img src={photoSrc} alt={\`${frame.name} pose ${index + 1}\`} width={slot.width} height={slot.height} className="h-full w-full object-cover" />`
     - Jika kosong: `<span className="font-mono text-xs font-bold tracking-wider text-rb-content-secondary uppercase sm:text-sm">POSE {index + 1}</span>`
3. Overlay frame PNG di atas slot:
   - `<img src={frame.imageUrl} alt={frame.name} width={frame.nativeWidth} height={frame.nativeHeight} className="pointer-events-none relative z-[2] block h-full w-full object-cover" />`
   - Tambahkan 1 komentar singkat menjelaskan _mengapa_ overlay memakai `pointer-events-none` (agar klik/sentuhan pada kartu radio atau slot di Task 4 tetap tembus bersih).

- [ ] **Step 2: Verifikasi format, lint, dan build**

Run: `pnpm exec oxfmt src/components/frame-preview.tsx && pnpm exec oxfmt --check src/components/frame-preview.tsx && pnpm run lint && pnpm run build`
Expected: Exit code `0`, `0` error & `0` warning.

---

### Task 3: Halaman 3 (`SelectFrameScreen`: Pilih Frame)

**Files:**

- Create: `src/components/select-frame-screen.tsx`

**Interfaces:**

- Consumes:
  - `import type { FrameConfig } from '../types/photobooth';`
  - `import { AppHeader } from './app-header';`
  - `import { FramePreview } from './frame-preview';`
  - `import { ArrowLeft } from 'lucide-react';`
- Produces:
  - `export interface SelectFrameScreenProps { frames: readonly FrameConfig[]; selectedFrameId: string | null; onSelectFrame: (frameId: string) => void; onBack: () => void; onContinue: () => void; }`
  - `export const SelectFrameScreen = (props: SelectFrameScreenProps) => ...`

- [ ] **Step 1: Implementasikan `SelectFrameScreen` di `src/components/select-frame-screen.tsx`**

Detail yang dikunci dari spec:

1. Root wrapper: `<div className="flex min-h-dvh flex-col overflow-x-clip bg-rb-surface-base text-rb-content-primary">` (pakai `overflow-x-clip` agar header `sticky top-0` dan CTA `sticky bottom-0` tidak terblokir).
2. `<AppHeader title="Pilih Frame" left={...} />` dengan `<button type="button" onClick={onBack} className="rb-btn rb-btn-secondary rb-btn-md shrink-0">` berisi `<ArrowLeft size={18} aria-hidden="true" />` + `<span>Kembali</span>`.
3. `<main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-4 py-6 sm:px-6 md:py-8">`:
   - `<div role="radiogroup" aria-label="Pilih frame foto" className="mx-auto grid w-full max-w-sm grid-cols-1 gap-6 md:max-w-2xl md:grid-cols-2 md:gap-8 lg:max-w-3xl lg:gap-10">`
   - Render `frames.map((frame) => ...)`:
     - `const isSelected = frame.id === selectedFrameId;`
     - `<label key={frame.id}` dengan base kelas `'relative block w-full cursor-pointer bg-rb-white has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-rb-black'` + kondisi aktif `'border-[5px] border-rb-black p-2'` vs non-aktif `'border-[3px] border-rb-black p-[10px] hover:bg-rb-surface-hover'` (komentar 1 baris menjelaskan kompensasi `3+10 = 5+8` agar kartu tidak bergeser 2px saat dipilih).
     - Di dalam `<label>`:
       - `<input type="radio" name="frame" value={frame.id} checked={isSelected} onChange={() => onSelectFrame(frame.id)} className="sr-only" aria-label={\`Pilih frame ${frame.name}\`} />`
       - Jika `isSelected`: `<span className="absolute top-2 left-2 z-20 bg-rb-black px-2.5 py-1 font-sans text-xs font-bold tracking-wider text-rb-white uppercase">TERPILIH</span>` (memakai ternary `isSelected ? (...) : null`).
       - `<FramePreview frame={frame} />` (tanpa teks judul frame di bawah kartu).
4. Bar CTA bawah (saudara langsung di bawah `<main>` agar selalu tampil di bawah viewport HP tanpa menutupi dasar Frame 2 saat scroll mentok):
   - `<div className="sticky bottom-0 z-10 border-t-[3px] border-rb-black bg-rb-surface-base px-4 py-3 md:static md:border-t-0 md:bg-transparent md:px-6 md:pt-0 md:pb-8">`
   - `<button type="button" onClick={onContinue} disabled={selectedFrameId === null} className="rb-btn rb-btn-primary rb-btn-lg mx-auto flex w-full max-w-sm">Lanjut Ke Sesi Foto</button>`

- [ ] **Step 2: Verifikasi format, lint, dan build**

Run: `pnpm exec oxfmt src/components/select-frame-screen.tsx && pnpm exec oxfmt --check src/components/select-frame-screen.tsx && pnpm run lint && pnpm run build`
Expected: Exit code `0`, `0` error & `0` warning.

---

### Task 4: Integrasi Root (`src/app.tsx`), Uji Browser, & Delivery Gate

**Files:**

- Modify: `src/app.tsx:1-94`

**Interfaces:**

- Consumes:
  - `import { FRAMES } from './constants/frames';`
  - `import { SelectFrameScreen } from './components/select-frame-screen';`
- Produces:
  - Root `App` dengan state `selectedFrameId: string | null`, layar penuh `'select-frame'`, dan placeholder sementara `'capture'` (`// TODO(task-4)`).

- [ ] **Step 1: Perbarui `src/app.tsx`**

Aturan yang dikunci:

1. Tambah `const [selectedFrameId, setSelectedFrameId] = useState<string | null>(null);`.
2. Hitung turunan saat render (tanpa `useEffect`):
   `const selectedFrame = FRAMES.find((frame) => frame.id === selectedFrameId) ?? null;`
3. Ganti blok `if (activeTab === 'select-frame')` (baris 38-83):
   - Render `<SelectFrameScreen frames={FRAMES} selectedFrameId={selectedFrameId} onSelectFrame={setSelectedFrameId} onBack={() => setActiveTab('start')} onContinue={() => { if (selectedFrameId !== null) setActiveTab('capture'); }} />`.
4. Tambah blok `if (activeTab === 'capture')` (`// TODO(task-4): replace placeholder with CaptureScreen`):
   - Wrapper `flex min-h-dvh flex-col overflow-x-clip bg-rb-surface-base text-rb-content-primary`.
   - `<AppHeader title="Sesi Foto" left={<button type="button" onClick={() => setActiveTab('select-frame')} className="rb-btn rb-btn-secondary rb-btn-md shrink-0"><ArrowLeft size={18} aria-hidden="true" /><span>Ganti Frame</span></button>} />`.
   - `<main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6">` berisi `.rb-card w-full max-w-md text-center`:
     - `<h2>Segera Hadir</h2>`, teks `"Halaman Sesi Foto segera hadir di Task 4."`, nama frame terpilih (`selectedFrame ? \`Frame terpilih: ${selectedFrame.name}\` : 'Belum ada frame yang dipilih.'`), dan tombol `Ganti Frame`ke`'select-frame'`.

- [ ] **Step 2: Jalankan pengecekan statis penuh**

Run: `pnpm exec oxfmt index.html src/ docs/superpowers/ && pnpm exec oxfmt --check index.html src/ docs/superpowers/ && pnpm run lint && pnpm run build && (grep -rn "—" index.html src/ || echo "ZERO_EM_DASH")`
Expected: Semua exit code `0`, `0` warning/error, `ZERO_EM_DASH`.

- [ ] **Step 3: Verifikasi runtime & click-through di Chromium headless (R-35)**

Jalankan skrip verifikasi browser terhadap `http://localhost:5173/` dengan fake webcam stream dan pastikan semua poin berikut PASS (`0` console errors):

1. **Navigasi masuk:** Start (`Mulai Berfoto`) -> masuk `'select-frame'`, header `Pilih Frame` tinggi `75px` mobile / `83px` desktop (`sticky top-0`).
2. **Render 2 frame:** Tepat `2` kartu `<input type="radio" name="frame">` tanpa `<form>`, tanpa teks judul di bawah kartu, gambar `/frames/frame-1.png` & `/frames/frame-2.png` ter-load penuh (`naturalWidth === 1200`, `naturalHeight === 1800`), `POSE 1` & `POSE 2` tampil di slot transparan `#F0F0F0`, tidak ada `TERPILIH`, tombol `Lanjut Ke Sesi Foto` awalnya `disabled` (`cursor: not-allowed`).
3. **Seleksi & stabilitas ukuran:** Klik Frame 1 -> radio checked, border jadi `5px solid rgb(0, 0, 0)`, badge `TERPILIH` tampil, tinggi/lebar kartu tidak bergeser (`0px` shift), tombol `Lanjut Ke Sesi Foto` aktif (`disabled === false`).
4. **Retensi state:** Klik `← Kembali` -> kembali ke `'start'` -> klik `Mulai Berfoto` lagi -> Frame 1 masih terpilih dan `Lanjut Ke Sesi Foto` tetap aktif.
5. **Navigasi keyboard:** Fokus radio group + tekan `ArrowRight` / `ArrowDown` -> pindah ke Frame 2 (`TERPILIH` berpindah ke Frame 2).
6. **Transisi sementara `'capture'`:** Klik `Lanjut Ke Sesi Foto` -> pindah ke `Sesi Foto` placeholder menampilkan `Frame terpilih: Champions Red & Gold` -> klik `← Ganti Frame` -> kembali ke `'select-frame'`.
7. **Responsif & sticky bottom mobile:**
   - Desktop `1280x800`: 2 kartu berdampingan (`left[0] < left[1]`), tombol `Lanjut Ke Sesi Foto` statis di bawah kartu, `0` horizontal overflow.
   - Mobile `375x667` & `320x640`: `grid-cols-1` (`top[0] < top[1]`), bar CTA `sticky bottom-0` menempel di bawah saat posisi atas dan tidak menutupi ujung bawah Frame 2 saat scroll mentok (`bottom` kartu Frame 2 `<= top` bar CTA atau terlihat utuh), `0` horizontal overflow, dan `200%` font resize tanpa klip.
8. **Console bersih & visual screenshot:** `0` error/warning Console; inspeksi screenshot desktop & mobile via `read_file`.

- [ ] **Step 4: Jalankan `antislop` Delivery Gate & perbarui `walkthrough.md`**

Laporkan status PASS/FAIL Delivery Gate + evidence R-35 serta catatan visual screenshot sebelum deklarasi selesai.
