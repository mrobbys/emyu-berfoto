import type { ReactNode } from 'react';
import { AppHeader } from './app-header';

export interface ScreenLayoutProps {
	title: string;
	subtitle?: string;
	titlePosition?: 'left' | 'right';
	headerLeft?: ReactNode;
	headerRight?: ReactNode;
	mainClassName?: string;
	afterMain?: ReactNode;
	children: ReactNode;
}

export const ScreenLayout = ({
	title,
	subtitle,
	titlePosition,
	headerLeft,
	headerRight,
	mainClassName,
	afterMain,
	children,
}: ScreenLayoutProps) => {
	return (
		<div className="flex min-h-dvh flex-col overflow-x-clip bg-rb-surface-base text-rb-content-primary">
			<AppHeader
				title={title}
				subtitle={subtitle}
				titlePosition={titlePosition}
				left={headerLeft}
				right={headerRight}
			/>

			<main
				className={
					mainClassName ? `flex flex-1 px-4 sm:px-6 ${mainClassName}` : 'flex flex-1 px-4 sm:px-6'
				}
			>
				{children}
			</main>

			{afterMain ?? null}
		</div>
	);
};
