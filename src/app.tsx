import { useState } from 'react';
import { CameraSettingsScreen } from './components/camera-settings-screen';
import { CaptureScreen } from './components/capture-screen';
import { ResultScreen } from './components/result-screen';
import { SelectFrameScreen } from './components/select-frame-screen';
import { StartScreen } from './components/start-screen';
import { FRAMES } from './constants/frames';
import { useCameraDevices } from './hooks/use-camera-devices';
import type {
	ActiveTab,
	DelaySeconds,
	FilterMode,
	PhotoPair,
	PhotoSlotIndex,
} from './types/photobooth';

const App = () => {
	const [activeTab, setActiveTab] = useState<ActiveTab>('start');
	const [selectedFrameId, setSelectedFrameId] = useState<string | null>(null);
	const [photos, setPhotos] = useState<PhotoPair>([null, null]);
	const [delaySeconds, setDelaySeconds] = useState<DelaySeconds>(3);
	const [isMirrored, setIsMirrored] = useState<boolean>(true);
	const [filter, setFilter] = useState<FilterMode>('normal');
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
		if (permissionStatus === 'granted') {
			setActiveTab('select-frame');
		}
	};

	const handleContinueToCapture = () => {
		if (selectedFrameId !== null) {
			setActiveTab('capture');
		}
	};

	const handleCapturePhoto = (slotIndex: PhotoSlotIndex, dataUrl: string) => {
		setPhotos((prev) => (slotIndex === 0 ? [dataUrl, prev[1]] : [prev[0], dataUrl]));
	};

	const handleRestart = () => {
		setPhotos([null, null]);
		setSelectedFrameId(null);
		setFilter('normal');
		setActiveTab('start');
	};

	if (activeTab === 'camera') {
		return (
			<CameraSettingsScreen
				permissionStatus={permissionStatus}
				errorReason={errorReason}
				devices={devices}
				selectedDeviceId={selectedDeviceId}
				isMirrored={isMirrored}
				onSelectDevice={setSelectedDeviceId}
				onToggleMirror={setIsMirrored}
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
		if (selectedFrame !== null && photos[0] !== null && photos[1] !== null) {
			return (
				<ResultScreen
					frame={selectedFrame}
					photos={[photos[0], photos[1]]}
					filter={filter}
					onSelectFilter={setFilter}
					onRetake={() => setActiveTab('capture')}
					onRestart={handleRestart}
				/>
			);
		}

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

	return (
		<StartScreen
			permissionStatus={permissionStatus}
			onStart={handleStart}
			onOpenCamera={() => setActiveTab('camera')}
		/>
	);
};

export default App;
