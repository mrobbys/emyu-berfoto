import { useCallback, useEffect, useRef, useState } from 'react';
import useSound from 'use-sound';
import type { CapturePhase, DelaySeconds, PhotoPair, PhotoSlotIndex } from '../types/photobooth';

export const COUNTDOWN_TICK_MS = 1000;
export const POSE_INTERMISSION_MS = 1500;
export const FLASH_DURATION_MS = 250;

export interface UseCaptureSequenceOptions {
	delaySeconds: DelaySeconds;
	onCaptureSlot: (slotIndex: PhotoSlotIndex) => boolean;
}

export interface UseCaptureSequenceReturn {
	phase: CapturePhase;
	isCapturing: boolean;
	activeSlot: PhotoSlotIndex | null;
	countdownValue: number | null;
	isRetakeMode: boolean;
	isFlashing: boolean;
	announcement: string;
	startAutoCapture: (photos: PhotoPair) => void;
	startRetake: (slotIndex: PhotoSlotIndex) => void;
	cancel: (silent?: boolean) => void;
}

export const resolveAutoCaptureQueue = (photos: PhotoPair): readonly PhotoSlotIndex[] => {
	if (photos[0] === null && photos[1] === null) {
		return [0, 1];
	}

	if (photos[0] !== null && photos[1] === null) {
		return [1];
	}

	if (photos[0] === null && photos[1] !== null) {
		return [0];
	}

	return [0, 1];
};

const safePlay = (play: () => void) => {
	try {
		play();
	} catch {
		// Ignore playback blocks in environments with restricted AudioContext.
	}
};

