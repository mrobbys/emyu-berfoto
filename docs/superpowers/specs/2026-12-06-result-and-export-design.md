# Design Spec: Task 5 (Halaman 5: Hasil Foto & Ekspor JPG 1200x1800)

- **Tanggal:** 2026-12-06
- **Status:** Draft untuk review (menunggu persetujuan user sebelum `writing-plans`)
- **Acuan Utama:**
  - `docs/design/layout-spec.md` (Bagian 1, 6, dan 7)
  - `docs/brief.md`
  - `.design/DESIGN.md` (RawBlock)
  - `AGENTS.md`

---

## 1. Tujuan & Alasan (Intent & Why)

Task 5 menutup seluruh alur 5 layar MVP **EMYU BERFOTO** dengan membangun **Halaman 5 (`result`: Hasil Foto)** beserta pemrosesan filter warna dan ekspor `.jpg` resolusi native (`1200x1800 px`) 100% client-side:

1. Menambahkan tipe `FilterMode` (`'normal' | 'bw'`) di `src/types/photobooth.ts` dan memperluas komponen reusable `FramePreview` (`src/components/frame-preview.tsx`) agar mendukung filter visual `Hitam Putih` khusus pada lapisan foto slot (`z-[1]`), sementara overlay bingkai PNG Manchester United (`z-[2]`) tetap mempertahankan warna aslinya sesuai standar industri photo booth.
2. Menambahkan utilitas pemrosesan gambar & ekspor di `src/utils/image.ts`:
   - `applyBwContrastPixels` dan `applyBwFilterToDataUrl` (pre-bake grayscale BT.709 + kontras ringan `1.08` langsung di piksel kanvas agar hasil ekspor `.jpg` identik dan tajam di Chrome, Firefox, dan Safari tanpa bug CSS/SVG filter).
   - `buildExportFilename` untuk penamaan otomatis `emyu-berfoto-YYYYMMDD-HHmm.jpg`.
   - `exportNodeToJpeg` memakai `toJpeg` dari `html-to-image` pada resolusi native `1200x1800 px` (`quality: 0.95`, `pixelRatio: 1`, `backgroundColor: '#ffffff'`, `skipFonts: true`) serta memicu unduhan langsung ke perangkat.
3. Membangun `ResultScreen` (`src/components/result-screen.tsx`) dengan proporsi desktop `7 : 5` (`max-h-[76dvh]`), tumpukan responsif mobile/tablet, panel **`Filter Warna`** (`Normal` & `Hitam Putih`), off-screen native export stage `1200x1800 px`, status loading/sukses/error ekspor yang aksesibel, serta 3 tombol aksi (`Download Foto`, `Foto Ulang`, `Mulai Lagi`).
4. Menyambungkan state `filter` dan `ResultScreen` di `src/app.tsx`, menggantikan placeholder sementara `// TODO(task-5)` sehingga seluruh 5 layar MVP aktif penuh tanpa placeholder tersisa.

---

## 2. Design Read & Aturan Desain (`antislop` DURING + RawBlock)

> Reading this as: layar pratinjau hasil cetak & unduh photo booth fans Manchester United bergaya brutalist RawBlock (kanvas putih `#FFFFFF`, sudut `0px`, tanpa shadow, border `3px`/`5px` tajam, inversi warna kontras penuh), dial **ENERGY 3 / RHYTHM 2 / MOTION 1**.

### Alasan 1 Baris Keputusan Desain (R-31 & Purpose-Gate)

- **Palet & Kontras Terukur (`contrast-check.py`, R-25):**
  - Kanvas `#FFFFFF` + teks/border `#000000` = `21.00:1` (PASS).
  - Chip `Filter Warna` (`Normal` & `Hitam Putih`): aktif `#FFFFFF` di atas `#000000` (`21.00:1`), tidak aktif `#000000` di atas `#FFFFFF` (`21.00:1`), hover `#000000` di atas `#E8E8E8` (`17.14:1`).
  - Banner konfirmasi unduhan sukses memakai border & teks `#008000` di atas `#FFFFFF` (`5.14:1`, PASS WCAG AA normal text `>= 4.5:1`).
  - Alert kegagalan ekspor memakai border `#FF0000`, judul `18px` bold `#FF0000` di atas `#FFFFFF` (`4.00:1`, PASS WCAG AA large text `>= 3.0:1`), dan teks instruksi `#000000` di atas `#FFFFFF` (`21.00:1`).
