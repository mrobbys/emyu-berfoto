import { Camera, Download, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FilterMode, FrameConfig } from '../types/photobooth';
import {
	buildExportFilename,
	composeFrameToJpeg,
	saveJpegResult,
	type ComposedJpegResult,
} from '../utils/image';
import { Button } from './button';
import { FramePreview } from './frame-preview';
import { ScreenLayout } from './screen-layout';
import { ToggleChip } from './toggle-chip';

const SUCCESS_MESSAGE_DURATION_MS = 3000;

export interface ResultScreenProps {
	frame: FrameConfig;
	photos: readonly [string, string];
	filter: FilterMode;
	onSelectFilter: (filter: FilterMode) => void;
	onRetake: () => void;
	onRestart: () => void;
}

interface ComposedCache {
	key: string;
	result: ComposedJpegResult;
}

type ExportStatus = 'idle' | 'exporting' | 'success' | 'shared' | 'error';

export const ResultScreen = ({
	frame,
	photos,
	filter,
	onSelectFilter,
	onRetake,
	onRestart,
}: ResultScreenProps) => {
	const [composedCache, setComposedCache] = useState<ComposedCache | null>(null);
	const [exportStatus, setExportStatus] = useState<ExportStatus>('idle');
	const [lastFilename, setLastFilename] = useState<string>('');

	const photo0 = photos[0];
	const photo1 = photos[1];
	const composeKey = `${frame.id}|${filter}|${photo0}|${photo1}`;
	const activeComposed =
		composedCache !== null && composedCache.key === composeKey ? composedCache.result : null;
	const isExporting = exportStatus === 'exporting';

	useEffect(() => {
		if (activeComposed !== null) {
			return;
		}

		let cancelled = false;

		void composeFrameToJpeg({ frame, photos: [photo0, photo1], filter })
			.then((result) => {
				if (!cancelled) {
					setComposedCache({ key: composeKey, result });
				}
			})
			.catch(() => {
				// Retry on demand inside handleDownload if eager composition fails.
			});

		return () => {
			cancelled = true;
		};
	}, [frame, photo0, photo1, filter, composeKey, activeComposed]);

	useEffect(() => {
		if (exportStatus !== 'success' && exportStatus !== 'shared') {
			return;
		}

		const timerId = window.setTimeout(() => {
			setExportStatus('idle');
		}, SUCCESS_MESSAGE_DURATION_MS);

		return () => {
			window.clearTimeout(timerId);
		};
	}, [exportStatus]);

	const handleSelectFilter = (nextFilter: FilterMode) => {
		if (isExporting) {
			return;
		}
		if (exportStatus !== 'idle') {
			setExportStatus('idle');
		}
		onSelectFilter(nextFilter);
	};

	const handleDownload = async () => {
		if (isExporting) {
			return;
		}

		setExportStatus('exporting');
		const filename = buildExportFilename();

		try {
			// Call saveJpegResult immediately inside the tap event when pre-rendered to keep iOS user activation.
			const readyResult =
				activeComposed ?? (await composeFrameToJpeg({ frame, photos: [photo0, photo1], filter }));

			if (activeComposed === null) {
				setComposedCache({ key: composeKey, result: readyResult });
			}

			const outcome = await saveJpegResult(readyResult, filename);
			if (outcome === 'cancelled') {
				setExportStatus('idle');
				return;
			}

			setLastFilename(filename);
			setExportStatus(outcome === 'shared' ? 'shared' : 'success');
		} catch {
			setExportStatus('error');
		}
	};

	return (
		<ScreenLayout
			title="Hasil Foto"
			mainClassName="mx-auto w-full max-w-5xl items-start py-5 sm:py-6 md:items-center md:py-8 lg:px-8"
		>
			<div className="grid w-full grid-cols-1 gap-6 md:grid-cols-12 md:items-center md:gap-8 lg:gap-10">
				<section className="min-w-0 md:col-span-7">
					<h2 className="rb-label mb-3 text-center">Hasil Foto</h2>

					<div className="mx-auto w-full max-w-[340px] border-[5px] border-rb-black bg-rb-white p-2 sm:max-w-[380px] md:max-w-[min(100%,calc(76dvh*2/3))]">
						{activeComposed !== null ? (
							<img
								src={activeComposed.dataUrl}
								alt={`Hasil foto ${frame.name}`}
								width={frame.nativeWidth}
								height={frame.nativeHeight}
								className="block aspect-[2/3] w-full"
							/>
						) : (
							<FramePreview
								frame={frame}
								photos={photos}
								filterMode={filter}
							/>
						)}
					</div>
				</section>

				<section className="min-w-0 md:col-span-5">
					<div className="rb-card p-4 md:p-5">
						<h2
							id="result-filter-label"
							className="rb-label mb-3"
						>
							Filter Warna
						</h2>

						<div
							role="group"
							aria-labelledby="result-filter-label"
							className="grid grid-cols-2 gap-2"
						>
							<ToggleChip
								active={filter === 'normal'}
								disabled={isExporting}
								onClick={() => handleSelectFilter('normal')}
							>
								Normal
							</ToggleChip>
							<ToggleChip
								active={filter === 'bw'}
								disabled={isExporting}
								onClick={() => handleSelectFilter('bw')}
							>
								Hitam Putih
							</ToggleChip>
						</div>
					</div>

					<div className="mt-5 flex flex-col gap-3">
						<Button
							variant="primary"
							size="lg"
							onClick={() => void handleDownload()}
							disabled={isExporting}
							className="w-full"
						>
							<Download
								aria-hidden="true"
								className="h-[18px] w-[18px] shrink-0 lg:h-5 lg:w-5"
							/>
							<span>{isExporting ? 'Menyimpan...' : 'Download Foto'}</span>
						</Button>

						<Button
							variant="secondary"
							size="lg"
							onClick={onRetake}
							disabled={isExporting}
							className="w-full"
						>
							<Camera
								aria-hidden="true"
								className="h-[18px] w-[18px] shrink-0 lg:h-5 lg:w-5"
							/>
							<span>Foto Ulang</span>
						</Button>

						<Button
							variant="secondary"
							size="lg"
							onClick={onRestart}
							disabled={isExporting}
							className="w-full"
						>
							<RotateCcw
								aria-hidden="true"
								className="h-[18px] w-[18px] shrink-0 lg:h-5 lg:w-5"
							/>
							<span>Mulai Lagi</span>
						</Button>
					</div>

					{isExporting ? (
						<p
							role="status"
							aria-live="polite"
							className="sr-only"
						>
							Sedang menyiapkan file foto JPG...
						</p>
					) : exportStatus === 'success' || exportStatus === 'shared' ? (
						<p
							role="status"
							aria-live="polite"
							className="mt-3 border-2 border-rb-success bg-rb-white px-3 py-2 font-mono text-xs font-bold break-all text-rb-success"
						>
							{exportStatus === 'shared'
								? `Foto siap disimpan: ${lastFilename}`
								: `Mengunduh foto: ${lastFilename}`}
						</p>
					) : exportStatus === 'error' ? (
						<div
							role="alert"
							className="mt-3 border-[3px] border-rb-error bg-rb-white px-3 py-2.5"
						>
							<p className="text-lg font-bold text-rb-error">Gagal menyimpan foto</p>
							<p className="mt-1 text-sm text-rb-content-primary">
								Coba tekan Download Foto sekali lagi.
							</p>
						</div>
					) : null}
				</section>
			</div>
		</ScreenLayout>
	);
};
