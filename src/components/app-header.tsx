import type { ReactNode } from 'react';

export interface AppHeaderProps {
	title: string;
	titlePosition?: 'left' | 'right';
	left?: ReactNode;
	right?: ReactNode;
}

export const AppHeader = ({ title, titlePosition = 'right', left, right }: AppHeaderProps) => {
	const isTitleLeft = titlePosition === 'left';
	const heading = (
		<h1
			className={
				isTitleLeft
					? 'font-display text-lg leading-none tracking-tight sm:text-2xl md:text-3xl'
					: 'ml-auto text-right font-display text-lg leading-none tracking-tight sm:text-2xl md:text-3xl'
			}
		>
			{title}
		</h1>
	);

	return (
		<header className="sticky top-0 z-20 border-b-[3px] border-rb-black bg-rb-surface-base px-4 py-3 md:px-8 md:py-4">
			<div className="flex min-h-12 items-center justify-between gap-3">
				{isTitleLeft ? heading : (left ?? null)}
				{isTitleLeft ? (right ?? null) : heading}
			</div>
		</header>
	);
};