- **Hierarki Aksi & Fokus Visual:**
  - Kolom kiri (`7/12` di desktop) menampilkan komposit frame + 2 foto berbingkai `border-[5px] border-rb-black` sebagai fokus utama layar.
  - Kolom kanan (`5/12` di desktop) menempatkan `Filter Warna` di atas, diikuti satu CTA hitam pekat `.rb-btn-primary .rb-btn-lg` (**`Download Foto`**) dan dua aksi sekunder `.rb-btn-secondary .rb-btn-lg` (**`Foto Ulang`** dan **`Mulai Lagi`**) agar hierarki aksi utama langsung terbaca.
- **Tipografi (R-06):** `Archivo Black` untuk judul `<AppHeader>` (`Hasil Foto`) dan label panel `.rb-label` (`Hasil Foto`, `Filter Warna`); `Work Sans` uppercase tebal untuk chip filter dan 3 tombol aksi; `Space Mono` untuk status konfirmasi nama file unduhan.
- **Ikon (`lucide-react`, R-04):** Hanya ikon fungsional dengan `aria-hidden="true"` (`Download` pada `Download Foto`, `Camera` pada `Foto Ulang`, `RotateCcw` pada `Mulai Lagi`), nol ikon dekoratif.
- **Komposisi & Ritme (RHYTHM 2):** Proporsi asimetris `7 : 5` di desktop (berbeda dari `3 : 6 : 3` pada `capture` dan `1 : 1` pada `select-frame`) agar hasil cetak vertikal `2:3` tampil lega dalam satu layar (`calc(76dvh * 2 / 3)`) tanpa memotong bagian bawah bingkai.
- **Gerakan (MOTION 1):** Tanpa animasi dekoratif; hanya inversi warna RawBlock saat interaksi tombol/chip dan transisi instan filter pratinjau.

---

## 3. Keputusan Produk yang Sudah Disepakati

| Topik                            | Keputusan Final                                                                                                                                   |
| :------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Cakupan Filter `Hitam Putih`** | Hanya mengubah kedua foto di dalam slot frame; bingkai PNG Manchester United (merah, emas, logo, skor) tetap berwarna asli (standar photo booth). |
| **Tone Filter `Hitam Putih`**    | Hitam Putih kontras ringan ala photo box: luminance BT.709 + dorongan kontras `1.08` agar foto tajam dan tidak kusam abu-abu.                     |
| **Perilaku `Download Foto`**     | Ekspor `.jpg` `1200x1800 px` (`quality: 0.95`, `pixelRatio: 1`) via `toJpeg` `html-to-image` dengan nama `emyu-berfoto-YYYYMMDD-HHmm.jpg`.        |
| **Perilaku `Foto Ulang`**        | Kembali ke `'capture'` dengan kedua foto di `photos` tetap dipertahankan (user bebas pakai `Retake 1`, `Retake 2`, atau `Foto Ulang Semua`).      |
| **Perilaku `Mulai Lagi`**        | Langsung reset `photos` (`[null, null]`), `selectedFrameId` (`null`), dan `filter` (`'normal'`), lalu kembali ke `'start'` dalam 1 klik.          |

---

## 4. Goals, Non-Goals, & Anti-Goals

### Goals

- Pratinjau komposit akhir tampil proporsional `2:3` dan muat dalam satu viewport desktop (`max-w-[min(100%,calc(76dvh*2/3))]`) tanpa memotong bagian bawah frame maupun memicu scroll horizontal di mobile (`320px+`).
- Pergantian `Normal` <-> `Hitam Putih` memperbarui pratinjau seketika tanpa merusak warna merah/emas bingkai PNG.
- Klik `Download Foto` menghasilkan berkas `.jpg` valid berdimensi tepat **`1200 x 1800 px`** di mana:
  - Pada mode `Normal`: kedua foto berwarna asli dan bingkai berwarna asli.
  - Pada mode `Hitam Putih`: piksel di dalam Slot 1 & Slot 2 berstatus grayscale (`R === G === B` dengan toleransi kompresi JPEG), sedangkan area bingkai merah/emas di luar slot tetap berwarna penuh.
