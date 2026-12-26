// src/pages/ViewPage.tsx
import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getPresentation } from '../services/presentation.js';
import type { Presentation } from '../schemas/presentation.js';
import { SlidePreview } from '../components/SlidePreview/SlidePreview.js';
import { buttonProps } from '../components/Button/Button.js';
import styles from './Pages.module.css';

export default function ViewPage() {
	const { id } = useParams();
	const navigate = useNavigate();
	const [presentation, setPresentation] = useState<Presentation | null>(null);
	const [index, setIndex] = useState(0);
	const [error, setError] = useState('');
	useEffect(() => {
		if (!id) return;
		getPresentation(id).then(setPresentation).catch(err => setError(err.message));
	}, [id]);

	// Навигация клавишами
	const count = presentation?.slides.length ?? 0;
	const goNext = useCallback(() => {
		if (count) setIndex(prev => Math.min(prev + 1, count - 1));
	}, [count]);
	const goPrev = useCallback(() => setIndex(prev => Math.max(prev - 1, 0)), []);
	useEffect(() => {
		function handleKeyDown(e: KeyboardEvent) {
			if (e.key === 'ArrowRight' || e.key === ' ') {
				e.preventDefault();
				goNext();
			}
			if (e.key === 'ArrowLeft') goPrev();
			if (e.key === 'Escape') navigate('/');
		}
		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [goNext, goPrev, navigate]);

	const slide = presentation?.slides[index];
	return <main className={styles.view}>
		{/* Название презентации */}
		<strong>{presentation?.name}</strong>
		{/* Текущий слайд */}
		<div className={styles.stage}>{slide ? <SlidePreview slide={slide} /> :
			error || (presentation ? 'Нет слайдов для просмотра' : 'Загрузка…')}</div>
		{/* Навигация */}
		<div className={styles.actions}>
			<button {...buttonProps} onClick={goPrev} disabled={!index}>Назад</button>
			<span>{count ? index + 1 : 0} / {count}</span>
			<button {...buttonProps} onClick={goNext} disabled={index >= count - 1}>Далее</button>
			<button {...buttonProps} onClick={() => navigate('/')}>Закрыть</button>
		</div>
	</main>;
}
