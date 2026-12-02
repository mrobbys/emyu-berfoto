# Cetak Biru Proyek: Web Photo Booth (Dual-Mode MVP)

Dokumen ini adalah ringkasan teknis dan panduan arsitektur lengkap untuk membangun aplikasi **Web Photo Booth** berbasis **React**. Dirancang sebagai prototipe mandiri (_Client-Side MVP_) yang mendukung dua mode sekaligus: **Classic Photo Booth** (foto diam) dan **Live Photo Booth** (video bergerak 3 detik ala iPhone).

---

## 1. Ikhtisar Arsitektur & Prinsip Desain

- **100% Client-Side:** Seluruh proses kamera, pemotretan, perekaman video, manipulasi frame, dan ekspor berjalan lokal di browser pengguna. Nol biaya server dan privasi pengguna terjamin aman.
- **Tanpa Routing (Zero-Router):** Cukup **1 halaman di `App.tsx`** dengan _conditional rendering_. Menghindari dependensi `react-router-dom` yang berlebihan (_anti-overengineering_), sekaligus menjaga koneksi webcam laptop tetap stabil tanpa risiko terputus akibat navigasi halaman.
- **Pendekatan Dual-Mode:**
  1. 📸 **Classic Photo Booth:** Mengambil 2 sampai 4 pose foto diam dan merangkainya ke dalam bingkai strip vertikal (Output: `.png`).
  2. 🎥 **Live Photo Booth:** Merekam video ekspresi bergerak selama 3 detik dan membingkainya secara dinamis (Output: `.mp4`).

---

## 2. Diagram Alur Aplikasi (Dual-Mode State Machine)

```mermaid
flowchart TD
    A["Layar Utama (SELECT_MODE)<br/>Pilihan 2 Kartu: Classic Photo Booth vs Live Photo"] -->|Pilih Mode| B{"Mode Mana?"}

    B -->|Classic Photo| C1["Sesi Photo Booth<br/>Hitung Mundur 3-2-1 -> Snapshot Frame Diam"]
    C1 --> D1["Review & Pilih Frame<br/>Canvas Static Render"]
    D1 --> E1["Unduh File .PNG"]

    B -->|Live Photo| C2["Sesi Live Photo<br/>Hitung Mundur 3-2-1 -> Rekam Video 3 Detik"]
    C2 --> D2["Review & Pilih Frame<br/>Canvas Video Looping + Frame Overlay"]
    D2 --> E2["Unduh File .MP4"]

    E1 -->|Mulai Ulang| A
    E2 -->|Mulai Ulang| A
```

---

## 3. Perbandingan Logika Teknis Kedua Mode

Meskipun tampilan antarmukanya serupa (kamera, hitung mundur, galeri frame, dan tombol unduh), fungsi mesin di balik layarnya menggunakan Web API yang berbeda:

| Aspek Teknis          | Mode Classic Photo Booth                                          | Mode Live Photo Booth                                                                                      |
| :-------------------- | :---------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------- |
| **Fungsi Tangkap**    | `captureSnapshot()`: Ambil 1 frame video diam langsung ke canvas. | `startRecording()`: Merekam stream video selama 3 detik menggunakan `MediaRecorder`.                       |
| **Format Data State** | String gambar Base64 (`data:image/png;base64,...`).               | Video Blob URL (`blob:http://...`).                                                                        |
| **Pratinjau Hasil**   | Menampilkan foto diam di balik lubang frame PNG.                  | Memutar video 3 detik secara berulang-ulang (_looping_) di balik lubang frame PNG.                         |
| **Penyatuan Frame**   | Menggambar foto + frame satu kali di `<canvas>`.                  | Memutar video di canvas secara terus-menerus (30 FPS) sambil direkam ulang via `canvas.captureStream(30)`. |
| **Format Output**     | **`.png`** atau **`.jpg`**.                                       | **`.mp4`** (universal untuk sosmed) atau **`.gif`**.                                                       |

---

## 4. Teknik Frame Sandwich (PNG Transparan)

Untuk menggabungkan hasil foto maupun video dengan berbagai pilihan bingkai:

1. **Desain Frame:** Dibuat di Figma/Canva dengan format **PNG Transparan**. Area tempat foto/video muncul dibiarkan **bolong 100% transparan**.
2. **Prinsip Tumpukan Layar (CSS & Canvas):**
   - **Lapisan Bawah (Z-Index 1):** Foto diam atau pemutar video `<video loop autoPlay>` diletakkan di koordinat lubang.
   - **Lapisan Atas (Z-Index 2):** Template frame PNG transparan menimpa tepat di atasnya.
   - Tepi foto/video yang kurang pas akan otomatis tertutup rapi oleh bingkai di lapisan atas.

### Struktur Data Konfigurasi Frame (Metadata):