- Pengguna dapat mengunduh berkali-kali (misalnya unduh versi `Normal` lalu ganti `Hitam Putih` dan unduh lagi) tanpa keluar dari halaman `Hasil Foto`.
- Selama proses ekspor berjalan, kontrol filter & tombol aksi terkunci sementara dengan label `Menyimpan...` dan pengumuman status aksesibel; setelah selesai tampil konfirmasi nama berkas tersimpan.
- Seluruh 5 layar (`start -> camera -> select-frame -> capture -> result -> start`) terhubung utuh tanpa satu pun `// TODO` placeholder tersisa.

### Non-Goals

- Filter tambahan selain `Normal` & `Hitam Putih` (misal Sepia, Vintage, LUT).
- Ekspor format `.png`, `.webp`, video `.mp4`, atau sharing/upload ke server/cloud/QR.
- Mengubah atau menghapus `selectedDeviceId`, `delaySeconds`, atau `isMirrored` saat user klik `Mulai Lagi` (preferensi perangkat tetap nyaman dipakai di sesi berikutnya).

### Anti-Goals

- Mengandalkan CSS `filter: grayscale(100%)` semata pada node export stage `html-to-image` (rawan gagal pada SVG `<foreignObject>` di Safari/WebKit).
- Menaruh `ref` export stage langsung pada elemen `left-[-9999px]` atau `opacity-0`/`hidden` (dapat membuat `toJpeg` menghasilkan kanvas putih kosong).
- Membiarkan `html-to-image` memuat ulang Google Fonts eksternal saat ekspor gambar murni (wajib `skipFonts: true` agar bebas CORS error & cepat).
- Menerapkan grayscale ke seluruh kontainer `FramePreview` termasuk gambar overlay PNG frame.

---

## 5. Batasan Teknis (Constraints)

- **TypeScript (`tsconfig.app.json`):** `verbatimModuleSyntax: true` (`import type`), `erasableSyntaxOnly: true` (tanpa `enum`), `noUnusedLocals: true`, `noUnusedParameters: true`.
- **React 19 + React Compiler (`babel-plugin-react-compiler`):** Jangan memutasi `.current` ref di fase render; gunakan state & effect bersih dengan cancellation flag untuk pre-bake asinkron.
- **Linter & Formatter:** 0 error & 0 warning `oxlint`, lolos `oxfmt --check`.
- **No Barrel Files & `kebab-case`:** Impor langsung ke tiap file modul.
- **Library Pilihan (`AGENTS.md`):** Wajib memakai `toJpeg` dari `html-to-image` untuk ekspor `.jpg` `1200x1800 px`.
- **Guardrail Mobile (`layout-spec.md` §7B):** Semua tombol/chip minimal `44x44 px` dengan gap `>= 8px`, zero horizontal overflow (`overflow-x-clip` + `min-w-0`), dan rasio `aspect-[2/3]` terkunci.

---

## 6. Pendekatan Arsitektur & Keputusan

| Pendekatan                                                                                                               | Ringkasan                                                                                                                                               | Trade-off                                                                                                                                                         | Keputusan   |
| :----------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------- |
| **1. `FramePreview` + Pre-bake B&W (`src/utils/image.ts`) + `ResultScreen` + Off-screen `1200x1800` Stage via `toJpeg`** | Pakai ulang `FramePreview` untuk preview & export stage `1200x1800`, pre-bake piksel B&W kontras `1.08` untuk ekspor, dan `toJpeg` (`skipFonts: true`). | Menambah 1 off-screen stage `1200x1800` saat di `result`, tetapi 100% sesuai `AGENTS.md`/`layout-spec.md`, bebas bug filter Safari, dan zero duplikasi koordinat. | **Dipilih** |
| **2. Ekspor Pure HTML5 Canvas (`drawImage`) Tanpa `html-to-image`**                                                      | Menggambar langsung 2 foto + overlay PNG pada `<canvas width="1200" height="1800">`.                                                                    | Tanpa off-screen DOM node, tetapi menyimpang dari kesepakatan library `html-to-image` di `AGENTS.md` & `layout-spec.md`.                                          | Ditolak     |

---

## 7. Spesifikasi Arsitektur & Detail Komponen

### A. Struktur File Task 5

