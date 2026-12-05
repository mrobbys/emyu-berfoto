import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { AppHeader } from './components/app-header';
import { CameraSettingsScreen } from './components/camera-settings-screen';
import { SelectFrameScreen } from './components/select-frame-screen';
import { StartScreen } from './components/start-screen';
import { FRAMES } from './constants/frames';
import { useCameraDevices } from './hooks/use-camera-devices';
import type { ActiveTab } from './types/photobooth';

const App = () => {
	const [activeTab, setActiveTab] = useState<ActiveTab>('start');
	const [selectedFrameId, setSelectedFrameId] = useState<string | null>(null);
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
		// TODO(task-4): replace placeholder with CaptureScreen
		return (
			<div className="flex min-h-dvh flex-col overflow-x-clip bg-rb-surface-base text-rb-content-primary">
				<AppHeader
					title="Sesi Foto"
					left={
						<button
							type="button"
							onClick={() => setActiveTab('select-frame')}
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

				<main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6">
					<section className="rb-card w-full max-w-md text-center">
						<h2 className="font-display text-2xl leading-tight">Segera Hadir</h2>
						<p className="mt-3 text-base text-rb-content-primary">
							Halaman Sesi Foto segera hadir di Task 4.
						</p>
						<p className="mt-2 font-mono text-sm text-rb-content-secondary">
							{selectedFrame
								? `Frame terpilih: ${selectedFrame.name}`
								: 'Belum ada frame yang dipilih.'}
						</p>
						<button
							type="button"
							onClick={() => setActiveTab('select-frame')}
							className="rb-btn rb-btn-primary rb-btn-md mt-6 w-full"
						>
							Ganti Frame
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
