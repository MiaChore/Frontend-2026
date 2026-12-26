import type { PointerEvent, ReactNode } from 'react';
import styles from './Button.module.css';

function followPointer(event: PointerEvent<HTMLElement>) {
	const button = event.currentTarget;
	if (event.pointerType === 'touch' || button.matches(':disabled')) return;

	const rect = button.getBoundingClientRect();
	const x = (event.clientX - rect.left) / rect.width;
	const y = (event.clientY - rect.top) / rect.height;
	const dx = 2 * x - 1;
	const dy = 2 * y - 1;
	button.style.setProperty('--light-x', x * 100 + '%');
	button.style.setProperty('--light-y', y * 100 + '%');
	button.style.setProperty('--pull-x', dx * Math.abs(dx) * Math.min(5, rect.width * 0.045) + 'px');
	button.style.setProperty('--pull-y', dy * Math.abs(dy) * Math.min(3, rect.height * 0.07) + 'px');
}

const buttonProps = {
	className: styles.button,
	onPointerEnter: followPointer,
	onPointerMove: followPointer,
};

type ButtonProps = {
	text: string;
	icon?: ReactNode;
	iconOnly?: boolean;
	onClick: () => void;
	className?: string;
};

function Button({ text, icon, iconOnly, onClick, className = '' }: ButtonProps) {
	return <button type="button" {...buttonProps} className={`${styles.button} ${className}`}
		aria-label={iconOnly ? text : undefined} title={iconOnly ? text : undefined}
		onClick={onClick}>{icon}{!iconOnly && text}</button>;
}

export { Button, buttonProps };
