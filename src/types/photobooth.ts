export type ActiveTab = 'start' | 'camera' | 'select-frame' | 'capture' | 'result';

export type CameraPermissionStatus = 'pending' | 'granted' | 'denied';

export type CameraErrorReason = 'denied' | 'not-found' | 'in-use' | 'unsupported' | 'unknown';

export interface FrameSlot {
	x: number;
	y: number;
	width: number;
	height: number;
}

export interface FrameConfig {
	id: string;
	name: string;
	imageUrl: string;
	previewImageUrl?: string;
	nativeWidth: number;
	nativeHeight: number;
	slots: readonly [FrameSlot, FrameSlot];
}

export type PhotoPair = readonly [string | null, string | null];

export type DelaySeconds = 3 | 5 | 10;

export type PhotoSlotIndex = 0 | 1;

export type CapturePhase = 'idle' | 'countdown' | 'intermission';

export type FilterMode = 'normal' | 'bw';