export const useCaptureSequence = ({
	delaySeconds,
	onCaptureSlot,
}: UseCaptureSequenceOptions): UseCaptureSequenceReturn => {
	const [phase, setPhase] = useState<CapturePhase>('idle');
	const [activeSlot, setActiveSlot] = useState<PhotoSlotIndex | null>(null);
	const [countdownValue, setCountdownValue] = useState<number | null>(null);
	const [isRetakeMode, setIsRetakeMode] = useState<boolean>(false);
	const [isFlashing, setIsFlashing] = useState<boolean>(false);
	const [announcement, setAnnouncement] = useState<string>('');

	const [playBeep] = useSound('/sounds/beep.wav', { volume: 0.8, interrupt: true });
	const [playShutter] = useSound('/sounds/shutter.wav', { volume: 0.9, interrupt: true });

	const runIdRef = useRef<number>(0);
	const phaseRef = useRef<CapturePhase>('idle');
	const stepTimerRef = useRef<number | null>(null);
	const flashTimerRef = useRef<number | null>(null);
	const delaySecondsRef = useRef<DelaySeconds>(delaySeconds);
	const onCaptureSlotRef = useRef<(slotIndex: PhotoSlotIndex) => boolean>(onCaptureSlot);
	const playBeepRef = useRef<() => void>(playBeep);
	const playShutterRef = useRef<() => void>(playShutter);

	// Sync mutable callbacks and delay in effects so active timers never restart on re-render.
	useEffect(() => {
		delaySecondsRef.current = delaySeconds;
	}, [delaySeconds]);

	useEffect(() => {
		onCaptureSlotRef.current = onCaptureSlot;
	}, [onCaptureSlot]);

	useEffect(() => {
		playBeepRef.current = playBeep;
	}, [playBeep]);

	useEffect(() => {
		playShutterRef.current = playShutter;
	}, [playShutter]);

	const clearStepTimer = useCallback(() => {
		if (stepTimerRef.current !== null) {
			window.clearTimeout(stepTimerRef.current);
			stepTimerRef.current = null;
		}
	}, []);

	const clearFlashTimer = useCallback(() => {
		if (flashTimerRef.current !== null) {
			window.clearTimeout(flashTimerRef.current);
			flashTimerRef.current = null;
		}
	}, []);

	const triggerFlash = useCallback(() => {
		clearFlashTimer();
		setIsFlashing(true);
		flashTimerRef.current = window.setTimeout(() => {
			flashTimerRef.current = null;
			setIsFlashing(false);
		}, FLASH_DURATION_MS);
	}, [clearFlashTimer]);

	const resetToIdle = useCallback(() => {
		phaseRef.current = 'idle';
		setPhase('idle');
		setActiveSlot(null);
		setCountdownValue(null);
		setIsRetakeMode(false);
	}, []);

	const cancel = useCallback(
		(silent = false) => {
			runIdRef.current += 1;
			clearStepTimer();
			const wasActive = phaseRef.current !== 'idle';
			resetToIdle();
			if (wasActive && !silent) {
				setAnnouncement('Sesi foto dibatalkan.');
			}
		},
		[clearStepTimer, resetToIdle],
	);

	const runQueue = useCallback(
		(slots: readonly PhotoSlotIndex[], isRetake: boolean) => {
			if (slots.length === 0) {
				return;
			}

			runIdRef.current += 1;
			clearStepTimer();
			const runId = runIdRef.current;

			const runSlotAt = (queueIndex: number) => {
				if (runIdRef.current !== runId) {
					return;
				}

				const slot = slots[queueIndex];
				const initialCount = delaySecondsRef.current;

				phaseRef.current = 'countdown';
				setPhase('countdown');
				setActiveSlot(slot);
				setCountdownValue(initialCount);
				setIsRetakeMode(isRetake);
				setAnnouncement(
					isRetake
						? `Ulangi Pose ${slot + 1}, hitung mundur ${initialCount}`
						: `Pose ${slot + 1}, hitung mundur ${initialCount}`,
				);
				safePlay(playBeepRef.current);

				const scheduleTick = (remaining: number) => {
					stepTimerRef.current = window.setTimeout(() => {
						stepTimerRef.current = null;

						if (runIdRef.current !== runId) {
							return;
						}

						if (remaining > 1) {
							const next = remaining - 1;
							setCountdownValue(next);
							setAnnouncement(String(next));
							safePlay(playBeepRef.current);
							scheduleTick(next);
							return;
						}

						const captured = onCaptureSlotRef.current(slot);
						if (!captured) {
							resetToIdle();
							setAnnouncement('Gagal mengambil foto. Kamera tidak siap.');
							return;
						}

						safePlay(playShutterRef.current);
						triggerFlash();

						const nextQueueIndex = queueIndex + 1;
						if (nextQueueIndex < slots.length) {
							const nextSlot = slots[nextQueueIndex];
							phaseRef.current = 'intermission';
							setPhase('intermission');
							setActiveSlot(nextSlot);
							setCountdownValue(null);
							setAnnouncement(`Pose ${slot + 1} tersimpan. Siap untuk Pose ${nextSlot + 1}.`);

							stepTimerRef.current = window.setTimeout(() => {
								stepTimerRef.current = null;
								runSlotAt(nextQueueIndex);
							}, POSE_INTERMISSION_MS);
							return;
						}

						resetToIdle();
						setAnnouncement(
							isRetake
								? `Pose ${slot + 1} berhasil diambil ulang.`
								: `Pose ${slot + 1} tersimpan. Sesi foto selesai.`,
						);
					}, COUNTDOWN_TICK_MS);
				};

				scheduleTick(initialCount);
			};

			runSlotAt(0);
		},
		[clearStepTimer, resetToIdle, triggerFlash],
	);

	const startAutoCapture = useCallback(
		(photos: PhotoPair) => {
			runQueue(resolveAutoCaptureQueue(photos), false);
		},
		[runQueue],
	);

	const startRetake = useCallback(
		(slotIndex: PhotoSlotIndex) => {
			runQueue([slotIndex], true);
		},
		[runQueue],
	);

	useEffect(() => {
		return () => {
			runIdRef.current += 1;
			clearStepTimer();
			clearFlashTimer();
		};
	}, [clearStepTimer, clearFlashTimer]);

	return {
		phase,
		isCapturing: phase !== 'idle',
		activeSlot,
		countdownValue,
		isRetakeMode,
		isFlashing,
		announcement,
		startAutoCapture,
		startRetake,
		cancel,
	};
};
