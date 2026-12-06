export interface FlashOverlayProps {
	active: boolean;
}

export const FlashOverlay = ({ active }: FlashOverlayProps) => {
	if (!active) {
		return null;
	}

	// Hide flash under reduced motion while JS timer still drives capture completion.
	return (
		<div
			aria-hidden="true"
			className="pointer-events-none absolute inset-0 z-20 hidden bg-rb-white motion-safe:block"
		/>
	);
};
