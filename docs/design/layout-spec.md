# Blueprint & Spesifikasi Layout: **EMYU BERFOTO**

Dokumen ini adalah acuan resmi (_Single Source of Truth_) tata letak antarmuka dan alur interaksi aplikasi web MVP Photo Booth **EMYU BERFOTO** untuk mode Desktop dan Mobile, merujuk langsung pada coretan final **tldraw** dan sistem desain **RawBlock** ([`.design/DESIGN.md`](../../.design/DESIGN.md)).

---

## 1. Ikhtisar Arsitektur Navigasi & State Terpusat [FIX]

> **STATUS: 100% FIX & FINAL**
> Aplikasi berjalan **100% client-side** tanpa `react-router`. Seluruh perpindahan 5 tampilan layar dikendalikan oleh **1 state tab tunggal (`activeTab`)** di `src/app.tsx`, dengan struktur komponen modular di bawah `src/`.

### A. Diagram State Tab (`activeTab`)

```text
  activeTab: 'start' | 'camera' | 'select-frame' | 'capture' | 'result'

  +----------+   Klik [Setting Kamera] / Ikon Kamera   +----------+
  |          | --------------------------------------> |          |
  |  start   | <-------------------------------------- |  camera  |
  |          |               Klik [<- Kembali]         |          |
  +----------+                                         +----------+
       |                                                    ^
       | Klik [Mulai Berfoto]                               | (Jika izin ditolak /
       | (Izin aktif?) -------------------------------------+  belum aktif)
       v
  +--------------+   Klik [Lanjut Ke Sesi Foto]   +-----------+   Klik [Lihat Hasil Foto]   +----------+
  | select-frame | -----------------------------> |  capture  | --------------------------> |  result  |
  +--------------+ <----------------------------- +-----------+ <-------------------------- +----------+
       |                  Klik [<- Ganti Frame]        ^                Klik [Foto Ulang]       |
       |                                               |             (2 foto dipertahankan)      |
       +--- Klik [<- Kembali] --> (start)              +---------------- Klik [Mulai Lagi] ------+
                                                                        (Reset state -> start)
```

### B. State Utama yang Disimpan di Root (`src/app.tsx`)

| State              | Tipe / Nilai Default                                                                  | Keterangan & Komponen Penerima                                                 |
| :----------------- | :------------------------------------------------------------------------------------ | :----------------------------------------------------------------------------- |
| `activeTab`        | `'start' \| 'camera' \| 'select-frame' \| 'capture' \| 'result'` (default: `'start'`) | Mengatur layar aktif yang sedang dirender                                      |
| `permissionStatus` | `'pending' \| 'granted' \| 'denied'`                                                  | Menentukan warna ikon kamera di `start` & validasi tombol `Mulai Berfoto`      |
| `devices`          | `MediaDeviceInfo[]` (filter `kind === 'videoinput'`)                                  | Mengisi dropdown di layar `camera`                                             |
| `selectedDeviceId` | `string` (default kamera pertama saat izin diterima)                                  | Diteruskan ke `<Webcam>` di layar `camera` dan `capture`                       |
| `selectedFrameId`  | `string \| null` (default: `null`)                                                    | Mengatur pilihan radio di `select-frame` & frame aktif di `capture`/`result`   |
| `photos`           | `[string \| null, string \| null]` (default: `[null, null]`)                          | Menyimpan data URL crop `4:3` Slot 1 & Slot 2; dipertahankan saat `Foto Ulang` |
| `delaySeconds`     | `3 \| 5 \| 10` (default: `3`)                                                         | Preset timer hitung mundur di `capture`                                        |
| `isMirrored`       | `boolean` (default: `true`)                                                           | Sinkron penuh antara preview kamera & hasil foto di `capture`                  |
| `filter`           | `'normal' \| 'bw'` (default: `'normal'`)                                              | Filter warna **Normal** vs **Hitam Putih** di layar `result`                   |

