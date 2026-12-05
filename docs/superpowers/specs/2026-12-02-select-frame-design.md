# Design Spec: Task 3 (Pilih Frame, Data FRAMES, & FramePreview)

- **Tanggal:** 2026-12-02
- **Status:** Draft untuk review (menunggu persetujuan user sebelum `writing-plans`)
- **Acuan Utama:**
  - `docs/design/layout-spec.md` (Bagian 1, 4, dan 7)
  - `docs/brief.md`
  - `.design/DESIGN.md` (RawBlock)
  - `AGENTS.md`

---

## 1. Tujuan & Alasan (Intent & Why)

Task 3 membangun **Halaman 3 (`select-frame`: Pilih Frame)** sekaligus fondasi data dan pratinjau frame PNG `1200x1800` yang nanti dipakai ulang oleh Halaman 4 (`capture`) dan Halaman 5 (`result`):

1. Mendefinisikan tipe frame dan konstanta `FRAMES` (`frame-1.png` dan `frame-2.png`) di `src/types/photobooth.ts` dan `src/constants/frames.ts` memakai koordinat slot transparan `4:3` terukur.
2. Membangun komponen reusable `FramePreview` (`src/components/frame-preview.tsx`) dengan rasio terkunci `aspect-[2/3]` dan penempatan slot berbasis persentase relatif agar identik di semua ukuran layar.
3. Membangun `SelectFrameScreen` (`src/components/select-frame-screen.tsx`) menggunakan `<input type="radio" className="sr-only">` di dalam `<label>` tanpa `<form>`, penanda aktif `border 5px solid #000000` + badge `TERPILIH`, serta bar tombol `Lanjut Ke Sesi Foto` yang `sticky bottom-0` di mobile dan statis di desktop.
4. Menyambungkan state `selectedFrameId` di `src/app.tsx` beserta placeholder jujur sementara untuk `activeTab === 'capture'` sampai Task 4 dikerjakan.

Implementasi kamera capture, timer countdown, audio `use-sound`, filter `Normal`/`Hitam Putih`, utilitas crop `src/utils/image.ts`, dan ekspor `.jpg` ditunda ke Task 4 dan Task 5.

---

## 2. Design Read & Aturan Desain (`antislop` DURING + RawBlock)

> Reading this as: antarmuka pemilih frame photo booth fans Manchester United dengan sistem brutalist RawBlock (latar putih `#FFFFFF`, sudut `0px`, tanpa shadow, border tebal `3px`/`5px`), dial **ENERGY 3 / RHYTHM 2 / MOTION 1**.

### Alasan 1 Baris Keputusan Desain (R-31 & Purpose-Gate)

- **Palet & Kontras (R-25):** Kanvas utama tetap `#FFFFFF` dengan teks/border `#000000` (21.00:1); kotak placeholder slot memakai `#F0F0F0` dengan teks `POSE 1`/`POSE 2` warna `#4A4A4A` (7.78:1 AA PASS); badge aktif `TERPILIH` memakai `#FFFFFF` di atas `#000000` (21.00:1 AA PASS); tombol `Lanjut Ke Sesi Foto` memakai `.rb-btn-lg` (`18px` bold) sehingga saat `disabled` (`#767676` di atas `#F0F0F0`, rasio 3.99:1) tetap lolos standar WCAG AA large text (`>= 3.0:1`).
- **Tipografi (R-06):** `Archivo Black` untuk judul halaman di `<AppHeader>`, `Work Sans` uppercase tebal untuk badge `TERPILIH` dan CTA `Lanjut Ke Sesi Foto`, `Space Mono` untuk label `POSE 1`/`POSE 2`, selaras dengan `.design/DESIGN.md`.
- **Ikon (`lucide-react`, R-04):** Hanya memakai `ArrowLeft` (`aria-hidden="true"`) pada tombol `Kembali`; kartu frame tidak memakai ikon dekoratif karena gambar PNG frame sendiri menjadi fokus visual.
- **Komposisi & Ritme (RHYTHM 2):** Berbeda dari layar `start` (terpusat) dan `camera` (asimetris `7:5`), layar `select-frame` memakai perbandingan visual simetris 2 kartu di desktop dan tumpukan 1 kolom lega di mobile agar detail kedua desain frame MU mudah dibandingkan.
- **Gerakan (MOTION 1):** Hanya pergantian ketebalan border (`3px` ke `5px`), kemunculan badge `TERPILIH`, dan inversi warna hover/active tombol sesuai RawBlock, tanpa animasi fade/scale/bounce.

---

## 3. Goals, Non-Goals, & Anti-Goals

### Goals