```text
src/types/photobooth.ts             [MODIFY] tambah FilterMode = 'normal' | 'bw'
src/utils/image.ts                  [MODIFY] tambah applyBwContrastPixels, applyBwFilterToDataUrl, buildExportFilename, exportNodeToJpeg
src/components/frame-preview.tsx    [MODIFY] tambah prop opsional filterMode?: FilterMode (terapkan B&W khusus pada <img> foto slot z-[1])
src/components/result-screen.tsx    [NEW]    Halaman 5 (activeTab === 'result') desktop 7:5, mobile stack, off-screen 1200x1800 export stage
src/app.tsx                         [MODIFY] tambah state filter, hubungkan ResultScreen, hapus placeholder & import tidak terpakai
```

### B. Penambahan Tipe (`src/types/photobooth.ts`)

```ts
export type FilterMode = 'normal' | 'bw';
```

### C. Utilitas Pre-bake B&W & Ekspor JPG (`src/utils/image.ts`)

Tambahkan konstanta & fungsi berikut tanpa mengubah fungsi Task 4 yang sudah ada:

- **Konstanta:**
  - `BW_CONTRAST_FACTOR = 1.08`
  - `EXPORT_JPEG_QUALITY = 0.95`
- **`applyBwContrastPixels(data: Uint8ClampedArray, contrast = BW_CONTRAST_FACTOR): Uint8ClampedArray`**
  - Memproses buffer RGBA piksel per piksel memakai luminance BT.709 (`0.2126 * r + 0.7152 * g + 0.0722 * b`) lalu kontras linear `Math.max(0, Math.min(255, Math.round((lum - 128) * contrast + 128)))` untuk kanal `R`, `G`, `B` sambil mempertahankan kanal `A`.
- **`applyBwFilterToDataUrl(dataUrl: string, contrast = BW_CONTRAST_FACTOR): Promise<string>`**
  - Memuat `dataUrl` ke `Image`, menggambarnya pada off-screen `<canvas>` berukuran `naturalWidth x naturalHeight`, menjalankan `applyBwContrastPixels` pada `ImageData`, lalu mengembalikan `canvas.toDataURL('image/jpeg', EXPORT_JPEG_QUALITY)`.
- **`buildExportFilename(date: Date = new Date()): string`**
  - Mengembalikan `emyu-berfoto-YYYYMMDD-HHmm.jpg` memakai waktu lokal dengan zero-padding 2 digit (`MM`, `DD`, `HH`, `mm`).
- **`waitForImagesReady(container: HTMLElement): Promise<void>`**
  - Menunggu seluruh `<img>` di dalam export stage selesai `complete` & `decode()` (defensif menangkap error `decode` agar tidak memblokir bila gambar sudah loaded) ditambah 2 `requestAnimationFrame` agar browser menyelesaikan paint sebelum `toJpeg`.
- **`exportNodeToJpeg(node: HTMLElement, options: { width: number; height: number; filename: string }): Promise<string>`**
  - Menunggu `waitForImagesReady(node)`.
  - Memanggil `toJpeg(node, { width, height, canvasWidth: width, canvasHeight: height, pixelRatio: 1, quality: EXPORT_JPEG_QUALITY, backgroundColor: '#ffffff', skipFonts: true })`.
  - Memicu unduhan browser melalui `<a href={dataUrl} download={filename}>` lalu mengembalikan `dataUrl`.

### D. Perluasan `FramePreview` (`src/components/frame-preview.tsx`)

- Tambahkan prop opsional `filterMode?: FilterMode` (default `'normal'`).
- Hanya pada `<img src={photoSrc} ... />` di lapisan slot (`z-[1]`):
  - `filterMode === 'bw'` -> `'h-full w-full object-cover grayscale contrast-[1.08]'`
  - `filterMode === 'normal'` -> `'h-full w-full object-cover'`
- `<img src={frame.imageUrl} ... />` di lapisan atas (`z-[2]`) **tidak pernah** menerima class filter sehingga bingkai PNG MU selalu berwarna penuh.
- Pemanggil lama (`SelectFrameScreen` dan `CaptureScreen`) tetap bekerja tanpa perubahan karena `filterMode` opsional dan default `'normal'`.

### E. Halaman 5: Hasil Foto (`src/components/result-screen.tsx`)

**Props:**

- `frame: FrameConfig`
- `photos: readonly [string, string]`
- `filter: FilterMode`
- `onSelectFilter: (filter: FilterMode) => void`
- `onRetake: () => void`
- `onRestart: () => void`

**State & Mekanisme Ekspor Anti-Race:**