---

## 2. Halaman 1 — Layar Awal (`activeTab === 'start'`) [FIX]

> **STATUS: 100% FIX & FINAL**
> Kanvas RawBlock hitam–putih bersih (`#FFFFFF` / `#000000`, `0px` radius, tanpa shadow). Izin kamera diminta **otomatis saat halaman pertama kali dibuka**, lalu track kamera dimatikan sementara hingga user masuk ke `camera` atau `capture`.

### A. Blueprint Layout Desktop (≥ 768px)

```text
+-----------------------------------------------------------------------+
|  EMYU BERFOTO                                          [ Kam: M / H ] |
+-----------------------------------------------------------------------+
|                                                                       |
|                                                                       |
|                         +-------------------+                         |
|                         |                   |                         |
|                         |    [LOGO EMYU]    |                         |
|                         |  (logo-emyu.png)  |                         |
|                         |                   |                         |
|                         +-------------------+                         |
|                                                                       |
|                    +-----------------------------+                    |
|                    |        Mulai Berfoto        |                    |
|                    +-----------------------------+                    |
|                    +-----------------------------+                    |
|                    |       Setting Kamera        |                    |
|                    +-----------------------------+                    |
|                                                                       |
|                                                                       |
+-----------------------------------------------------------------------+
```

### B. Blueprint Layout Mobile (< 768px)

```text
+---------------------------------------+
| EMYU BERFOTO               [Kam: M/H] |
+---------------------------------------+
|                                       |
|          +-----------------+          |
|          |   [LOGO EMYU]   |          |
|          | (logo-emyu.png) |          |
|          +-----------------+          |
|                                       |
|   +-------------------------------+   |
|   |         Mulai Berfoto         |   |
|   +-------------------------------+   |
|   +-------------------------------+   |
|   |        Setting Kamera         |   |
|   +-------------------------------+   |
|                                       |
+---------------------------------------+
```

### C. Karakteristik & Aturan UI/UX:

1. **Header Atas:**
   - Kiri: Judul **`EMYU BERFOTO`** (`Archivo Black`).
   - Kanan: Tombol kotak ikon kamera (`44×44 px`, border `2px` tajam, tanpa teks panjang):
     - **Mati / Belum Aktif / Ditolak:** Ikon `CameraOff` warna **Merah (`#FF0000`)**, border `#FF0000`.
     - **Aktif / Siap:** Ikon `Camera` warna **Hijau (`#008000`)**, border `#008000`.
     - **Interaksi:** Menampilkan `.rb-tooltip` saat hover/fokus (`Kamera belum aktif` / `Kamera siap`) dan **klik membuka halaman `Setting Kamera`** (`activeTab = 'camera'`).
2. **Auto-Prompt Izin Kamera Saat Load:**
   - Saat root `App` mount (dilindungi _ref guard_ terhadap `<StrictMode>`), panggil `navigator.mediaDevices.getUserMedia({ video: true, audio: false })`.
   - Begitu diizinkan, segera ambil & simpan daftar perangkat `videoinput` ke state **sebelum** menghentikan sementara seluruh track (`track.stop()`), agar kompatibel dengan Firefox (label tetap tersimpan dan LED webcam mati di Layar Awal).
3. **Area Tengah & Aksi Utama:**
   - Menampilkan crest `logo-emyu.png` (disalin ke `src/assets/`).
   - **`Mulai Berfoto`** (`.rb-btn-primary`): Jika `permissionStatus === 'granted'`, langsung pindah ke `'select-frame'`. Jika ditolak/belum tersedia, langsung arahkan ke `'camera'` (Setting Kamera) agar user melihat pesan & dapat memberi izin ulang.
   - **`Setting Kamera`** (`.rb-btn-secondary`): Pindah ke `'camera'`.

---

## 3. Halaman 2 — Pilih / Setting Kamera (`activeTab === 'camera'`) [FIX]

