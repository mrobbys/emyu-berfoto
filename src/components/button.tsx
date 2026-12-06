import type { ComponentPropsWithoutRef } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ComponentPropsWithoutRef<'button'> {
	variant?: ButtonVariant;
	size?: ButtonSize;
}

const VARIANT_CLASS: Record<ButtonVariant, string> = {
	primary: 'rb-btn-primary',
	secondary: 'rb-btn-secondary',
	ghost: 'rb-btn-ghost',
	destructive: 'rb-btn-destructive',
};

const SIZE_CLASS: Record<ButtonSize, string> = {
	sm: 'rb-btn-sm',
	md: 'rb-btn-md',
	lg: 'rb-btn-lg',
};

export const Button = ({
	variant = 'secondary',
	size = 'md',
	type = 'button',
	className,
	...props
}: ButtonProps) => {
	const classes = ['rb-btn', VARIANT_CLASS[variant], SIZE_CLASS[size], className]
		.filter(Boolean)
		.join(' ');

	return (
		<button
			type={type}
			className={classes}
			{...props}
		/>
	);
};