- `const exportStageRef = useRef<HTMLDivElement>(null);`
- `const [bwPhotos, setBwPhotos] = useState<readonly [string, string] | null>(null);`
- `const [exportStatus, setExportStatus] = useState<'idle' | 'exporting' | 'success' | 'error'>('idle');`
- `const [lastFilename, setLastFilename] = useState<string>('');`
- Pre-bake `bwPhotos` dilakukan di `useEffect` (dilindungi `cancelled = false`) saat `photos` tersedia atau saat `filter === 'bw'` ketika `bwPhotos === null`, sehingga ketika user menekan `Download Foto` dalam mode `Hitam Putih`:
  - Jika `bwPhotos` sudah siap, off-screen stage sudah langsung memuat gambar B&W ter-decode;
  - Jika belum siap (misalnya klik sangat cepat tepat setelah memilih `Hitam Putih`), `handleDownload` menyelesaikan `Promise.all([applyBwFilterToDataUrl(photos[0]), applyBwFilterToDataUrl(photos[1])])`, menyimpannya ke state, menunggu render + `waitForImagesReady(exportStageRef.current)`, lalu menjalankan `exportNodeToJpeg`.
- Off-screen native export stage dibungkus 2 lapis agar `toJpeg` tidak meng-clone offset `-9999px`:
  ```tsx
  <div
  	aria-hidden="true"
  	className="pointer-events-none fixed top-0 left-[-9999px] z-[-1] overflow-hidden"
  >
  	<div
  		ref={exportStageRef}
  		style={{ width: frame.nativeWidth, height: frame.nativeHeight }}
  	>
  		<FramePreview
  			frame={frame}
  			photos={filter === 'bw' && bwPhotos !== null ? bwPhotos : photos}
  			filterMode="normal"
  		/>
  	</div>
  </div>
  ```

**Struktur & Tata Letak:**

- **Root:** `flex min-h-dvh flex-col overflow-x-clip bg-rb-surface-base text-rb-content-primary`.
- **Header (`<AppHeader>`):** `<AppHeader title="Hasil Foto" />` (kiri kosong, kanan `Hasil Foto`).
- **Konten Utama (`<main>`):**
  - `<main className="mx-auto flex w-full max-w-5xl flex-1 items-start px-4 py-6 sm:px-6 md:items-center md:py-8 lg:px-8">`
  - `<div className="grid w-full grid-cols-1 gap-6 md:grid-cols-12 md:items-center md:gap-8 lg:gap-10">`
  - **Kolom Kiri — Pratinjau Hasil (`min-w-0 md:col-span-7`):**
    - `<h2 className="rb-label mb-3 text-center">Hasil Foto</h2>`
    - `<div className="mx-auto w-full max-w-[340px] border-[5px] border-rb-black bg-rb-white p-2 sm:max-w-[380px] md:max-w-[min(100%,calc(76dvh*2/3))]">`
      - `<FramePreview frame={frame} photos={photos} filterMode={filter} />`
    - `</div>`
  - **Kolom Kanan — Filter & Aksi (`min-w-0 md:col-span-5`):**
    - Kartu Filter (`.rb-card p-4 md:p-5`):
      - `<h2 id="result-filter-label" className="rb-label mb-3">Filter Warna</h2>`
      - `<div role="group" aria-labelledby="result-filter-label" className="grid grid-cols-2 gap-2">`
        - Tombol **`Normal`** & **`Hitam Putih`**: `.rb-chip min-h-[44px] min-w-[44px] border-[3px] px-3 text-sm font-bold`, `data-active`, `aria-pressed`, `disabled={isExporting}`.
    - 3 Tombol Aksi Vertikal (`mt-5 flex flex-col gap-3`):
      1. **`Download Foto`** (`.rb-btn rb-btn-primary rb-btn-lg w-full`, `<Download size={20} aria-hidden="true" />`, label `'Menyimpan...'` saat `isExporting`, `disabled={isExporting}`).
      2. **`Foto Ulang`** (`.rb-btn rb-btn-secondary rb-btn-lg w-full`, `<Camera size={20} aria-hidden="true" />`, `disabled={isExporting}`, `onClick={onRetake}`).
      3. **`Mulai Lagi`** (`.rb-btn rb-btn-secondary rb-btn-lg w-full`, `<RotateCcw size={20} aria-hidden="true" />`, `disabled={isExporting}`, `onClick={onRestart}`).
    - Status feedback di bawah tombol:
      - Saat `isExporting`: `<p role="status" aria-live="polite" className="sr-only">Sedang menyiapkan file foto JPG...</p>`.
      - Saat `exportStatus === 'success'`: `<p role="status" aria-live="polite" className="mt-3 border-2 border-rb-success bg-rb-white px-3 py-2 font-mono text-xs font-bold text-rb-success">Mengunduh foto: {lastFilename}</p>` (hilang otomatis setelah `3 detik` lewat `useEffect` + `clearTimeout`).
      - Saat `exportStatus === 'error'`: `<div role="alert" className="mt-3 border-[3px] border-rb-error bg-rb-white px-3 py-2.5"><p className="text-lg font-bold text-rb-error">Gagal menyimpan foto</p><p className="mt-1 text-sm text-rb-content-primary">Coba tekan Download Foto sekali lagi.</p></div>`.