> **STATUS: 100% FIX & FINAL**
> Halaman penuh tanpa modal, dengan pola **Instant Apply** (memilih kamera di dropdown langsung menyimpan pilihan dan memperbarui preview secara seketika).

### A. Blueprint Layout Desktop (≥ 768px)

```text
+-----------------------------------------------------------------------+
|  <- Kembali                                             Pilih Kamera  |
+-----------------------------------------------------------------------+
|                                                                       |
|        Preview Kamera                     Daftar Kamera               |
|  +---------------------------+     +-------------------------------+  |
|  |                           |     | [ Pilih perangkat kamera  v ] |  |
|  |                           |     +-------------------------------+  |
|  |     LIVE PREVIEW (4:3)    |       (Opsi dari enumerateDevices     |
|  |     (Atau fallback jika   |        filter kind === 'videoinput')  |
|  |      izin ditolak /       |                                        |
|  |      kamera tidak ada)    |                                        |
|  +---------------------------+                                        |
|                                                                       |
+-----------------------------------------------------------------------+
```

### B. Blueprint Layout Mobile (< 768px)

```text
+---------------------------------------+
| <- Kembali               Pilih Kamera |
+---------------------------------------+
|                                       |
| Preview Kamera                        |
| +-----------------------------------+ |
| |                                   | |
| |        LIVE PREVIEW (4:3)         | |
| |                                   | |
| +-----------------------------------+ |
|                                       |
| Daftar Kamera                         |
| +-----------------------------------+ |
| | [ Pilih perangkat kamera      v ] | |
| +-----------------------------------+ |
|                                       |
+---------------------------------------+
```

### C. Karakteristik & Aturan UI/UX:

1. **Navigasi Atas:** Tombol **`← Kembali`** di kiri atas mengembalikan `activeTab` ke `'start'`.
2. **Preview Kamera (`aspect-[4/3]`):** Merender `<Webcam>` memakai `selectedDeviceId` dengan `object-cover` dan border tebal RawBlock (`3px`/`5px`).
   - **State Izin Ditolak / Error:** Kotak preview menampilkan pesan error warna `#FF0000` berisi instruksi singkat mengizinkan kamera di pengaturan browser + tombol **`Izinkan / Coba Lagi`**.
3. **Daftar Kamera:** Menggunakan elemen `<select>` bergaya `.rb-input` yang diisi semua perangkat dengan `device.kind === 'videoinput'`.
4. **Auto-Update Perangkat:** Memasang listener `devicechange` pada `navigator.mediaDevices` agar kamera USB/virtual yang baru dicolok muncul otomatis tanpa tombol Refresh manual.

---

## 4. Halaman 3 — Pilih Frame (`activeTab === 'select-frame'`) [FIX]

> **STATUS: 100% FIX & FINAL**
> Menampilkan **2 kartu gambar frame** untuk MVP menggunakan `<input type="radio" className="sr-only">` di dalam `<label>` tanpa `<form>`.

### A. Blueprint Layout Desktop (≥ 768px)

```text
+-----------------------------------------------------------------------+
|  <- Kembali                                              Pilih Frame  |
+-----------------------------------------------------------------------+
|                                                                       |
|               +-----------------------+   +-----------------------+   |
|               | [TERPILIH]            |   |                       |   |
|               |                       |   |                       |   |
|               |      FRAME 1 (2:3)    |   |      FRAME 2 (2:3)    |   |
|               |  (/frames/frame-1.png)|   |  (/frames/frame-2.png)|   |
|               |                       |   |                       |   |
|               |  [Slot 1 & Slot 2     |   |  [Slot 1 & Slot 2     |   |
|               |   placeholder 4:3]    |   |   placeholder 4:3]    |   |
|               +-----------------------+   +-----------------------+   |
|                                                                       |
|                      +---------------------------------+              |
|                      |       Lanjut Ke Sesi Foto       |              |
|                      +---------------------------------+              |
|                                                                       |
+-----------------------------------------------------------------------+
```

