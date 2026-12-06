import { Camera, CameraOff, Maximize2, Minimize2 } from 'lucide-react';
import logoEmyu from '../assets/logo-emyu.png';
import { useFullscreen } from '../hooks/use-fullscreen';
import type { CameraPermissionStatus } from '../types/photobooth';
import { Button } from './button';
import { ScreenLayout } from './screen-layout';

export interface StartScreenProps {
	permissionStatus: CameraPermissionStatus;
	onStart: () => void;
	onOpenCamera: () => void;
}

export const StartScreen = ({ permissionStatus, onStart, onOpenCamera }: StartScreenProps) => {
	const isCameraReady = permissionStatus === 'granted';
	const { isSupported: isFullscreenSupported, isFullscreen, toggleFullscreen } = useFullscreen();

	return (
		<ScreenLayout
			title="EMYU BERFOTO"
			titlePosition="left"
			headerRight={
				<div className="group relative shrink-0">
					<button
						type="button"
						onClick={onOpenCamera}
						aria-label={
							isCameraReady
								? 'Kamera siap. Buka Setting Kamera'
								: 'Kamera belum aktif. Buka Setting Kamera'
						}
						className={
							isCameraReady
								? 'inline-flex h-11 w-11 items-center justify-center border-2 border-rb-success bg-rb-white text-rb-success hover:bg-rb-success hover:text-rb-white focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-rb-black active:bg-rb-success active:text-rb-white lg:h-12 lg:w-12'
								: 'inline-flex h-11 w-11 items-center justify-center border-2 border-rb-error bg-rb-white text-rb-error hover:bg-rb-error hover:text-rb-white focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-rb-black active:bg-rb-error active:text-rb-white lg:h-12 lg:w-12'
						}
					>
						{isCameraReady ? (
							<Camera
								aria-hidden="true"
								className="h-[18px] w-[18px] sm:h-5 sm:w-5 lg:h-[22px] lg:w-[22px]"
							/>
						) : (
							<CameraOff
								aria-hidden="true"
								className="h-[18px] w-[18px] sm:h-5 sm:w-5 lg:h-[22px] lg:w-[22px]"
							/>
						)}
					</button>

					<span
						aria-hidden="true"
						className="rb-tooltip pointer-events-none absolute top-full right-0 z-10 mt-2 hidden whitespace-nowrap group-focus-within:block group-hover:block"
					>
						{isCameraReady ? 'Kamera siap' : 'Kamera belum aktif'}
					</span>
				</div>
			}
			mainClassName="flex-col items-center justify-center py-8 md:py-12"
		>
			<img
				src={logoEmyu}
				alt="Logo EMYU BERFOTO"
				width={1280}
				height={1297}
				fetchPriority="high"
				className="mb-8 h-auto w-40 select-none sm:w-48 md:mb-10 md:w-56"
			/>

			<div className="flex w-full max-w-xs flex-col gap-3 sm:max-w-sm sm:gap-4">
				<Button
					variant="primary"
					size="lg"
					onClick={onStart}
					disabled={!isCameraReady}
					aria-describedby={!isCameraReady ? 'start-camera-hint' : undefined}
					className="w-full"
				>
					Mulai Berfoto
				</Button>
				<Button
					variant="secondary"
					size="md"
					onClick={onOpenCamera}
					className="w-full"
				>
					Setting Kamera
				</Button>
				{isFullscreenSupported ? (
					<Button
						variant="secondary"
						size="md"
						onClick={() => void toggleFullscreen()}
						className="w-full"
					>
						{isFullscreen ? (
							<Minimize2
								aria-hidden="true"
								className="h-4 w-4 shrink-0 md:h-[18px] md:w-[18px]"
							/>
						) : (
							<Maximize2
								aria-hidden="true"
								className="h-4 w-4 shrink-0 md:h-[18px] md:w-[18px]"
							/>
						)}
						<span>{isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}</span>
					</Button>
				) : null}
				{!isCameraReady ? (
					<p
						id="start-camera-hint"
						role="status"
						aria-live="polite"
						className="rb-helper mt-0 text-center"
					>
						{permissionStatus === 'pending'
							? 'Menunggu izin kamera dari browser...'
							: 'Aktifkan izin kamera terlebih dahulu melalui Setting Kamera.'}
					</p>
				) : null}
			</div>
		</ScreenLayout>
	);
};