### F. Pembaruan Root (`src/app.tsx`)

- Tambahkan `const [filter, setFilter] = useState<FilterMode>('normal');`.
- Tambahkan handler:
  ```ts
  const handleRestart = () => {
  	setPhotos([null, null]);
  	setSelectedFrameId(null);
  	setFilter('normal');
  	setActiveTab('start');
  };
  ```
- Saat `activeTab === 'result'`:
  - Jika `selectedFrame !== null && photos[0] !== null && photos[1] !== null`: render `<ResultScreen frame={selectedFrame} photos={[photos[0], photos[1]]} filter={filter} onSelectFilter={setFilter} onRetake={() => setActiveTab('capture')} onRestart={handleRestart} />`.
  - Jika kondisi tidak terpenuhi (fallback defensif): kembalikan ke `CaptureScreen` (bila `selectedFrame !== null`) atau `SelectFrameScreen`.
- Hapus impor `AppHeader` dan `FramePreview` yang tidak lagi digunakan langsung di `src/app.tsx`.

### G. Kebersihan Komentar Kode (`antislop-code`)

- Komentar 1 baris hanya untuk menjelaskan alasan non-obvious: mengapa pre-bake piksel BT.709 dipakai dibanding CSS filter untuk ekspor, mengapa wrapper off-screen dipisah dari `exportStageRef`, dan mengapa `skipFonts: true` dipakai pada `toJpeg`.

---

## 8. Ruang Lingkup Builder & Verifikasi di Tahap Plan

Detail langkah implementasi dan uji otomatis disusun pada tahap `writing-plans` Task 5:

- Format, lint, TypeScript build (`pnpm run fmt:check`, `pnpm run lint`, `pnpm run build`) + cek zero em dash + cek zero `TODO` placeholder tersisa di `src/`.
- Uji unit Node 24 untuk pure helpers (`applyBwContrastPixels` memverifikasi konversi BT.709 + kontras `1.08` + clamping `0..255` + alpha utuh; `buildExportFilename` memverifikasi format `emyu-berfoto-YYYYMMDD-HHmm.jpg`).
- Uji integrasi penuh end-to-end 5 layar (`start -> camera -> select-frame -> capture -> result -> Foto Ulang -> result -> Mulai Lagi -> start`) di Chromium headless (`320px`, `375px`, `768px`, `1280px` + `200%` zoom):
  - Cek pratinjau `Normal` vs `Hitam Putih` (CSS filter hanya menempel pada `<img>` slot foto, bukan overlay frame PNG).
  - Cek ekspor `.jpg` aktual pada mode `Normal` dan `Hitam Putih`: verifikasi dimensi tepat **`1200 x 1800 px`**, format JPEG valid, dan inspeksi warna piksel (pada mode `Hitam Putih`, piksel di dalam Slot 1 & 2 bersifat grayscale sementara area merah/emas bingkai frame tetap berwarna penuh!).
  - Cek retensi 2 foto saat klik `Foto Ulang` (`result -> capture`), serta reset penuh (`photos`, `selectedFrameId`, `filter`) saat klik `Mulai Lagi` (`result -> start`).
  - Inspeksi visual screenshot Desktop `1280x800` (`Normal` & `Hitam Putih`), Tablet `768x1024`, Mobile `375x667`, dan gambar `.jpg` hasil ekspor langsung lewat `read_file`.
