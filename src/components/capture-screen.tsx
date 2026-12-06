import { ArrowLeft, Camera, CameraOff, RotateCcw, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import Webcam from 'react-webcam';
import { useCaptureSequence } from '../hooks/use-capture-sequence';
import type {
	CameraErrorReason,
	CameraPermissionStatus,
	DelaySeconds,
	FrameConfig,
	PhotoPair,
	PhotoSlotIndex,
} from '../types/photobooth';
import { getCameraErrorCopy } from '../utils/camera-error';
import { captureVideoFrame } from '../utils/image';
import { AppHeader } from './app-header';
import { FlashOverlay } from './flash-overlay';
import { FramePreview } from './frame-preview';

const DELAY_OPTIONS: readonly DelaySeconds[] = [3, 5, 10];

export interface CaptureScreenProps {
	frame: FrameConfig;
	permissionStatus: CameraPermissionStatus;
	errorReason: CameraErrorReason | null;
	hasCameraDevice: boolean;
	selectedDeviceId: string;
	photos: PhotoPair;
	delaySeconds: DelaySeconds;
	isMirrored: boolean;
	onSelectDelay: (seconds: DelaySeconds) => void;
	onToggleMirror: (mirrored: boolean) => void;
	onCapturePhoto: (slotIndex: PhotoSlotIndex, dataUrl: string) => void;
	onCameraRuntimeError: (error: string | DOMException) => void;
	onChangeFrame: () => void;
	onViewResult: () => void;
}

export const CaptureScreen = ({
	frame,
	permissionStatus,
	errorReason,
	hasCameraDevice,
	selectedDeviceId,
	photos,
	delaySeconds,
	isMirrored,
	onSelectDelay,
	onToggleMirror,
	onCapturePhoto,
	onCameraRuntimeError,
	onChangeFrame,
	onViewResult,
}: CaptureScreenProps) => {
	const webcamRef = useRef<Webcam>(null);
	const [readyDeviceKey, setReadyDeviceKey] = useState<string | null>(null);

	const activeDeviceKey = selectedDeviceId || 'default';
	const isPending = permissionStatus === 'pending';
	const isCameraReady = permissionStatus === 'granted' && hasCameraDevice;
	const isVideoReady = isCameraReady && readyDeviceKey === activeDeviceKey;
	const canCapture = isCameraReady && isVideoReady;
	const filledCount = (photos[0] !== null ? 1 : 0) + (photos[1] !== null ? 1 : 0);
	const resolvedErrorReason: CameraErrorReason | null =
		permissionStatus === 'granted' && !hasCameraDevice ? 'not-found' : errorReason;
	const errorCopy = getCameraErrorCopy(resolvedErrorReason);

	const {
		phase,
		isCapturing,
		activeSlot,
		countdownValue,
		isRetakeMode,
		isFlashing,
		announcement,
		startAutoCapture,
		startRetake,
		cancel,
	} = useCaptureSequence({
		delaySeconds,
		onCaptureSlot: (slotIndex) => {
			const dataUrl = captureVideoFrame(webcamRef.current?.video ?? null, {
				mirror: isMirrored,
			});
			if (dataUrl === null) {
				return false;
			}
			onCapturePhoto(slotIndex, dataUrl);
			return true;
		},
	});

	useEffect(() => {
		if (!isCameraReady && isCapturing) {
			cancel(true);
		}
	}, [isCameraReady, isCapturing, cancel]);

	const handleWebcamError = (error: string | DOMException) => {
		setReadyDeviceKey(null);
		cancel(true);
		onCameraRuntimeError(error);
	};

	const badgeLabel =
		isCapturing && activeSlot !== null
			? isRetakeMode
				? `RETAKE ${activeSlot + 1}/2`
				: `POSE ${activeSlot + 1}/2`
			: filledCount === 2
				? 'SELESAI 2/2'
				: photos[0] === null
					? 'POSE 1/2'
					: 'POSE 2/2';

	return (
		<div className="flex min-h-dvh flex-col overflow-x-clip bg-rb-surface-base text-rb-content-primary">
			<AppHeader
				title="Sesi Foto"
				left={
					<button
						type="button"
						onClick={onChangeFrame}
						disabled={isCapturing}
						className="rb-btn rb-btn-secondary rb-btn-md shrink-0"
					>
						<ArrowLeft
							size={18}
							aria-hidden="true"
						/>
						<span>Ganti Frame</span>
					</button>
				}
			/>

			<main className="mx-auto flex w-full max-w-xl flex-1 items-start px-4 py-5 sm:max-w-2xl sm:px-6 lg:max-w-7xl lg:items-center lg:px-8 lg:py-8">
				<p
					role="status"
					aria-live="polite"
					aria-atomic="true"
					className="sr-only"
				>
					{announcement}
				</p>

				{/* Keep mobile priority order in DOM and reorder into 3:6:3 columns on desktop. */}
				<div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
					<section className="min-w-0 lg:order-2 lg:col-span-6">
						{isPending ? (
							<div
								role="status"
								aria-live="polite"
								className="flex aspect-[4/3] w-full items-center justify-center border-[5px] border-rb-black bg-rb-surface-sunken p-6 text-center"
							>
								<p className="font-mono text-sm font-bold text-rb-content-primary">
									Meminta izin akses kamera...
								</p>
							</div>
						) : isCameraReady ? (
							<div className="relative aspect-[4/3] w-full overflow-hidden border-[5px] border-rb-black bg-rb-black">
								<Webcam
									ref={webcamRef}
									key={activeDeviceKey}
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
									onUserMedia={() => setReadyDeviceKey(activeDeviceKey)}
									onUserMediaError={handleWebcamError}
									className="h-full w-full object-cover"
								/>

								<span className="pointer-events-none absolute top-3 right-3 z-10 border-2 border-rb-white bg-rb-black px-2.5 py-1 font-mono text-xs font-bold tracking-wider text-rb-white uppercase">
									{badgeLabel}
								</span>

								{phase === 'countdown' && countdownValue !== null ? (
									<div
										aria-hidden="true"
										className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
									>
										<div className="min-w-[116px] border-[5px] border-rb-white bg-rb-black px-7 py-4 text-center sm:min-w-[140px]">
											<span className="font-display text-7xl leading-none text-rb-white sm:text-8xl">
												{countdownValue}
											</span>
										</div>
									</div>
								) : phase === 'intermission' ? (
									<div
										aria-hidden="true"
										className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-4"
									>
										<div className="border-[3px] border-rb-white bg-rb-black px-5 py-3 text-center">
											<span className="font-display text-xl tracking-wider text-rb-white uppercase sm:text-2xl">
												SIAP POSE {(activeSlot ?? 1) + 1}...
											</span>
										</div>
									</div>
								) : null}

								<FlashOverlay active={isFlashing} />
							</div>
						) : (
							<div
								role="alert"
								className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-4 border-[5px] border-rb-error bg-rb-white p-6 text-center"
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

						<div className="mt-4 flex flex-col gap-3">
							{isCapturing ? (
								<button
									type="button"
									onClick={() => cancel(false)}
									className="rb-btn rb-btn-destructive rb-btn-lg w-full"
								>
									<X
										size={20}
										aria-hidden="true"
									/>
									<span>Batalkan</span>
								</button>
							) : filledCount < 2 ? (
								<button
									type="button"
									onClick={() => startAutoCapture(photos)}
									disabled={!canCapture}
									className="rb-btn rb-btn-primary rb-btn-lg w-full"
								>
									<Camera
										size={20}
										aria-hidden="true"
									/>
									<span>Ambil Foto {filledCount}/2</span>
								</button>
							) : (
								<button
									type="button"
									onClick={() => startAutoCapture(photos)}
									disabled={!canCapture}
									className="rb-btn rb-btn-secondary rb-btn-lg w-full"
								>
									<RotateCcw
										size={20}
										aria-hidden="true"
									/>
									<span>Foto Ulang Semua</span>
								</button>
							)}

							<button
								type="button"
								onClick={onViewResult}
								disabled={filledCount < 2 || isCapturing}
								className="rb-btn rb-btn-primary rb-btn-lg w-full"
							>
								Lihat Hasil Foto
							</button>
						</div>
					</section>

					<section className="min-w-0 lg:order-1 lg:col-span-3">
						<div className="rb-card p-4 lg:p-5">
							<h2 className="rb-label mb-3">Pengaturan</h2>

							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
								<div>
									<p
										id="capture-countdown-label"
										className="mb-2 font-mono text-xs font-bold tracking-wider text-rb-content-secondary uppercase"
									>
										Countdown
									</p>
									<div
										role="group"
										aria-labelledby="capture-countdown-label"
										className="grid grid-cols-3 gap-2"
									>
										{DELAY_OPTIONS.map((seconds) => {
											const isActive = delaySeconds === seconds;

											return (
												<button
													key={seconds}
													type="button"
													data-active={isActive ? 'true' : 'false'}
													aria-pressed={isActive}
													disabled={isCapturing}
													onClick={() => onSelectDelay(seconds)}
													className="rb-chip min-h-[44px] min-w-[44px] border-[3px] px-2 text-sm font-bold"
												>
													<span>{seconds}</span>
													<span className="sr-only"> detik</span>
												</button>
											);
										})}
									</div>
								</div>

								<div>
									<p
										id="capture-mirror-label"
										className="mb-2 font-mono text-xs font-bold tracking-wider text-rb-content-secondary uppercase"
									>
										Mirror
									</p>
									<div
										role="group"
										aria-labelledby="capture-mirror-label"
										className="grid grid-cols-2 gap-2"
									>
										<button
											type="button"
											data-active={isMirrored ? 'true' : 'false'}
											aria-pressed={isMirrored}
											disabled={isCapturing}
											onClick={() => onToggleMirror(true)}
											className="rb-chip min-h-[44px] min-w-[44px] border-[3px] px-2 text-sm font-bold"
										>
											ON
										</button>
										<button
											type="button"
											data-active={!isMirrored ? 'true' : 'false'}
											aria-pressed={!isMirrored}
											disabled={isCapturing}
											onClick={() => onToggleMirror(false)}
											className="rb-chip min-h-[44px] min-w-[44px] border-[3px] px-2 text-sm font-bold"
										>
											OFF
										</button>
									</div>
								</div>
							</div>
						</div>
					</section>

					<section className="min-w-0 lg:order-3 lg:col-span-3">
						<h2 className="rb-label mb-2 text-center lg:text-left">Preview Frame</h2>

						<div className="mx-auto w-full max-w-[260px] sm:max-w-[300px] lg:max-w-none">
							<div className="border-[3px] border-rb-black bg-rb-white p-2">
								<FramePreview
									frame={frame}
									photos={photos}
								/>
							</div>

							<div className="mt-3 grid grid-cols-2 gap-2">
								<button
									type="button"
									onClick={() => startRetake(0)}
									disabled={photos[0] === null || isCapturing || !canCapture}
									className="rb-btn rb-btn-secondary min-h-[44px] gap-1.5 px-2 py-2 text-xs tracking-[0.5px] whitespace-nowrap"
								>
									<RotateCcw
										size={14}
										aria-hidden="true"
									/>
									<span>Retake 1</span>
								</button>
								<button
									type="button"
									onClick={() => startRetake(1)}
									disabled={photos[1] === null || isCapturing || !canCapture}
									className="rb-btn rb-btn-secondary min-h-[44px] gap-1.5 px-2 py-2 text-xs tracking-[0.5px] whitespace-nowrap"
								>
									<RotateCcw
										size={14}
										aria-hidden="true"
									/>
									<span>Retake 2</span>
								</button>
							</div>
						</div>
					</section>
				</div>
			</main>
		</div>
	);
};