```typescript
export interface FrameConfig {
	id: string;
	name: string;
	imageUrl: string;
	slots: Array<{
		x: number;
		y: number;
		width: number;
		height: number;
	}>;
}

export const FRAMES: FrameConfig[] = [
	{
		id: 'duo-retro',
		name: 'Retro Duo',
		imageUrl: '/frames/duo-retro.png',
		slots: [
			{ x: 40, y: 50, width: 320, height: 240 },
			{ x: 40, y: 320, width: 320, height: 240 },
		],
	},
];
```

---

## 5. Rancangan Fondasi Kode (`App.tsx` Single File)

Berikut kerangka komponen terpadu tanpa routing untuk memulai prototipe:

```tsx
import React, { useState, useRef, useEffect } from 'react';

type AppMode = 'MENU' | 'PHOTO_BOOTH' | 'LIVE_PHOTO';

export default function App() {
	const [mode, setMode] = useState<AppMode>('MENU');

	return (
		<main className="flex min-h-screen flex-col items-center justify-center bg-neutral-950 p-6 font-sans text-white">
			{/* 1. Layar Menu Pemilihan Awal (2 Kartu) */}
			{mode === 'MENU' && (
				<div className="flex w-full max-w-2xl flex-col items-center gap-8">
					<div className="text-center">
						<h1 className="text-4xl font-extrabold tracking-tight">Web Photo Booth Studio</h1>
						<p className="mt-2 text-neutral-400">Pilih gaya pemotretan favorit Anda di bawah ini</p>
					</div>

					<div className="grid w-full grid-cols-1 gap-6 md:grid-cols-2">
						<button
							onClick={() => setMode('PHOTO_BOOTH')}
							className="flex flex-col items-center gap-4 rounded-2xl border-2 border-neutral-700 bg-neutral-900 p-8 transition hover:scale-105 hover:border-amber-400"
						>
							<span className="text-6xl">📸</span>
							<h2 className="text-2xl font-bold">Classic Photo</h2>
							<p className="text-center text-sm text-neutral-400">
								Pose foto diam klasik beberapa jepretan, dirangkai ke bingkai strip polaroid (.png).
							</p>
						</button>

						<button
							onClick={() => setMode('LIVE_PHOTO')}
							className="flex flex-col items-center gap-4 rounded-2xl border-2 border-neutral-700 bg-neutral-900 p-8 transition hover:scale-105 hover:border-emerald-400"
						>
							<span className="text-6xl">🎥</span>
							<h2 className="text-2xl font-bold">Live Photo</h2>
							<p className="text-center text-sm text-neutral-400">
								Rekam video ekspresi bergerak 3 detik ala iPhone dengan bingkai estetik (.mp4).
							</p>
						</button>
					</div>
				</div>
			)}

			{/* 2. Sesi Mode Classic Photo Booth */}
			{mode === 'PHOTO_BOOTH' && (
				<div className="flex flex-col items-center gap-4">
					<button
						onClick={() => setMode('MENU')}
						className="self-start text-neutral-400 hover:text-white"
					>
						← Kembali ke Menu
					</button>
					<div className="rounded-xl border border-neutral-800 bg-neutral-900 p-4">
						{/* Logika kamera dan snapshot foto diam */}
						<p className="font-semibold text-amber-400">Mode Classic Photo Booth Aktif</p>
					</div>
				</div>
			)}

			{/* 3. Sesi Mode Live Photo Booth */}
			{mode === 'LIVE_PHOTO' && (
				<div className="flex flex-col items-center gap-4">
					<button
						onClick={() => setMode('MENU')}
						className="self-start text-neutral-400 hover:text-white"
					>
						← Kembali ke Menu
					</button>
					<div className="rounded-xl border border-neutral-800 bg-neutral-900 p-4">
						{/* Logika kamera dan perekam video 3 detik MediaRecorder */}
						<p className="font-semibold text-emerald-400">Mode Live Photo Booth Aktif</p>
					</div>
				</div>
			)}
		</main>
	);
}
```

---

## 6. Tips Teknis Pengembangan (_Best Practices_)

1. **Mirroring Kamera:** Wajib tambahkan `transform: scaleX(-1)` pada preview video agar gerakan terasa seperti bercermin nyata.
2. **Keamanan Webcam:** Browser hanya mengizinkan akses webcam di `http://localhost` atau domain berprotokol `https://`.
3. **Kualitas Resolusi:** Minta resolusi tinggi di `getUserMedia({ video: { width: 1280, height: 720 } })` agar hasil foto maupun video tidak buram.
4. **Relaxed TypeScript:** Gunakan ekstensi `.tsx` untuk kemudahan _autocomplete_ fungsi Canvas, tetapi jangan ragu menggunakan tipe `any` untuk objek `useRef` agar koding tetap secepat kilat.
