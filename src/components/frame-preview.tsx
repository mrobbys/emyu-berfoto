import type { FilterMode, FrameConfig, PhotoPair } from '../types/photobooth';

export interface FramePreviewProps {
	frame: FrameConfig;
	photos?: PhotoPair;
	filterMode?: FilterMode;
	imageVariant?: 'full' | 'preview';
	className?: string;
}

export const FramePreview = ({
	frame,
	photos,
	filterMode = 'normal',
	imageVariant = 'full',
	className,
}: FramePreviewProps) => {
	const overlaySrc =
		imageVariant === 'preview' ? (frame.previewImageUrl ?? frame.imageUrl) : frame.imageUrl;
	return (
		<div
			className={
				className
					? `relative aspect-[2/3] w-full overflow-hidden bg-rb-surface-base select-none ${className}`
					: 'relative aspect-[2/3] w-full overflow-hidden bg-rb-surface-base select-none'
			}
		>
			{frame.slots.map((slot, index) => {
				const photoSrc = photos?.[index] ?? null;

				return (
					<div
						key={index}
						style={{
							left: `${(slot.x / frame.nativeWidth) * 100}%`,
							top: `${(slot.y / frame.nativeHeight) * 100}%`,
							width: `${(slot.width / frame.nativeWidth) * 100}%`,
							height: `${(slot.height / frame.nativeHeight) * 100}%`,
						}}
						className="absolute z-[1] flex items-center justify-center overflow-hidden bg-rb-surface-sunken"
					>
						{photoSrc ? (
							<img
								src={photoSrc}
								alt={`${frame.name} pose ${index + 1}`}
								width={slot.width}
								height={slot.height}
								className={
									filterMode === 'bw'
										? 'h-full w-full object-cover contrast-[1.08] grayscale'
										: 'h-full w-full object-cover'
								}
							/>
						) : (
							<span className="font-mono text-xs font-bold tracking-wider text-rb-content-secondary uppercase sm:text-sm">
								POSE {index + 1}
							</span>
						)}
					</div>
				);
			})}

			{/* Let pointer events pass through the PNG overlay to the underlying radio label. */}
			<img
				src={overlaySrc}
				alt={frame.name}
				width={frame.nativeWidth}
				height={frame.nativeHeight}
				className="pointer-events-none relative z-[2] block h-full w-full object-cover"
			/>
		</div>
	);
};