- `FRAMES` menjadi satu-satunya sumber data untuk kedua frame (`/frames/frame-1.png` dan `/frames/frame-2.png`) dengan koordinat slot terverifikasi (`{ x: 140, y: 130, width: 920, height: 690 }` dan `{ x: 140, y: 860, width: 920, height: 690 }`).
- `FramePreview` dapat menampilkan placeholder `POSE 1`/`POSE 2` sekarang dan menerima `photos` (`[string | null, string | null]`) untuk Task 4 dan Task 5 tanpa mengubah kontrak komponennya.
- `SelectFrameScreen` dapat dioperasikan penuh lewat mouse, sentuhan mobile, maupun keyboard (`Tab`, `ArrowUp/Down/Left/Right`, `Space`) dengan focus ring yang terlihat jelas di luar kartu.
- Saat `selectedFrameId` masih `null`, tombol `Lanjut Ke Sesi Foto` nonaktif (`disabled`, `cursor: not-allowed`). Setelah user memilih frame, tombol aktif penuh dan memindahkan tab ke `'capture'`.
- Pilihan `selectedFrameId` dipertahankan selama sesi aktif (tidak hilang saat user menekan `Kembali` ke `'start'`).

### Non-Goals (Ditunda ke Task 4 & Task 5)

- Utilitas canvas crop `4:3`, mirror, grayscale pre-bake (`src/utils/image.ts`), countdown, suara `beep.wav`/`shutter.wav`, `FlashOverlay`, filter warna, dan ekspor `.jpg` via `html-to-image`.
- Penambahan frame ke-3 atau pengeditan aset PNG di `public/frames/`.

### Anti-Goals

- Membungkus radio group dengan `<form>` atau menampilkan judul teks di bawah kartu frame (harus murni gambar frame sesuai `layout-spec.md`).
- Memakai `position: fixed` pada bar CTA bawah di mobile yang berisiko menutupi bagian bawah Frame 2 saat di-scroll habis.
- Menggunakan `opacity` untuk status disabled tombol atau membiarkan kartu melompat ukurannya ketika border menebal dari `3px` ke `5px`.

---

## 4. Batasan Teknis (Constraints)

- **TypeScript (`tsconfig.app.json`):** `verbatimModuleSyntax: true` (`import type`), `erasableSyntaxOnly: true` (tanpa `enum`), `noUnusedLocals: true`, `noUnusedParameters: true`.
- **Linter & Formatter:** 0 error & 0 warning `oxlint` (`react/only-export-components`), lolos `oxfmt --check`.
- **No Barrel Files & `kebab-case`:** Impor langsung ke file (`src/constants/frames.ts`, `src/components/frame-preview.tsx`, `src/components/select-frame-screen.tsx`).
- **Aset PNG Final (`public/frames/`):** Hasil inspeksi file aktual memastikan kanvas `1200x1800` RGBA memiliki lubang transparan (`alpha === 0`) tepat di `(140, 130, 920, 690)` dan `(140, 860, 920, 690)`. Elemen border/stiker di PNG berada di lapisan atas (`z-2`, `pointer-events-none`).

---

## 5. Pendekatan Arsitektur & Keputusan

| Pendekatan                                                      | Ringkasan                                                                                                                 | Trade-off                                                                                                                                 | Keputusan   |
| :-------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------- | :---------- |
| **1. `FRAMES` + Reusable `FramePreview` + `SelectFrameScreen`** | Pisahkan konstanta `FRAMES`, komponen `FramePreview` (`2:3` slot persentase), dan layar `SelectFrameScreen` sejak Task 3. | Menambah 1 file komponen baru di Task 3, tetapi langsung siap dipakai ulang oleh `CaptureScreen` dan `ResultScreen` tanpa refactor nanti. | **Dipilih** |
| **2. Inline Card Markup di `SelectFrameScreen`**                | Merender slot persentase langsung di dalam `SelectFrameScreen`.                                                           | Lebih sedikit 1 file sekarang, tetapi memicu bongkar-pasang kode saat Task 4 butuh pratinjau frame yang sama.                             | Ditolak     |
| **3. Gabung `src/utils/image.ts` di Task 3**                    | Sekaligus membangun fungsi crop/grayscale sebelum ada capture/export.                                                     | Kode mati belum dipakai dan belum teruji runtime di Task 3 (melanggar YAGNI).                                                             | Ditolak     |

---

## 6. Spesifikasi Arsitektur & Detail Komponen

### A. Struktur File Task 3

```text
src/types/photobooth.ts                 [MODIFY] tambah FrameSlot, FrameConfig, PhotoPair
src/constants/frames.ts                 [NEW]    FRAME_NATIVE_SIZE & FRAMES (frame-1, frame-2)
src/components/frame-preview.tsx        [NEW]    komponen reusable 2:3 slot z-1 + overlay PNG z-2
src/components/select-frame-screen.tsx  [NEW]    Halaman 3 (activeTab === 'select-frame')
src/app.tsx                             [MODIFY] state selectedFrameId, SelectFrameScreen, placeholder 'capture'
```

