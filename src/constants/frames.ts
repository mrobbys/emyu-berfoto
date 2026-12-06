import type { FrameConfig, FrameSlot } from '../types/photobooth';

export const FRAME_NATIVE_SIZE = {
	width: 1200,
	height: 1800,
} as const;

const DEFAULT_FRAME_SLOTS: readonly [FrameSlot, FrameSlot] = [
	{ x: 140, y: 130, width: 920, height: 690 },
	{ x: 140, y: 860, width: 920, height: 690 },
];

export const FRAMES: readonly FrameConfig[] = [
	{
		id: 'frame-1',
		name: 'Old Trafford Matchday',
		imageUrl: '/frames/frame-1.png',
		previewImageUrl: '/frames/previews/frame-1.webp',
		nativeWidth: FRAME_NATIVE_SIZE.width,
		nativeHeight: FRAME_NATIVE_SIZE.height,
		slots: DEFAULT_FRAME_SLOTS,
	},
	{
		id: 'frame-2',
		name: 'Champions Red & Gold',
		imageUrl: '/frames/frame-2.png',
		previewImageUrl: '/frames/previews/frame-2.webp',
		nativeWidth: FRAME_NATIVE_SIZE.width,
		nativeHeight: FRAME_NATIVE_SIZE.height,
		slots: DEFAULT_FRAME_SLOTS,
	},
];
