import { toJpeg } from 'html-to-image';

export const CAPTURE_SLOT_WIDTH = 920;
export const CAPTURE_SLOT_HEIGHT = 690;
export const BW_CONTRAST_FACTOR = 1.08;
export const EXPORT_JPEG_QUALITY = 0.95;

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

export interface ExportNodeToJpegOptions {
	width: number;
	height: number;
	filename: string;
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

export const applyBwContrastPixels = (
	data: Uint8ClampedArray,
	contrast = BW_CONTRAST_FACTOR,
): Uint8ClampedArray => {
	for (let i = 0; i < data.length; i += 4) {
		const lum = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
		const value = Math.max(0, Math.min(255, Math.round((lum - 128) * contrast + 128)));
		data[i] = value;
		data[i + 1] = value;
		data[i + 2] = value;
	}

	return data;
};

export const applyBwFilterToDataUrl = (
	dataUrl: string,
	contrast = BW_CONTRAST_FACTOR,
): Promise<string> => {
	return new Promise((resolve, reject) => {
		const img = new Image();

		img.onload = () => {
			const canvas = document.createElement('canvas');
			canvas.width = img.naturalWidth;
			canvas.height = img.naturalHeight;

			const ctx = canvas.getContext('2d');
			if (ctx === null) {
				reject(new Error('Canvas 2D context unavailable'));
				return;
			}

			// Bake grayscale pixels on canvas so Safari SVG foreignObject export stays accurate.
			ctx.drawImage(img, 0, 0);
			const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
			applyBwContrastPixels(imageData.data, contrast);
			ctx.putImageData(imageData, 0, 0);

			resolve(canvas.toDataURL('image/jpeg', EXPORT_JPEG_QUALITY));
		};

		img.onerror = () => {
			reject(new Error('Failed to load photo for grayscale conversion'));
		};

		img.src = dataUrl;
	});
};

export const buildExportFilename = (date: Date = new Date()): string => {
	const pad2 = (value: number) => String(value).padStart(2, '0');
	const year = date.getFullYear();
	const month = pad2(date.getMonth() + 1);
	const day = pad2(date.getDate());
	const hours = pad2(date.getHours());
	const minutes = pad2(date.getMinutes());

	return `emyu-berfoto-${year}${month}${day}-${hours}${minutes}.jpg`;
};

export const waitForImagesReady = async (container: HTMLElement): Promise<void> => {
	const images = Array.from(container.querySelectorAll('img'));

	await Promise.all(
		images.map(async (img) => {
			if (!img.complete) {
				await new Promise<void>((resolve) => {
					const done = () => resolve();
					img.addEventListener('load', done, { once: true });
					img.addEventListener('error', done, { once: true });
				});
			}

			if (typeof img.decode === 'function') {
				try {
					await img.decode();
				} catch {
					// Ignore decode rejections when image pixels are already painted.
				}
			}
		}),
	);

	await new Promise<void>((resolve) => {
		requestAnimationFrame(() => {
			requestAnimationFrame(() => resolve());
		});
	});
};

export const exportNodeToJpeg = async (
	node: HTMLElement,
	options: ExportNodeToJpegOptions,
): Promise<string> => {
	await waitForImagesReady(node);

	// Skip external Google Fonts embedding because the export stage contains only images.
	const dataUrl = await toJpeg(node, {
		width: options.width,
		height: options.height,
		canvasWidth: options.width,
		canvasHeight: options.height,
		pixelRatio: 1,
		quality: EXPORT_JPEG_QUALITY,
		backgroundColor: '#ffffff',
		skipFonts: true,
	});

	const link = document.createElement('a');
	link.href = dataUrl;
	link.download = options.filename;
	link.click();

	return dataUrl;
};
