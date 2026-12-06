import type { CameraErrorReason } from '../types/photobooth';

export interface CameraErrorCopy {
	title: string;
	description: string;
}

export const getCameraErrorCopy = (reason: CameraErrorReason | null): CameraErrorCopy => {
	switch (reason) {
		case 'not-found':
			return {
				title: 'Kamera tidak ditemukan',
				description: 'Hubungkan kamera ke perangkat Anda, lalu muat ulang (reload) halaman ini.',
			};
		case 'denied':
			return {
				title: 'Izin kamera ditolak',
				description:
					'Aktifkan izin kamera melalui ikon kamera atau gembok di address bar browser, lalu muat ulang (reload) halaman ini.',
			};
		case 'in-use':
			return {
				title: 'Kamera sedang dipakai aplikasi lain',
				description:
					'Tutup aplikasi lain yang sedang menggunakan kamera, lalu muat ulang (reload) halaman ini.',
			};
		case 'unsupported':
			return {
				title: 'Browser tidak mendukung akses kamera',
				description:
					'Buka aplikasi ini melalui HTTPS atau localhost pada browser modern (Firefox, Chrome, Edge, atau Safari).',
			};
		default:
			return {
				title: 'Gagal mengakses kamera',
				description:
					'Periksa izin kamera di pengaturan browser Anda, lalu muat ulang (reload) halaman ini.',
			};
	}
};