### B. Blueprint Layout Mobile (< 768px)

```text
+---------------------------------------+
| <- Kembali                Pilih Frame |
+---------------------------------------+
|                                       |
|        +---------------------+        |
|        | [TERPILIH]          |        |
|        |                     |        |
|        |    FRAME 1 (2:3)    |        |
|        |                     |        |
|        +---------------------+        |
|                                       |
|        +---------------------+        |
|        |                     |        |
|        |    FRAME 2 (2:3)    |        |
|        |                     |        |
|        +---------------------+        |
|  (Scrollable jika melebihi viewport)  |
+=======================================+ <- sticky bottom-0 (bg-white,
|  +---------------------------------+  |    border-t-[3px] border-black)
|  |      Lanjut Ke Sesi Foto        |  |
|  +---------------------------------+  |
+---------------------------------------+
```

### C. Karakteristik & Aturan UI/UX:

1. **Struktur Semantik Radio Tanpa `<form>`:**
   - Pembungkus `<div role="radiogroup" aria-label="Pilih frame foto">` merender dinamis array `FRAMES`.
   - Setiap kartu dibungkus `<label>` berisi `<input type="radio" name="frame" value={frame.id} className="sr-only" ... />` dan preview komponen `FramePreview` rasio `2:3`.
   - **Tanpa teks nama frame** di bawah gambar (cukup gambar frame-nya saja sesuai permintaan). Di belakang lubang transparan PNG ditampilkan kotak gelap/abu-abu halus bertuliskan `POSE 1` & `POSE 2` agar slot foto langsung terbaca jelas.
2. **Penanda Kartu Aktif:** Kartu default belum terpilih (`selectedFrameId = null`). Saat salah satu diklik, border kartu menebal menjadi **`5px solid #000000`** disertai badge kotak hitam **`TERPILIH`** di sudut atas kartu.
3. **Tombol Aksi Bawah (`Lanjut Ke Sesi Foto`):**
   - Berada dalam status **`disabled`** (gaya `.rb-btn:disabled` RawBlock) sampai `selectedFrameId !== null`.
   - **Perilaku Mobile (`< 768px`):** Grid memakai 1 kolom (`grid-cols-1`) sehingga frame tampil besar dan mudah dicek detailnya; bar pembungkus tombol ditempatkan sebagai **`sticky bottom-0`** (latar `#FFFFFF` + garis atas `border-t-[3px] border-black`, bukan `fixed`) agar tetap terlihat tanpa menutupi bagian bawah Frame 2 saat di-scroll habis. Pada Desktop (`md:` ke atas), tombol kembali statis biasa di bawah kedua kartu.

---

## 5. Halaman 4 — Sesi Foto (`activeTab === 'capture'`) [FIX]

> **STATUS: 100% FIX & FINAL**
> Workspace **3-Grid Asimetris (`3 : 6 : 3`)** di Desktop yang otomatis melakukan _reflow_ prioritas di Mobile. Dilengkapi hitung mundur otomatis 2 pose beruntun, efek suara `beep.wav` & `shutter.wav` (tanpa tombol Mute/Unmute), flash di dalam kotak kamera, dan `Retake` per slot.

### A. Blueprint Layout Desktop (`lg:grid-cols-12`, rasio `3 : 6 : 3`)

