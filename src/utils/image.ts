export const CAPTURE_SLOT_WIDTH = 920;
export const CAPTURE_SLOT_HEIGHT = 690;

const CAPTURE_JPEG_QUALITY = 0.92;

export interface CropRect {
	sx: number;
	sy: number;
	sw: number;
	sh: number;
}

export interface CaptureVideoFrameOptions {
	mirror: boolean;
	width?: number;
	height?: number;
	quality?: number;
}

export const computeCenterCropRect = (
	sourceWidth: number,
	sourceHeight: number,
	targetAspect = 4 / 3,
): CropRect | null => {
	if (sourceWidth <= 0 || sourceHeight <= 0 || targetAspect <= 0) {
		return null;
	}

	const sourceAspect = sourceWidth / sourceHeight;

	if (sourceAspect > targetAspect) {
		const sw = sourceHeight * targetAspect;
		return {
			sx: (sourceWidth - sw) / 2,
			sy: 0,
			sw,
			sh: sourceHeight,
		};
	}

	const sh = sourceWidth / targetAspect;
	return {
		sx: 0,
		sy: (sourceHeight - sh) / 2,
		sw: sourceWidth,
		sh,
	};
};

export const captureVideoFrame = (
	video: HTMLVideoElement | null,
	options: CaptureVideoFrameOptions,
): string | null => {
	if (!video || video.readyState < 2 || video.videoWidth <= 0 || video.videoHeight <= 0) {
		return null;
	}

	const width = options.width ?? CAPTURE_SLOT_WIDTH;
	const height = options.height ?? CAPTURE_SLOT_HEIGHT;
	const quality = options.quality ?? CAPTURE_JPEG_QUALITY;
	const crop = computeCenterCropRect(video.videoWidth, video.videoHeight, width / height);

	if (crop === null) {
		return null;
	}

	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;

	const ctx = canvas.getContext('2d');
	if (ctx === null) {
		return null;
	}

	// Mirror horizontally on canvas to match CSS scaleX(-1) viewfinder parity.
	if (options.mirror) {
		ctx.save();
		ctx.translate(width, 0);
		ctx.scale(-1, 1);
	}

	ctx.drawImage(video, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, width, height);

	if (options.mirror) {
		ctx.restore();
	}

	return canvas.toDataURL('image/jpeg', quality);
};
