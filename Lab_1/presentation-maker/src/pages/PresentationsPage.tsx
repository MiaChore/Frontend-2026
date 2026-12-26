// src/pages/PresentationsPage.tsx
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { Presentation } from '../schemas/presentation.js';
import SlideThumbnail from '../components/SlideThumbnail/SlideThumbnail.js';
import ImportButton from '../components/ImportButton/ImportButton.js';
import { Button, buttonProps } from '../components/Button/Button.js';
import { logout } from '../services/auth.js';
import { useAppDispatch } from '../store/hooks.js';
import { fetchPresentations, removePresentationAsync } from '../store/slices/serverSlice.js';
import { clearHistory } from '../store/slices/historySlice.js';
import { setToast } from '../store/slices/uiSlice.js';
import styles from './Pages.module.css';
import { getLastSlide, rememberSlide } from '../services/lastSlide.js';

export default function PresentationsPage() {
	const [presentations, setPresentations] = useState<Presentation[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const dispatch = useAppDispatch();
	const navigate = useNavigate();

	useEffect(() => {
		dispatch(fetchPresentations()).unwrap().then(setPresentations)
			.catch(err => setError(err.message)).finally(() => setLoading(false));
	}, [dispatch]);

	async function handleDelete(id: string) {
		setLoading(true);
		try {
			await dispatch(removePresentationAsync(id)).unwrap();
			setPresentations(prev => prev.filter(p => p.id !== id));
			dispatch(clearHistory());
			rememberSlide(id, null);
			dispatch(setToast({ message: 'Презентация удалена', type: 'success' }));
		} catch {
			dispatch(setToast({ message: 'Не удалось удалить презентацию', type: 'error' }));
		} finally {
			setLoading(false);
		}
	}

	return <main className={styles.library}>
		<header className={styles.actions}>
			<h1>Мои презентации</h1>
			<Link {...buttonProps} to="/editor">Создать новую</Link>
			<ImportButton />
			<Button text="Выйти" onClick={() => {
				logout();
				dispatch(clearHistory());
				navigate('/login', { replace: true });
			}} />
		</header>
		{loading ? <p>Загрузка…</p> : error ? <p role="alert">{error}</p> :
			<ul className={styles.cards}>
				{presentations.map(p => {
					const slide = getLastSlide(p);
					return <li key={p.id} className={styles.card}>
						{/* Превью активного слайда */}
						{slide && <SlideThumbnail slide={slide}
							remaining={p.slides.length - 1} />}
						<Link className={styles.name} to={'/editor/' + p.id}>{p.name}</Link>
						<Link {...buttonProps} className={`${buttonProps.className} ${styles.viewButton}`} to={'/view/' + p.id}>Просмотр</Link>
						<Button text="Удалить" onClick={() => handleDelete(p.id)} />
					</li>;
				})}
			</ul>}
		{!loading && !error && !presentations.length && <p>У вас пока нет презентаций.</p>}
	</main>;
}
