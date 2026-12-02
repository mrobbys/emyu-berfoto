import { useEffect, useRef, useState } from 'react';
import type { CameraErrorReason, CameraPermissionStatus } from '../types/photobooth';

export type CameraProbeResult =
	| { status: 'granted'; devices: MediaDeviceInfo[] }
	| { status: 'denied'; reason: CameraErrorReason };

export interface UseCameraDevicesReturn {
	permissionStatus: CameraPermissionStatus;
	errorReason: CameraErrorReason | null;
	devices: MediaDeviceInfo[];
	selectedDeviceId: string;
	setSelectedDeviceId: (deviceId: string) => void;
	handleCameraRuntimeError: (error: string | DOMException) => void;
}

export const mapCameraErrorReason = (error: unknown): CameraErrorReason => {
	const errorName = error instanceof DOMException || error instanceof Error ? error.name : '';

	switch (errorName) {
		case 'NotAllowedError':
		case 'PermissionDeniedError':
		case 'SecurityError':
			return 'denied';
		case 'NotFoundError':
		case 'DevicesNotFoundError':
		case 'OverconstrainedError':
			return 'not-found';
		case 'NotReadableError':
		case 'TrackStartError':
			return 'in-use';
		default:
			return 'unknown';
	}
};

export const resolveSelectedDeviceId = (devices: MediaDeviceInfo[], currentId: string): string => {
	if (devices.length === 0) {
		return '';
	}

	if (currentId && devices.some((device) => device.deviceId === currentId)) {
		return currentId;
	}

	return devices[0].deviceId;
};

export const probeCameraAccess = async (): Promise<CameraProbeResult> => {
	if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
		return { status: 'denied', reason: 'unsupported' };
	}

	try {
		const stream = await navigator.mediaDevices.getUserMedia({
			video: true,
			audio: false,
		});

		let videoInputs: MediaDeviceInfo[] = [];
		try {
			// Enumerate before stopping tracks so Firefox retains device labels.
			const allDevices = await navigator.mediaDevices.enumerateDevices();
			videoInputs = allDevices.filter((device) => device.kind === 'videoinput');
		} finally {
			stream.getTracks().forEach((track) => {
				track.stop();
			});
		}

		if (videoInputs.length === 0) {
			return { status: 'denied', reason: 'not-found' };
		}

		return { status: 'granted', devices: videoInputs };
	} catch (error) {
		return { status: 'denied', reason: mapCameraErrorReason(error) };
	}
};

// Share the initial probe promise across React StrictMode double-mounts.
let initialProbePromise: Promise<CameraProbeResult> | null = null;

export const useCameraDevices = (): UseCameraDevicesReturn => {
	const [permissionStatus, setPermissionStatus] = useState<CameraPermissionStatus>('pending');
	const [errorReason, setErrorReason] = useState<CameraErrorReason | null>(null);
	const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
	const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');

	const permissionStatusRef = useRef<CameraPermissionStatus>(permissionStatus);

	useEffect(() => {
		permissionStatusRef.current = permissionStatus;
	}, [permissionStatus]);

	useEffect(() => {
		let cancelled = false;

		if (initialProbePromise === null) {
			initialProbePromise = probeCameraAccess();
		}

		void initialProbePromise.then((result) => {
			if (cancelled) return;

			if (result.status === 'granted') {
				setDevices(result.devices);
				setSelectedDeviceId((prev) => resolveSelectedDeviceId(result.devices, prev));
				setPermissionStatus('granted');
				setErrorReason(null);
				return;
			}

			setDevices([]);
			setSelectedDeviceId('');
			setPermissionStatus('denied');
			setErrorReason(result.reason);
		});

		return () => {
			cancelled = true;
		};
	}, []);

	useEffect(() => {
		if (typeof navigator === 'undefined' || !navigator.mediaDevices?.addEventListener) {
			return;
		}

		const mediaDevices = navigator.mediaDevices;
		let cancelled = false;

		const handleDeviceChange = async () => {
			if (permissionStatusRef.current !== 'granted') return;

			try {
				const allDevices = await mediaDevices.enumerateDevices();
				if (cancelled) return;

				const videoInputs = allDevices.filter((device) => device.kind === 'videoinput');
				setDevices(videoInputs);
				setSelectedDeviceId((prev) => resolveSelectedDeviceId(videoInputs, prev));

				if (videoInputs.length === 0) {
					setPermissionStatus('denied');
					setErrorReason('not-found');
				}
			} catch {
				// Ignore transient enumeration errors during hot-plug events.
			}
		};

		mediaDevices.addEventListener('devicechange', handleDeviceChange);
		return () => {
			cancelled = true;
			mediaDevices.removeEventListener('devicechange', handleDeviceChange);
		};
	}, []);

	const handleCameraRuntimeError = (error: string | DOMException) => {
		setPermissionStatus('denied');
		setErrorReason(mapCameraErrorReason(error));
	};

	return {
		permissionStatus,
		errorReason,
		devices,
		selectedDeviceId,
		setSelectedDeviceId,
		handleCameraRuntimeError,
	};
};
