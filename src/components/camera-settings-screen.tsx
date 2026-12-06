import { ArrowLeft, CameraOff } from 'lucide-react';
import Webcam from 'react-webcam';
import type { CameraErrorReason, CameraPermissionStatus } from '../types/photobooth';
import { getCameraErrorCopy } from '../utils/camera-error';
import { Button } from './button';
import { ScreenLayout } from './screen-layout';
import { ToggleChip } from './toggle-chip';

export interface CameraSettingsScreenProps {
	permissionStatus: CameraPermissionStatus;
	errorReason: CameraErrorReason | null;
	devices: MediaDeviceInfo[];
	selectedDeviceId: string;
	isMirrored: boolean;
	onSelectDevice: (deviceId: string) => void;
	onToggleMirror: (mirrored: boolean) => void;
	onCameraRuntimeError: (error: string | DOMException) => void;
	onBack: () => void;
}

export const CameraSettingsScreen = ({
	permissionStatus,
	errorReason,
	devices,
	selectedDeviceId,
	isMirrored,
	onSelectDevice,
	onToggleMirror,
	onCameraRuntimeError,
	onBack,
}: CameraSettingsScreenProps) => {
	const isPending = permissionStatus === 'pending';
	const isReady = permissionStatus === 'granted' && devices.length > 0;
	const resolvedErrorReason: CameraErrorReason | null =
		permissionStatus === 'granted' && devices.length === 0 ? 'not-found' : errorReason;
	const errorCopy = getCameraErrorCopy(resolvedErrorReason);

	return (
		<ScreenLayout
			title="Pilih Kamera"
			headerLeft={
				<Button
					variant="secondary"
					size="md"
					onClick={onBack}
					className="shrink-0"
				>
					<ArrowLeft
						aria-hidden="true"
						className="h-4 w-4 shrink-0 md:h-[18px] md:w-[18px]"
					/>
					<span>Kembali</span>
				</Button>
			}
			mainClassName="mx-auto w-full max-w-5xl items-start py-6 md:items-center md:py-10 lg:px-8"
		>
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
								mirrored={isMirrored}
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

					<div className="mt-6">
						<p
							id="camera-mirror-label"
							className="rb-label mb-2"
						>
							Mirror
						</p>
						<div
							role="group"
							aria-labelledby="camera-mirror-label"
							className="grid grid-cols-2 gap-2"
						>
							<ToggleChip
								active={isMirrored}
								disabled={!isReady}
								onClick={() => onToggleMirror(true)}
							>
								ON
							</ToggleChip>
							<ToggleChip
								active={!isMirrored}
								disabled={!isReady}
								onClick={() => onToggleMirror(false)}
							>
								OFF
							</ToggleChip>
						</div>
						<p className="rb-helper mt-2">
							Membalik pratinjau kamera dan hasil foto secara horizontal.
						</p>
					</div>
				</section>
			</div>
		</ScreenLayout>
	);
};
