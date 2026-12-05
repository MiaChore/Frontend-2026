import type { ReactNode } from 'react';
import styles from './Button.module.css';

type ButtonProps = {
	text: string;
	icon?: ReactNode;
	iconOnly?: boolean;
	onClick: () => void;
	className?: string;
};

function Button({ text, icon, iconOnly, onClick, className = '' }: ButtonProps) {
	return <button type="button" className={`${styles.button} ${className}`}
		aria-label={iconOnly ? text : undefined} title={iconOnly ? text : undefined}
		onClick={onClick}>{icon}{!iconOnly && text}</button>;
}

export { Button };