### B. Penambahan Tipe (`src/types/photobooth.ts`)

```ts
export interface FrameSlot {
	x: number;
	y: number;
	width: number;
	height: number;
}

export interface FrameConfig {
	id: string;
	name: string;
	imageUrl: string;
	nativeWidth: number;
	nativeHeight: number;
	slots: readonly [FrameSlot, FrameSlot];
}

export type PhotoPair = readonly [string | null, string | null];
```

### C. Konstanta Frame (`src/constants/frames.ts`)

- Mengekspor `FRAME_NATIVE_SIZE = { width: 1200, height: 1800 } as const`.
- Mengekspor `FRAMES: readonly FrameConfig[]`:
  1. `frame-1`: `name: 'Old Trafford Matchday'`, `imageUrl: '/frames/frame-1.png'`, `nativeWidth: 1200`, `nativeHeight: 1800`, slots `[{ x: 140, y: 130, width: 920, height: 690 }, { x: 140, y: 860, width: 920, height: 690 }]`.
  2. `frame-2`: `name: 'Champions Red & Gold'`, `imageUrl: '/frames/frame-2.png'`, `nativeWidth: 1200`, `nativeHeight: 1800`, slots identik.
- `name` dipakai untuk `alt` gambar dan `aria-label` radio, tetapi tidak ditampilkan sebagai teks di bawah kartu.

### D. Komponen Reusable `FramePreview` (`src/components/frame-preview.tsx`)

**Props:**

- `frame: FrameConfig`
- `photos?: PhotoPair` (opsional, default `[null, null]`)
- `className?: string` (opsional untuk penyesuaian lebar dari parent)

**Aturan rendering:**

- Kontainer luar: `relative aspect-[2/3] w-full overflow-hidden bg-rb-surface-base select-none` digabung `className` bila ada.
- **Lapisan bawah (`z-[1]`):** Render `frame.slots.map((slot, index) => ...)`:
  - `style={{ left: `${(slot.x / frame.nativeWidth) * 100}%`, top: `${(slot.y / frame.nativeHeight) * 100}%`, width: `${(slot.width / frame.nativeWidth) * 100}%`, height: `${(slot.height / frame.nativeHeight) * 100}%` }}`.
  - Kelas slot: `absolute z-[1] flex items-center justify-center overflow-hidden bg-rb-surface-sunken`.
  - Jika `photos?.[index]` berisi string URL/data URL: render `<img src={photoSrc} alt={`${frame.name} pose ${index + 1}`} width={slot.width} height={slot.height} className="h-full w-full object-cover" />`.
  - Jika kosong (`null`/`undefined`): render `<span className="font-mono text-xs font-bold tracking-wider text-rb-content-secondary uppercase sm:text-sm">POSE {index + 1}</span>`.
- **Lapisan atas (`z-[2]`):** Render `<img src={frame.imageUrl} alt={frame.name} width={frame.nativeWidth} height={frame.nativeHeight} className="pointer-events-none relative z-[2] block h-full w-full object-cover" />`.
- Rasio `aspect-[2/3]` + `width`/`height` eksplisit menjamin zero CLS dan ruang slot `POSE 1`/`POSE 2` tetap utuh selama gambar PNG dimuat.

### E. Halaman 3: Pilih Frame (`src/components/select-frame-screen.tsx`)

**Props:**

- `frames: readonly FrameConfig[]`
- `selectedFrameId: string | null`
- `onSelectFrame: (frameId: string) => void`
- `onBack: () => void`
- `onContinue: () => void`

**Struktur & Tata Letak:**

