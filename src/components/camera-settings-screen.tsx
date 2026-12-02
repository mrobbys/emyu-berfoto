import { ArrowLeft, CameraOff } from 'lucide-react';
import Webcam from 'react-webcam';
import type { CameraErrorReason, CameraPermissionStatus } from '../types/photobooth';

export interface CameraSettingsScreenProps {
	permissionStatus: CameraPermissionStatus;
	errorReason: CameraErrorReason | null;
	devices: MediaDeviceInfo[];
	selectedDeviceId: string;
	onSelectDevice: (deviceId: string) => void;
	onCameraRuntimeError: (error: string | DOMException) => void;
	onBack: () => void;
}

const getCameraErrorCopy = (
	reason: CameraErrorReason | null,
): { title: string; description: string } => {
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

export const CameraSettingsScreen = ({
	permissionStatus,
	errorReason,
	devices,
	selectedDeviceId,
	onSelectDevice,
	onCameraRuntimeError,
	onBack,
}: CameraSettingsScreenProps) => {
	const isPending = permissionStatus === 'pending';
	const isReady = permissionStatus === 'granted' && devices.length > 0;
	const resolvedErrorReason: CameraErrorReason | null =
		permissionStatus === 'granted' && devices.length === 0 ? 'not-found' : errorReason;
	const errorCopy = getCameraErrorCopy(resolvedErrorReason);

	return (
		<div className="flex min-h-dvh flex-col bg-rb-surface-base text-rb-content-primary">
			<header className="flex items-center justify-between gap-3 border-b-[3px] border-rb-black px-4 py-3 md:px-8 md:py-4">
				<button
					type="button"
					onClick={onBack}
					className="rb-btn rb-btn-secondary rb-btn-md shrink-0"
				>
					<ArrowLeft
						size={18}
						aria-hidden="true"
					/>
					<span>Kembali</span>
				</button>

				<h1 className="text-right font-display text-lg leading-none sm:text-2xl md:text-3xl">
					Pilih Kamera
				</h1>
			</header>

			<main className="mx-auto flex w-full max-w-5xl flex-1 items-start px-4 py-6 sm:px-6 md:items-center md:py-10 lg:px-8">
				<div className="grid w-full grid-cols-1 gap-6 md:grid-cols-12 md:gap-8 lg:gap-10">
					<section className="min-w-0 md:col-span-7">
						<h2 className="rb-label mb-2">Preview Kamera</h2>

						{isPending ? (
							<div
								role="status"
								aria-live="polite"
								className="flex min-h-[260px] w-full items-center justify-center border-[5px] border-rb-black bg-rb-surface-sunken p-6 text-center md:aspect-[4/3]"
							>
								<p className="font-mono text-sm font-bold text-rb-content-primary">
									Meminta izin akses kamera...
								</p>
							</div>
						) : isReady ? (
							<div className="aspect-[4/3] w-full overflow-hidden border-[5px] border-rb-black bg-rb-black">
								<Webcam
									key={selectedDeviceId || 'default'}
									audio={false}
									mirrored={true}
									videoConstraints={
										selectedDeviceId
											? {
													deviceId: { exact: selectedDeviceId },
													aspectRatio: 4 / 3,
												}
											: { aspectRatio: 4 / 3 }
									}
									onUserMediaError={onCameraRuntimeError}
									className="h-full w-full object-cover"
								/>
							</div>
						) : (
							<div
								role="alert"
								className="flex min-h-[260px] w-full flex-col items-center justify-center gap-4 border-[5px] border-rb-error bg-rb-white p-6 text-center md:aspect-[4/3]"
							>
								<CameraOff
									size={36}
									aria-hidden="true"
									className="shrink-0 text-rb-error"
								/>
								<p className="text-lg font-bold text-rb-error">{errorCopy.title}</p>
								<p className="max-w-md text-sm text-rb-content-primary">{errorCopy.description}</p>
							</div>
						)}
					</section>

					<section className="min-w-0 md:col-span-5">
						<label
							htmlFor="camera-device-select"
							className="rb-label mb-2"
						>
							Daftar Kamera
						</label>

						<select
							id="camera-device-select"
							className="rb-input min-h-[44px] w-full max-w-full"
							value={isReady ? selectedDeviceId : ''}
							onChange={(event) => onSelectDevice(event.target.value)}
							disabled={!isReady}
						>
							{isPending ? (
								<option value="">Memuat daftar kamera...</option>
							) : !isReady ? (
								<option value="">Kamera tidak tersedia</option>
							) : (
								devices.map((device, index) => (
									<option
										key={device.deviceId || index}
										value={device.deviceId}
									>
										{device.label || `Kamera ${index + 1}`}
									</option>
								))
							)}
						</select>

						<p className="rb-helper mt-2">
							{isPending
								? 'Menunggu izin kamera dari browser...'
								: isReady
									? 'Pilihan kamera langsung diterapkan otomatis.'
									: 'Izinkan akses kamera terlebih dahulu untuk memilih perangkat.'}
						</p>
					</section>
				</div>
			</main>
		</div>
	);
};