```text
+-----------------------------------------------------------------------------------+
|  <- Ganti Frame                                                        Sesi Foto  |
+-------------------+---------------------------------------+-----------------------+
|                   |                                       |                       |
| Pengaturan        |  +---------------------------------+  | Preview Frame         |
|                   |  |                       [POSE 1/2]|  |                       |
| Countdown         |  |                                 |  | +-------------------+ |
| [ 3 ] [ 5 ] [ 10 ]|  |                                 |  | |   SLOT 1 (4:3)    | |
|                   |  |        TAMPILAN KAMERA          |  | |   (Foto 1 / Kosong| |
| Mirror            |  |             (4:3)               |  | +-------------------+ |
| [   ON / OFF   ]  |  |        [ 3 .. 2 .. 1 ]          |  | +-------------------+ |
|                   |  |     (Flash overlay di kotak ini) |  | |   SLOT 2 (4:3)    | |
|                   |  +---------------------------------+  | |   (Foto 2 / Kosong| |
|                   |                                       | +-------------------+ |
|                   |  +---------------------------------+  |                       |
|                   |  |         Ambil Foto 0/2          |  | +--------+ +--------+ |
|                   |  |   (-> Foto Ulang Semua saat 2/2)|  | |Retake 1| |Retake 2| |
|                   |  +---------------------------------+  | +--------+ +--------+ |
|                   |  +---------------------------------+  |                       |
|                   |  |        Lihat Hasil Foto         |  |                       |
|                   |  +---------------------------------+  |                       |
+-------------------+---------------------------------------+-----------------------+
```

### B. Blueprint Layout Mobile (< 1024px — _Reflow_ Urutan Prioritas)

```text
+---------------------------------------+
| <- Ganti Frame              Sesi Foto |
+---------------------------------------+
| [URUTAN 1: TAMPILAN KAMERA & AKSI]    |
| +-----------------------------------+ |
| |   TAMPILAN KAMERA (4:3) + FLASH   | |
| +-----------------------------------+ |
| +-----------------------------------+ |
| |  Ambil Foto 0/2 / Foto Ulang Semua| |
| +-----------------------------------+ |
| +-----------------------------------+ |
| |         Lihat Hasil Foto          | |
| +-----------------------------------+ |
|                                       |
| [URUTAN 2: PENGATURAN RINGKAS]        |
| +-----------------------------------+ |
| | Countdown: [3] [5] [10] | Mirror  | |
| +-----------------------------------+ |
|                                       |
| [URUTAN 3: PREVIEW FRAME & RETAKE]    |
|         +-------------------+         |
|         |   PREVIEW FRAME   |         |
|         |   (Slot 1 & 2)    |         |
|         +-------------------+         |
|         [ Retake 1 ] [ Retake 2 ]     |
+---------------------------------------+
```

### C. Karakteristik & Aturan UI/UX:

1. **Header Atas:** `← Ganti Frame` (kembali ke `'select-frame'`) di kiri dan **`Sesi Foto`** di kanan.
2. **Kolom Kiri — `Pengaturan`:**
   - **Countdown (`3 / 5 / 10` detik):** 3 kotak tombol `.rb-chip` / pilihan; default **`3`**. Pilihan aktif terinversi hitam penuh.
   - **Mirror (`ON / OFF`):** Default **`ON`**. Sinkron penuh antara `<video>` viewfinder (`scaleX(-1)`) dan hasil tangkapan canvas.
   - **Tanpa tombol Audio ON/OFF:** Efek suara [beep.wav](../../public/sounds/beep.wav) (tiap detik countdown) dan [shutter.wav](../../public/sounds/shutter.wav) (saat jepret) selalu aktif lewat `use-sound`.
