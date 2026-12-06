import { Camera, Download, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FilterMode, FrameConfig } from '../types/photobooth';
import { applyBwFilterToDataUrl, buildExportFilename, exportNodeToJpeg } from '../utils/image';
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

interface BwPhotoCache {
	source0: string;
	source1: string;
	pair: readonly [string, string];
}

type ExportStatus = 'idle' | 'exporting' | 'success' | 'error';

export const ResultScreen = ({
	frame,
	photos,
	filter,
	onSelectFilter,
	onRetake,
	onRestart,
}: ResultScreenProps) => {
	const exportStageRef = useRef<HTMLDivElement>(null);
	const [bwCache, setBwCache] = useState<BwPhotoCache | null>(null);
	const [exportStatus, setExportStatus] = useState<ExportStatus>('idle');
	const [lastFilename, setLastFilename] = useState<string>('');

	const photo0 = photos[0];
	const photo1 = photos[1];
	const isExporting = exportStatus === 'exporting';
	const activeBwPhotos =
		bwCache !== null && bwCache.source0 === photo0 && bwCache.source1 === photo1
			? bwCache.pair
			: null;

	useEffect(() => {
		if (filter !== 'bw' || activeBwPhotos !== null) {
			return;
		}

		let cancelled = false;

		void Promise.all([applyBwFilterToDataUrl(photo0), applyBwFilterToDataUrl(photo1)])
			.then(([bw0, bw1]) => {
				if (!cancelled) {
					setBwCache({ source0: photo0, source1: photo1, pair: [bw0, bw1] });
				}
			})
			.catch(() => {
				// Retry on demand inside handleDownload if eager pre-bake fails.
			});

		return () => {
			cancelled = true;
		};
	}, [filter, photo0, photo1, activeBwPhotos]);

	useEffect(() => {
		if (exportStatus !== 'success') {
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
		if (isExporting || exportStageRef.current === null) {
			return;
		}

		setExportStatus('exporting');

		try {
			if (filter === 'bw' && activeBwPhotos === null) {
				const [bw0, bw1] = await Promise.all([
					applyBwFilterToDataUrl(photo0),
					applyBwFilterToDataUrl(photo1),
				]);
				setBwCache({ source0: photo0, source1: photo1, pair: [bw0, bw1] });

				await new Promise<void>((resolve) => {
					requestAnimationFrame(() => {
						requestAnimationFrame(() => resolve());
					});
				});
			}

			const stageNode = exportStageRef.current;
			if (stageNode === null) {
				throw new Error('Export stage unavailable');
			}

			const filename = buildExportFilename();
			await exportNodeToJpeg(stageNode, {
				width: frame.nativeWidth,
				height: frame.nativeHeight,
				filename,
			});

			setLastFilename(filename);
			setExportStatus('success');
		} catch {
			setExportStatus('error');
		}
	};

	return (
		<ScreenLayout
			title="Hasil Foto"
			mainClassName="mx-auto w-full max-w-5xl items-start py-5 sm:py-6 md:items-center md:py-8 lg:px-8"
			afterMain={
				/* Keep the off-screen offset on an outer wrapper so toJpeg does not clone -9999px. */
				<div
					aria-hidden="true"
					className="pointer-events-none fixed top-0 left-[-9999px] z-[-1] overflow-hidden"
				>
					<div
						ref={exportStageRef}
						style={{ width: frame.nativeWidth, height: frame.nativeHeight }}
					>
						<FramePreview
							frame={frame}
							photos={filter === 'bw' && activeBwPhotos !== null ? activeBwPhotos : photos}
							filterMode="normal"
						/>
					</div>
				</div>
			}
		>
			<div className="grid w-full grid-cols-1 gap-6 md:grid-cols-12 md:items-center md:gap-8 lg:gap-10">
				<section className="min-w-0 md:col-span-7">
					<h2 className="rb-label mb-3 text-center">Hasil Foto</h2>

					<div className="mx-auto w-full max-w-[340px] border-[5px] border-rb-black bg-rb-white p-2 sm:max-w-[380px] md:max-w-[min(100%,calc(76dvh*2/3))]">
						<FramePreview
							frame={frame}
							photos={photos}
							filterMode={filter}
						/>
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
					) : exportStatus === 'success' ? (
						<p
							role="status"
							aria-live="polite"
							className="mt-3 border-2 border-rb-success bg-rb-white px-3 py-2 font-mono text-xs font-bold break-all text-rb-success"
						>
							Mengunduh foto: {lastFilename}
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
