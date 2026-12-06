import { useEffect, useState } from 'react';

export interface FullscreenElementLike {
	requestFullscreen?: () => Promise<void> | void;
	webkitRequestFullscreen?: () => Promise<void> | void;
}

export interface FullscreenDocumentLike {
	fullscreenEnabled?: boolean;
	webkitFullscreenEnabled?: boolean;
	fullscreenElement?: Element | null;
	webkitFullscreenElement?: Element | null;
	documentElement?: FullscreenElementLike | null;
	exitFullscreen?: () => Promise<void> | void;
	webkitExitFullscreen?: () => Promise<void> | void;
}

export interface UseFullscreenReturn {
	isSupported: boolean;
	isFullscreen: boolean;
	toggleFullscreen: () => Promise<void>;
}

const getBrowserDocument = (): FullscreenDocumentLike | null =>
	typeof document === 'undefined' ? null : (document as FullscreenDocumentLike);

export const isFullscreenSupported = (
	doc: FullscreenDocumentLike | null = getBrowserDocument(),
): boolean => {
	if (!doc) {
		return false;
	}

	const enabled = doc.fullscreenEnabled ?? doc.webkitFullscreenEnabled;
	if (!enabled) {
		return false;
	}

	const root = doc.documentElement;
	const canRequest =
		typeof root?.requestFullscreen === 'function' ||
		typeof root?.webkitRequestFullscreen === 'function';
	const canExit =
		typeof doc.exitFullscreen === 'function' || typeof doc.webkitExitFullscreen === 'function';

	return canRequest && canExit;
};

export const getIsFullscreen = (
	doc: FullscreenDocumentLike | null = getBrowserDocument(),
): boolean => {
	if (!doc) {
		return false;
	}

	return Boolean(doc.fullscreenElement ?? doc.webkitFullscreenElement);
};

export const useFullscreen = (): UseFullscreenReturn => {
	const isSupported = isFullscreenSupported();
	const [isFullscreen, setIsFullscreen] = useState<boolean>(() => getIsFullscreen());

	useEffect(() => {
		if (!isSupported || typeof document === 'undefined') {
			return;
		}

		const handleFullscreenChange = () => {
			setIsFullscreen(getIsFullscreen());
		};

		document.addEventListener('fullscreenchange', handleFullscreenChange);
		document.addEventListener('webkitfullscreenchange', handleFullscreenChange);

		return () => {
			document.removeEventListener('fullscreenchange', handleFullscreenChange);
			document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
		};
	}, [isSupported]);

	const toggleFullscreen = async () => {
		const doc = getBrowserDocument();
		if (!doc || !isFullscreenSupported(doc)) {
			return;
		}

		try {
			if (getIsFullscreen(doc)) {
				if (typeof doc.exitFullscreen === 'function') {
					await doc.exitFullscreen();
				} else if (typeof doc.webkitExitFullscreen === 'function') {
					await doc.webkitExitFullscreen();
				}
			} else {
				const root = doc.documentElement;
				if (typeof root?.requestFullscreen === 'function') {
					await root.requestFullscreen();
				} else if (typeof root?.webkitRequestFullscreen === 'function') {
					await root.webkitRequestFullscreen();
				}
			}
		} catch {
			// Ignore browser rejection when fullscreen is blocked or cancelled by the OS.
		} finally {
			setIsFullscreen(getIsFullscreen(doc));
		}
	};

	return {
		isSupported,
		isFullscreen,
		toggleFullscreen,
	};
};
