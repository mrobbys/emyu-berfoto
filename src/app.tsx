import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { CameraSettingsScreen } from './components/camera-settings-screen';
import { StartScreen } from './components/start-screen';
import { useCameraDevices } from './hooks/use-camera-devices';
import type { ActiveTab } from './types/photobooth';

const App = () => {
	const [activeTab, setActiveTab] = useState<ActiveTab>('start');
	const {
		permissionStatus,
		errorReason,
		devices,
		selectedDeviceId,
		setSelectedDeviceId,
		handleCameraRuntimeError,
	} = useCameraDevices();

	const handleStart = () => {
		setActiveTab(permissionStatus === 'granted' ? 'select-frame' : 'camera');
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
		// TODO(task-3): replace placeholder with SelectFrameScreen
		const activeDevice = devices.find((device) => device.deviceId === selectedDeviceId);

		return (
			<div className="flex min-h-dvh flex-col bg-rb-surface-base text-rb-content-primary">
				<header className="flex items-center justify-between gap-3 border-b-[3px] border-rb-black px-4 py-3 md:px-8 md:py-4">
					<button
						type="button"
						onClick={() => setActiveTab('start')}
						className="rb-btn rb-btn-secondary rb-btn-md shrink-0"
					>
						<ArrowLeft
							size={18}
							aria-hidden="true"
						/>
						<span>Kembali</span>
					</button>

					<h1 className="text-right font-display text-lg leading-none sm:text-2xl md:text-3xl">
						Pilih Frame
					</h1>
				</header>

				<main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6">
					<section className="rb-card w-full max-w-md text-center">
						<h2 className="font-display text-2xl leading-tight">Segera Hadir</h2>
						<p className="mt-3 text-base text-rb-content-primary">
							Halaman Pilih Frame segera hadir di Task 3.
						</p>
						<p className="mt-2 font-mono text-sm text-rb-content-secondary">
							{activeDevice?.label
								? `Kamera aktif: ${activeDevice.label}`
								: 'Kamera siap digunakan.'}
						</p>
						<button
							type="button"
							onClick={() => setActiveTab('start')}
							className="rb-btn rb-btn-primary rb-btn-md mt-6 w-full"
						>
							Kembali ke Layar Awal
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
