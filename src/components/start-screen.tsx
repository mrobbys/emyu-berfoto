import { Camera, CameraOff } from 'lucide-react';
import logoEmyu from '../assets/logo-emyu.png';
import type { CameraPermissionStatus } from '../types/photobooth';
import { AppHeader } from './app-header';

export interface StartScreenProps {
	permissionStatus: CameraPermissionStatus;
	onStart: () => void;
	onOpenCamera: () => void;
}

export const StartScreen = ({ permissionStatus, onStart, onOpenCamera }: StartScreenProps) => {
	const isCameraReady = permissionStatus === 'granted';

	return (
		<div className="flex min-h-dvh flex-col overflow-x-clip bg-rb-surface-base text-rb-content-primary">
			<AppHeader
				title="EMYU BERFOTO"
				titlePosition="left"
				right={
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
									? 'inline-flex h-11 w-11 items-center justify-center border-2 border-rb-success bg-rb-white text-rb-success hover:bg-rb-success hover:text-rb-white focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-rb-black active:bg-rb-success active:text-rb-white'
									: 'inline-flex h-11 w-11 items-center justify-center border-2 border-rb-error bg-rb-white text-rb-error hover:bg-rb-error hover:text-rb-white focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-rb-black active:bg-rb-error active:text-rb-white'
							}
						>
							{isCameraReady ? (
								<Camera
									size={22}
									aria-hidden="true"
								/>
							) : (
								<CameraOff
									size={22}
									aria-hidden="true"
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
			/>

			<main className="flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6 md:py-12">
				<img
					src={logoEmyu}
					alt="Logo EMYU BERFOTO"
					width={1280}
					height={1297}
					fetchPriority="high"
					className="mb-8 h-auto w-40 select-none sm:w-48 md:mb-10 md:w-56"
				/>

				<div className="flex w-full max-w-xs flex-col gap-3 sm:max-w-sm sm:gap-4">
					<button
						type="button"
						onClick={onStart}
						className="rb-btn rb-btn-primary rb-btn-lg w-full"
					>
						Mulai Berfoto
					</button>
					<button
						type="button"
						onClick={onOpenCamera}
						className="rb-btn rb-btn-secondary rb-btn-md w-full"
					>
						Setting Kamera
					</button>
				</div>
			</main>
		</div>
	);
};
