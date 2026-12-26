import styles from './TextInput.module.css';

type TextInputProps = {
	value?: string;
	placeholder?: string;
	type?: 'text' | 'color' | 'number';
	onChange?: (value: string) => void;
	onClick?: () => void;
	className?: string;
};

function TextInput({ value, placeholder, type = 'text', onChange, onClick, className = '' }: TextInputProps) {
	return <input className={`${styles.input} ${className}`} type={type} value={value}
		placeholder={placeholder} aria-label={placeholder} onClick={onClick}
		readOnly={value !== undefined && !onChange} onChange={(event) => onChange?.(event.target.value)} />;
}

export { TextInput };
