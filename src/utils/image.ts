import type { FilterMode, FrameConfig } from '../types/photobooth';

export const CAPTURE_SLOT_WIDTH = 920;
export const CAPTURE_SLOT_HEIGHT = 690;
export const BW_CONTRAST_FACTOR = 1.08;
export const EXPORT_JPEG_QUALITY = 0.95;

const CAPTURE_JPEG_QUALITY = 0.92;
const BLOB_REVOKE_DELAY_MS = 10_000;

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

export interface ComposeFrameToJpegOptions {
	frame: FrameConfig;
	photos: readonly [string, string];
	filter: FilterMode;
	quality?: number;
}

export interface ComposedJpegResult {
	blob: Blob;
	dataUrl: string;
}

export interface NavigatorDeviceLike {
	userAgent?: string;
	platform?: string;
	maxTouchPoints?: number;
}

export type SaveJpegOutcome = 'downloaded' | 'shared' | 'cancelled';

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

	const dataUrl = canvas.toDataURL('image/jpeg', quality);
	canvas.width = 0;
	canvas.height = 0;
	return dataUrl;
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

export const buildExportFilename = (date: Date = new Date()): string => {
	const pad2 = (value: number) => String(value).padStart(2, '0');
	const year = date.getFullYear();
	const month = pad2(date.getMonth() + 1);
	const day = pad2(date.getDate());
	const hours = pad2(date.getHours());
	const minutes = pad2(date.getMinutes());

	return `emyu-berfoto-${year}${month}${day}-${hours}${minutes}.jpg`;
};

export const isIosDevice = (
	nav: NavigatorDeviceLike | null = typeof navigator === 'undefined' ? null : navigator,
): boolean => {
	if (!nav) {
		return false;
	}

	const ua = nav.userAgent ?? '';
	return (
		/iPad|iPhone|iPod/.test(ua) || (nav.platform === 'MacIntel' && (nav.maxTouchPoints ?? 0) > 1)
	);
};

const loadImageElement = (src: string): Promise<HTMLImageElement> =>
	new Promise((resolve, reject) => {
		const img = new Image();
		if (!src.startsWith('data:') && !src.startsWith('blob:')) {
			img.crossOrigin = 'anonymous';
		}

		img.onload = () => {
			if (typeof img.decode === 'function') {
				img
					.decode()
					.then(() => resolve(img))
					.catch(() => resolve(img));
				return;
			}
			resolve(img);
		};

		img.onerror = () => {
			reject(new Error('Failed to load image for export'));
		};

		img.src = src;
	});

const dataUrlToBlob = (dataUrl: string, mimeType: string): Blob => {
	const base64 = dataUrl.split(',')[1] ?? '';
	const binary = window.atob(base64);
	const bytes = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i += 1) {
		bytes[i] = binary.charCodeAt(i);
	}
	return new Blob([bytes], { type: mimeType });
};

const canvasToJpegBlob = (
	canvas: HTMLCanvasElement,
	quality: number,
	fallbackDataUrl: string,
): Promise<Blob> => {
	if (typeof canvas.toBlob !== 'function') {
		return Promise.resolve(dataUrlToBlob(fallbackDataUrl, 'image/jpeg'));
	}

	return new Promise((resolve) => {
		canvas.toBlob(
			(blob) => {
				resolve(blob ?? dataUrlToBlob(fallbackDataUrl, 'image/jpeg'));
			},
			'image/jpeg',
			quality,
		);
	});
};

export const composeFrameToJpeg = async (
	options: ComposeFrameToJpegOptions,
): Promise<ComposedJpegResult> => {
	const { frame, photos, filter } = options;
	const quality = options.quality ?? EXPORT_JPEG_QUALITY;

	const [photo0Img, photo1Img, frameImg] = await Promise.all([
		loadImageElement(photos[0]),
		loadImageElement(photos[1]),
		loadImageElement(frame.imageUrl),
	]);

	const canvas = document.createElement('canvas');
	canvas.width = frame.nativeWidth;
	canvas.height = frame.nativeHeight;

	const ctx = canvas.getContext('2d');
	if (ctx === null) {
		throw new Error('Canvas 2D context unavailable');
	}

	ctx.fillStyle = '#ffffff';
	ctx.fillRect(0, 0, canvas.width, canvas.height);

	const photoImages = [photo0Img, photo1Img] as const;

	for (let index = 0; index < frame.slots.length; index += 1) {
		const slot = frame.slots[index];
		const photoImg = photoImages[index];
		const crop = computeCenterCropRect(
			photoImg.naturalWidth,
			photoImg.naturalHeight,
			slot.width / slot.height,
		);
		if (crop === null) {
			continue;
		}

		if (filter === 'bw') {
			// Bake grayscale pixels per slot so the PNG frame overlay stays full color.
			const slotCanvas = document.createElement('canvas');
			slotCanvas.width = slot.width;
			slotCanvas.height = slot.height;
			const slotCtx = slotCanvas.getContext('2d');
			if (slotCtx === null) {
				throw new Error('Slot canvas 2D context unavailable');
			}

			slotCtx.drawImage(
				photoImg,
				crop.sx,
				crop.sy,
				crop.sw,
				crop.sh,
				0,
				0,
				slot.width,
				slot.height,
			);
			const imageData = slotCtx.getImageData(0, 0, slot.width, slot.height);
			applyBwContrastPixels(imageData.data, BW_CONTRAST_FACTOR);
			slotCtx.putImageData(imageData, 0, 0);
			ctx.drawImage(slotCanvas, slot.x, slot.y, slot.width, slot.height);
			slotCanvas.width = 0;
			slotCanvas.height = 0;
		} else {
			ctx.drawImage(
				photoImg,
				crop.sx,
				crop.sy,
				crop.sw,
				crop.sh,
				slot.x,
				slot.y,
				slot.width,
				slot.height,
			);
		}
	}

	ctx.drawImage(frameImg, 0, 0, frame.nativeWidth, frame.nativeHeight);

	const dataUrl = canvas.toDataURL('image/jpeg', quality);
	const blob = await canvasToJpegBlob(canvas, quality, dataUrl);

	// Release backing buffer immediately to stay within iOS Safari canvas memory limits.
	canvas.width = 0;
	canvas.height = 0;

	return { blob, dataUrl };
};

export const saveJpegResult = async (
	result: ComposedJpegResult,
	filename: string,
): Promise<SaveJpegOutcome> => {
	// On iOS Safari and iOS Chrome (WKWebView), a.download with blob URLs fails or opens blank;
	// Web Share lets users tap "Save Image" directly into iOS Photos.
	if (isIosDevice() && typeof File !== 'undefined' && typeof navigator !== 'undefined') {
		const file = new File([result.blob], filename, { type: 'image/jpeg' });
		if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
			try {
				await navigator.share({ files: [file], title: filename });
				return 'shared';
			} catch (error) {
				if (error instanceof DOMException && error.name === 'AbortError') {
					return 'cancelled';
				}
			}
		}
	}

	const useBlobUrl = !isIosDevice() && typeof URL.createObjectURL === 'function';
	const href = useBlobUrl ? URL.createObjectURL(result.blob) : result.dataUrl;

	const link = document.createElement('a');
	link.href = href;
	link.download = filename;
	link.rel = 'noopener';
	link.style.display = 'none';
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);

	if (useBlobUrl) {
		window.setTimeout(() => {
			URL.revokeObjectURL(href);
		}, BLOB_REVOKE_DELAY_MS);
	}

	return 'downloaded';
};
