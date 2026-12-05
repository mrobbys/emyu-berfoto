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
	nativeWidth: number;
	nativeHeight: number;
	slots: readonly [FrameSlot, FrameSlot];
}

export type PhotoPair = readonly [string | null, string | null];
