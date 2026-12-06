import { useState } from 'react';
import { AppHeader } from './components/app-header';
import { CameraSettingsScreen } from './components/camera-settings-screen';
import { CaptureScreen } from './components/capture-screen';
import { FramePreview } from './components/frame-preview';
import { SelectFrameScreen } from './components/select-frame-screen';
import { StartScreen } from './components/start-screen';
import { FRAMES } from './constants/frames';
import { useCameraDevices } from './hooks/use-camera-devices';
import type { ActiveTab, DelaySeconds, PhotoPair, PhotoSlotIndex } from './types/photobooth';

const App = () => {
	const [activeTab, setActiveTab] = useState<ActiveTab>('start');
	const [selectedFrameId, setSelectedFrameId] = useState<string | null>(null);
	const [photos, setPhotos] = useState<PhotoPair>([null, null]);
	const [delaySeconds, setDelaySeconds] = useState<DelaySeconds>(3);
	const [isMirrored, setIsMirrored] = useState<boolean>(true);
	const {
		permissionStatus,
		errorReason,
		devices,
		selectedDeviceId,
		setSelectedDeviceId,
		handleCameraRuntimeError,
	} = useCameraDevices();

	const selectedFrame = FRAMES.find((frame) => frame.id === selectedFrameId) ?? null;

	const handleStart = () => {
		setActiveTab(permissionStatus === 'granted' ? 'select-frame' : 'camera');
	};

	const handleContinueToCapture = () => {
		if (selectedFrameId !== null) {
			setActiveTab('capture');
		}
	};

	const handleCapturePhoto = (slotIndex: PhotoSlotIndex, dataUrl: string) => {
		setPhotos((prev) => (slotIndex === 0 ? [dataUrl, prev[1]] : [prev[0], dataUrl]));
	};

	if (activeTab === 'camera') {
		return (
			<CameraSettingsScreen
				permissionStatus={permissionStatus}
				errorReason={errorReason}
				devices={devices}
				selectedDeviceId={selectedDeviceId}
				onSelectDevice={setSelectedDeviceId}
				onCameraRuntimeError={handleCameraRuntimeError}
				onBack={() => setActiveTab('start')}
			/>
		);
	}

	if (activeTab === 'select-frame') {
		return (
			<SelectFrameScreen
				frames={FRAMES}
				selectedFrameId={selectedFrameId}
				onSelectFrame={setSelectedFrameId}
				onBack={() => setActiveTab('start')}
				onContinue={handleContinueToCapture}
			/>
		);
	}

	if (activeTab === 'capture') {
		if (selectedFrame !== null) {
			return (
				<CaptureScreen
					frame={selectedFrame}
					permissionStatus={permissionStatus}
					errorReason={errorReason}
					hasCameraDevice={devices.length > 0}
					selectedDeviceId={selectedDeviceId}
					photos={photos}
					delaySeconds={delaySeconds}
					isMirrored={isMirrored}
					onSelectDelay={setDelaySeconds}
					onToggleMirror={setIsMirrored}
					onCapturePhoto={handleCapturePhoto}
					onCameraRuntimeError={handleCameraRuntimeError}
					onChangeFrame={() => setActiveTab('select-frame')}
					onViewResult={() => setActiveTab('result')}
				/>
			);
		}

		return (
			<SelectFrameScreen
				frames={FRAMES}
				selectedFrameId={selectedFrameId}
				onSelectFrame={setSelectedFrameId}
				onBack={() => setActiveTab('start')}
				onContinue={handleContinueToCapture}
			/>
		);
	}

	if (activeTab === 'result') {
		// TODO(task-5): replace placeholder with ResultScreen
		return (
			<div className="flex min-h-dvh flex-col overflow-x-clip bg-rb-surface-base text-rb-content-primary">
				<AppHeader title="Hasil Foto" />

				<main className="mx-auto flex w-full max-w-md flex-1 items-center justify-center px-4 py-8 sm:px-6">
					<section className="rb-card w-full text-center">
						{selectedFrame !== null ? (
							<div className="mx-auto mb-4 w-40 border-[3px] border-rb-black bg-rb-white p-1.5">
								<FramePreview
									frame={selectedFrame}
									photos={photos}
								/>
							</div>
						) : null}
						<h2 className="font-display text-2xl leading-tight">Segera Hadir</h2>
						<p className="mt-3 text-base text-rb-content-primary">
							Halaman Hasil Foto dan unduh .jpg segera hadir di Task 5.
						</p>
						<button
							type="button"
							onClick={() => setActiveTab('capture')}
							className="rb-btn rb-btn-primary rb-btn-md mt-5 w-full"
						>
							Foto Ulang
						</button>
					</section>
				</main>
			</div>
		);
	}

	return (
		<StartScreen
			permissionStatus={permissionStatus}
			onStart={handleStart}
			onOpenCamera={() => setActiveTab('camera')}
		/>
	);
};

export default App;
