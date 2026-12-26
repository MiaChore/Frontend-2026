// src/pages/EditorPage.tsx
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAppDispatch } from '../store/hooks.js';
import { fetchPresentation, createPresentationAsync } from '../store/slices/serverSlice.js';
import { setPresentation, setPreviewMode, setActiveSlide } from '../store/slices/presentationSlice.js';
import { clearHistory } from '../store/slices/historySlice.js';
import { createPresentation } from '../functions/presentation.js';
import { getPresentation, getIsPreviewMode, getActiveSlideId } from '../store/slices/selectors.js';
import { getLastSlide, rememberSlide } from '../services/lastSlide.js';
import { useHistoryUI } from '../hooks/useHistoryUI.js';
import useServerSync from '../hooks/useServerSync.js';
import { Toolbar } from '../components/Toolbar/Toolbar.js';
import { SlideList } from '../components/SlideList/SlideList.js';
import { Workspace } from '../components/Workspace/Workspace.js';
import { PreviewOverlay } from '../components/PreviewOverlay/PreviewOverlay.js';
import type { Presentation } from '../schemas/presentation.js';
import styles from '../components/App/App.module.css';

function Editor({ presentation }: { presentation: Presentation }) {
	const isPreviewMode = useSelector(getIsPreviewMode);
	const dispatch = useAppDispatch();
	const history = useHistoryUI();
	const sync = useServerSync(presentation);
	const activeSlideId = useSelector(getActiveSlideId);
	useEffect(() => {
		rememberSlide(presentation.id, activeSlideId);
	}, [presentation.id, activeSlideId]);

	if (isPreviewMode) {
		return <PreviewOverlay presentation={presentation} onClose={() => dispatch(setPreviewMode(false))} />;
	}

	return <div className={styles.app}>
		<Toolbar presentation={presentation} {...history} sync={sync} />
		<div className={styles.main}>
			<SlideList presentation={presentation} />
			<Workspace presentation={presentation} />
		</div>
	</div>;
}

export default function EditorPage() {
	const { id } = useParams();
	const navigate = useNavigate();
	const dispatch = useAppDispatch();
	const presentation = useSelector(getPresentation);
	const [loaded, setLoaded] = useState('');
	const [error, setError] = useState('');

	useEffect(() => {
		let active = true;
		setError('');
		async function load() {
			try {
				if (!id) {
					const created = await dispatch(createPresentationAsync(createPresentation('Новая презентация'))).unwrap();
					if (active) {
						dispatch(clearHistory());
						navigate('/editor/' + created.id, { replace: true });
					}
					return;
				}
				// Загружаем презентацию с сервера
				const model = await dispatch(fetchPresentation(id)).unwrap();
				if (!active) return;
				// Загрузка с сервера сбрасывает историю undo/redo
				dispatch(setPresentation(model));
				dispatch(clearHistory());
				const lastSlide = getLastSlide(model);
				if (lastSlide) dispatch(setActiveSlide(lastSlide.id));
				setLoaded(id);
			} catch (err) {
				if (active) setError((err as Error).message);
			}
		}
		void load();
		return () => { active = false; };
	}, [id, dispatch, navigate]);

	if (error) return <p role="alert">{error} <Link to="/">Мои презентации</Link></p>;
	if (!presentation || loaded !== id || presentation.id !== id) return <p>Загрузка…</p>;
	return <Editor key={id} presentation={presentation} />;
}
