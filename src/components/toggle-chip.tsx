import type { ComponentPropsWithoutRef } from 'react';

export interface ToggleChipProps extends Omit<ComponentPropsWithoutRef<'button'>, 'aria-pressed'> {
	active: boolean;
}

export const ToggleChip = ({ active, type = 'button', className, ...props }: ToggleChipProps) => {
	const classes = className ? `rb-chip ${className}` : 'rb-chip';

	return (
		<button
			type={type}
			data-active={active ? 'true' : 'false'}
			aria-pressed={active}
			className={classes}
			{...props}
		/>
	);
};
