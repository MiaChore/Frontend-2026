import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LoginSchema, RegisterSchema } from '../schemas/auth.js';
import { login, register } from '../services/auth.js';
import styles from './Pages.module.css';
import { buttonProps } from '../components/Button/Button.js';

export default function AuthForm({ registration = false }: { registration?: boolean }) {
	const navigate = useNavigate();
	const [error, setError] = useState('');
	const [pending, setPending] = useState(false);

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const data = Object.fromEntries(new FormData(event.currentTarget));
		const result = (registration ? RegisterSchema : LoginSchema).safeParse(data);
		if (!result.success) {
			setError(result.error.issues[0].message);
			return;
		}
		setError('');
		setPending(true);
		try {
			const { email, password } = result.data;
			if (registration) await register(email, password, String(data.passwordConfirm));
			else await login(email, password);
			navigate(registration ? '/editor' : '/', { replace: true });
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Ошибка входа');
			setPending(false);
		}
	}

	return <main className={styles.auth}>
		<form className={styles.panel} onSubmit={submit} noValidate>
			<h1>{registration ? 'Регистрация' : 'Вход в редактор'}</h1>
			<label>Электронная почта<input type="email" name="email" autoComplete="email" /></label>
			<label>Пароль<input type="password" name="password" autoComplete={registration ? 'new-password' : 'current-password'} /></label>
			{registration && <label>Повторите пароль<input type="password" name="passwordConfirm" autoComplete="new-password" /></label>}
			{error && <div role="alert">{error}</div>}
			<button {...buttonProps} disabled={pending}>{pending ? 'Загрузка…' : registration ? 'Зарегистрироваться' : 'Войти'}</button>
			<Link to={registration ? '/login' : '/register'}>{registration ? 'Уже есть аккаунт? Войти' : 'Создать аккаунт'}</Link>
		</form>
	</main>;
}