- Kontainer root: `flex min-h-dvh flex-col overflow-x-clip bg-rb-surface-base text-rb-content-primary` (hindari `overflow-hidden` agar `AppHeader` sticky di atas dan CTA sticky di bawah sama-sama berfungsi).
- **Header (`<AppHeader>`):** `<AppHeader title="Pilih Frame" left={<button type="button" onClick={onBack} className="rb-btn rb-btn-secondary rb-btn-md shrink-0"><ArrowLeft size={18} aria-hidden="true" /><span>Kembali</span></button>} />`.
- **Area Konten (`<main>`):**
  - `mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-4 py-6 sm:px-6 md:py-8` (pada mobile `< 768px`, konten frame dibungkus agar scrollable bersih di atas bar sticky bawah).
  - **Radio Group tanpa `<form>`:**
    - `<div role="radiogroup" aria-label="Pilih frame foto" className="mx-auto grid w-full max-w-sm grid-cols-1 gap-6 md:max-w-2xl md:grid-cols-2 md:gap-8 lg:max-w-3xl lg:gap-10">`
    - Tiap item `frame` di-render sebagai `<label key={frame.id}>`:
      - Base kelas: `relative block w-full cursor-pointer bg-rb-white transition-none has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-rb-black`
      - Kondisi aktif (`frame.id === selectedFrameId`): `border-[5px] border-rb-black p-2`
      - Kondisi tidak aktif: `border-[3px] border-rb-black p-[10px] hover:bg-rb-surface-hover` (kompensasi padding `10px` vs `8px` agar ukuran kartu tidak bergeser 2px saat dipilih).
      - Di dalam `<label>`:
        - `<input type="radio" name="frame" value={frame.id} checked={isSelected} onChange={() => onSelectFrame(frame.id)} className="sr-only" aria-label={`Pilih frame ${frame.name}`} />`
        - Jika `isSelected`: badge kotak hitam di sudut atas kartu `<span className="absolute top-2 left-2 z-20 bg-rb-black px-2.5 py-1 font-sans text-xs font-bold tracking-wider text-rb-white uppercase">TERPILIH</span>`.
        - `<FramePreview frame={frame} />` (tanpa teks judul frame di bawahnya).
- **Bar Tombol Bawah (`Lanjut Ke Sesi Foto`):**
  - Dibungkus elemen di luar scroll area kartu (atau sejajar di akhir `<div className="flex flex-1 flex-col">` setelah `<main>`):
    - `sticky bottom-0 z-10 border-t-[3px] border-rb-black bg-rb-surface-base px-4 py-3 md:static md:mt-2 md:border-t-0 md:bg-transparent md:px-6 md:pb-8`
    - `<button type="button" onClick={onContinue} disabled={selectedFrameId === null} className="rb-btn rb-btn-primary rb-btn-lg mx-auto flex w-full max-w-sm">Lanjut Ke Sesi Foto</button>`
  - Di mobile `< 768px`, bar ini selalu terlihat saat user meninjau Frame 1 & Frame 2, lalu menyatu alami di bawah Frame 2 ketika scroll mencapai dasar tanpa menutupinya. Di tablet/desktop (`>= 768px`), bar kembali menjadi blok tombol statis terpusat di bawah kedua kartu.

### F. Pembaruan Root (`src/app.tsx`)

- Tambahkan `const [selectedFrameId, setSelectedFrameId] = useState<string | null>(null);`.
- Hitung turunan saat render: `const selectedFrame = FRAMES.find((frame) => frame.id === selectedFrameId) ?? null;`.
- Saat `activeTab === 'select-frame'`: render `<SelectFrameScreen frames={FRAMES} selectedFrameId={selectedFrameId} onSelectFrame={setSelectedFrameId} onBack={() => setActiveTab('start')} onContinue={() => { if (selectedFrameId !== null) setActiveTab('capture'); }} />`.
- Saat `activeTab === 'capture'`: ganti menjadi placeholder jujur sementara (`// TODO(task-4): replace placeholder with CaptureScreen`):
  - Memakai `<AppHeader title="Sesi Foto" left={<button type="button" onClick={() => setActiveTab('select-frame')} className="rb-btn rb-btn-secondary rb-btn-md shrink-0">...</button>} />` dengan label `Ganti Frame`.
  - Di `<main>`: `.rb-card` menampilkan judul `Segera Hadir`, teks `"Halaman Sesi Foto segera hadir di Task 4."`, nama frame terpilih (`selectedFrame?.name`), dan tombol `Ganti Frame` balik ke `'select-frame'`.

### G. Kebersihan Komentar Kode (`antislop-code`)

- Komentar singkat hanya pada bagian _mengapa_: `pointer-events-none` overlay PNG pada `FramePreview`, kompensasi padding `10px`/`8px` atau `overflow-x-clip` bila non-obvious, dan `// TODO(task-4)` di placeholder `'capture'`.

---

## 7. Ruang Lingkup Builder & Verifikasi di Tahap Plan

Detail eksekusi & pemeriksaan diselesaikan di `writing-plans` Task 3:

- Format, lint, TypeScript build (`pnpm run fmt:check`, `pnpm run lint`, `pnpm run build`), cek zero em dash, uji perhitungan persentase koordinat `FramePreview`, dan verifikasi Chromium headless (`320px`/`375px`/`768px`/`1280px`: 1 kolom vs 2 kolom, `sticky bottom-0` tidak menutupi akhir Frame 2 saat scroll mentok, `TERPILIH` & border `5px`, `disabled -> enabled` button state, navigasi keyboard Arrow + Tab + Space pada radio group, retensi `selectedFrameId` pasca `Kembali`, dan transisi ke placeholder `'capture'`).