3. **Kolom Tengah — `Tampilan Kamera` & Aksi Utama:**
   - Kotak kamera dikunci **`aspect-[4/3]`** dengan `object-cover` (`border 5px solid #000000`).
   - **Overlay Countdown & Flash:** Angka hitung mundur raksasa (`3, 2, 1`) muncul di tengah kotak kamera dengan kontras tinggi; tepat pada momen jepret (`0`), **`FlashOverlay`** putih pekat (`250ms`) berkedip **hanya di dalam kotak `Tampilan Kamera`** (`absolute inset-0`).
   - **Tombol Atas — Dinamis Berdasarkan Progres Slot:**
     - `0/2` atau `1/2`: **`Ambil Foto 1/2`** / **`Ambil Foto 2/2`** — klik 1× menjalankan sekuens otomatis: hitung mundur → jepret Slot 1 → jeda `~1.5 detik` → hitung mundur → jepret Slot 2 (lalu **tetap bertahan** di halaman Sesi Foto agar user dapat memeriksa hasil di grid kanan).
     - Saat hitung mundur berjalan: dapat berubah menjadi tombol **`Batalkan`** agar user tidak terjebak jika belum siap, sementara kontrol Pengaturan, `← Ganti Frame`, dan `Retake` dikunci sementara.
     - Sudah lengkap `2/2` (**Opsi A**): Tombol berubah aktif menjadi **`Foto Ulang Semua`** (untuk mengulang kedua pose sekaligus).
   - **Tombol Bawah — `Lihat Hasil Foto`:**
     - **`disabled`** selama belum `2/2`.
     - **Aktif penuh** (`.rb-btn-primary`) begitu kedua slot terisi (`2/2`) untuk masuk ke `'result'`.
4. **Kolom Kanan — `Preview Frame` & Retake per Slot:**
   - Menampilkan `FramePreview` rasio `2:3` sesuai frame yang dipilih. Begitu Pose 1 terjepret, foto langsung masuk ke Slot 1 (crop `4:3` presisi).
   - Tepat di bawah frame terdapat 2 tombol sejajar: **`Retake 1`** dan **`Retake 2`** (masing-masing _disabled_ bila slotnya masih kosong; bila diklik, hanya mengulang hitung mundur & menimpa slot tersebut).

---

## 6. Halaman 5 — Hasil Foto (`activeTab === 'result'`) [FIX]

> **STATUS: 100% FIX & FINAL**
> Memamerkan hasil akhir rasio `2:3`, menyediakan **2 filter warna (`Normal` & `Hitam Putih`)**, unduhan **`.jpg`** resolusi penuh (`1200 × 1800 px`), serta menjaga 2 foto tetap utuh bila user menekan **`Foto Ulang`**.

### A. Blueprint Layout Desktop (≥ 768px — Proporsi `7 : 5`)

```text
+-----------------------------------------------------------------------+
|                                                           Hasil Foto  |
+-----------------------------------------+-----------------------------+
|                                         |                             |
|              Hasil Foto                 |        Filter Warna         |
|       +-------------------------+       |  +-----------+ +---------+  |
|       |                         |       |  |  Normal   | | Hitam   |  |
|       |                         |       |  |  [Aktif]  | | Putih   |  |
|       |   KOMPOSIT FRAME +      |       |  +-----------+ +---------+  |
|       |      2 FOTO (2:3)       |       |                             |
|       |                         |       |  +-----------------------+  |
|       |   [Slot 1 & 2 sesuai    |       |  |     Download Foto     |  |
|       |    filter terpilih]     |       |  +-----------------------+  |
|       |                         |       |                             |
|       +-------------------------+       |  +-----------------------+  |
|                                         |  |      Foto Ulang       |  |
|                                         |  +-----------------------+  |
|                                         |                             |
|                                         |  +-----------------------+  |
|                                         |  |      Mulai Lagi       |  |
|                                         |  +-----------------------+  |
+-----------------------------------------+-----------------------------+
```

### B. Blueprint Layout Mobile (< 768px)

```text
+---------------------------------------+
|                            Hasil Foto |
+---------------------------------------+
|              Hasil Foto               |
|       +-----------------------+       |
|       |   KOMPOSIT FRAME +    |       |
|       |     2 FOTO (2:3)      |       |
|       +-----------------------+       |
|                                       |
| Filter Warna                          |
| +-----------------+ +---------------+ |
| |     Normal      | |  Hitam Putih  | |
| +-----------------+ +---------------+ |
|                                       |
| +-----------------------------------+ |
| |           Download Foto           | |
| +-----------------------------------+ |
| +-----------------------------------+ |
| |            Foto Ulang             | |
| +-----------------------------------+ |
| +-----------------------------------+ |
| |            Mulai Lagi             | |
| +-----------------------------------+ |
+---------------------------------------+
```

