import { ArrowLeft } from 'lucide-react';
import type { FrameConfig } from '../types/photobooth';
import { AppHeader } from './app-header';
import { FramePreview } from './frame-preview';

export interface SelectFrameScreenProps {
	frames: readonly FrameConfig[];
	selectedFrameId: string | null;
	onSelectFrame: (frameId: string) => void;
	onBack: () => void;
	onContinue: () => void;
}

export const SelectFrameScreen = ({
	frames,
	selectedFrameId,
	onSelectFrame,
	onBack,
	onContinue,
}: SelectFrameScreenProps) => {
	return (
		<div className="flex min-h-dvh flex-col overflow-x-clip bg-rb-surface-base text-rb-content-primary">
			<AppHeader
				title="Pilih Frame"
				left={
					<button
						type="button"
						onClick={onBack}
						className="rb-btn rb-btn-secondary rb-btn-md shrink-0"
					>
						<ArrowLeft
							size={18}
							aria-hidden="true"
						/>
						<span>Kembali</span>
					</button>
				}
			/>

			<main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-4 py-6 sm:px-6 md:py-8">
				<div
					role="radiogroup"
					aria-label="Pilih frame foto"
					className="mx-auto grid w-full max-w-sm grid-cols-1 gap-6 md:max-w-2xl md:grid-cols-2 md:gap-8 lg:max-w-3xl lg:gap-10"
				>
					{frames.map((frame) => {
						const isSelected = frame.id === selectedFrameId;

						return (
							<label
								key={frame.id}
								className={
									isSelected
										? // Keep border+padding total at 13px (5+8 vs 3+10) so selection causes zero layout shift.
											'relative block w-full cursor-pointer border-[5px] border-rb-black bg-rb-white p-2 has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-rb-black'
										: 'relative block w-full cursor-pointer border-[3px] border-rb-black bg-rb-white p-[10px] hover:bg-rb-surface-hover has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-rb-black'
								}
							>
								<input
									type="radio"
									name="frame"
									value={frame.id}
									checked={isSelected}
									onChange={() => onSelectFrame(frame.id)}
									aria-label={`Pilih frame ${frame.name}`}
									className="sr-only"
								/>

								{isSelected ? (
									<span className="absolute top-2 left-2 z-[3] bg-rb-black px-2.5 py-1 font-sans text-xs font-bold tracking-wider text-rb-white uppercase">
										TERPILIH
									</span>
								) : null}

								<FramePreview frame={frame} />
							</label>
						);
					})}
				</div>
			</main>

			<div className="sticky bottom-0 z-10 border-t-[3px] border-rb-black bg-rb-surface-base px-4 py-3 md:static md:border-t-0 md:bg-transparent md:px-6 md:pt-0 md:pb-8">
				<button
					type="button"
					onClick={onContinue}
					disabled={selectedFrameId === null}
					className="rb-btn rb-btn-primary rb-btn-lg mx-auto flex w-full max-w-sm"
				>
					Lanjut Ke Sesi Foto
				</button>
			</div>
		</div>
	);
};