### C. Karakteristik & Aturan UI/UX:

1. **Kolom Kiri — `Hasil Foto`:** Preview `FramePreview` rasio `2:3` berukuran lega (`max-h-[76dvh]` agar pas dalam satu layar desktop tanpa scroll terpotong).
2. **Kolom Kanan — `Filter Warna` (2 Pilihan):**
   - **`Normal`** (default aktif) dan **`Hitam Putih`** (mengubah kedua foto di dalam slot frame menjadi _grayscale_, sementara warna merah/emas bingkai frame PNG tetap asli).
3. **3 Tombol Aksi Vertikal:**
   - **`Download Foto`** (`.rb-btn-primary`): Memicu ekspor `toJpeg()` dari `html-to-image` pada _off-screen native export stage_ berukuran **`1200 × 1800 px`** (`quality: 0.95`, `backgroundColor` terisi, `pixelRatio: 1`) dengan _pre-baked grayscale_ pada foto bila filter `Hitam Putih` aktif, lalu mengunduh langsung dengan nama `emyu-berfoto-YYYYMMDD-HHmm.jpg`.
   - **`Foto Ulang`** (`.rb-btn-secondary`): Kembali ke `'capture'` dengan **2 foto sebelumnya tetap dipertahankan**, sehingga user bebas memakai `Retake 1`, `Retake 2`, atau `Foto Ulang Semua`.
   - **`Mulai Lagi`** (`.rb-btn-secondary`): Mengosongkan `photos`, me-reset `selectedFrameId` & `filter`, lalu kembali ke `'start'`.

---

## 7. Referensi Teknis Frame & Aturan Responsif [FIX]

### A. Koordinat Master Frame PNG (`public/frames/`)

Kedua file frame memiliki ukuran kanvas dan koordinat slot transparan identik:

| Properti              | Nilai                                                                                                 |
| :-------------------- | :---------------------------------------------------------------------------------------------------- |
| File Aset             | `/frames/frame-1.png` (_Old Trafford Brutal Ticket_) · `/frames/frame-2.png` (_Champions Red & Gold_) |
| Resolusi Native       | `1200 × 1800 px` (rasio `2:3`, RGBA PNG-24)                                                           |
| Slot 1 (Atas, `4:3`)  | `{ x: 140, y: 130, width: 920, height: 690 }`                                                         |
| Slot 2 (Bawah, `4:3`) | `{ x: 140, y: 860, width: 920, height: 690 }`                                                         |

Penempatan pada komponen reusable `FramePreview` wajib menggunakan konversi persentase relatif terhadap `1200 × 1800` (`left: (x / nativeWidth) * 100%`, dst.) di lapisan bawah (`z-index: 1`) dan overlay `<img src={frame.imageUrl} />` di lapisan atas (`z-index: 2`, `pointer-events-none`).

### B. Guardrail Responsif Mobile (Wajib Diterapkan)

1. **Touch Target Minimal:** Seluruh tombol interaktif, kotak ikon kamera, tombol delay (`3 / 5 / 10`), dan kontrol filter memiliki tinggi/luas sentuh minimal **`44 × 44 px`** dengan jarak antar tombol minimal `8 px`.
2. **Zero Horizontal Overflow:** Kontainer root menggunakan `overflow-x-hidden` dan grid memakai `min-w-0` agar tidak ada elemen yang melebar keluar layar HP (`360px+`).
3. **Intrinsic Aspect Ratio:** Seluruh kamera (`aspect-[4/3]`) dan frame (`aspect-[2/3]`) selalu menjaga rasio tetap tanpa _layout shift_ saat gambar/video dimuat.
