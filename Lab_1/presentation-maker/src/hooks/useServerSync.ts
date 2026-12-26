// src/hooks/useServerSync.ts
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useBlocker } from 'react-router-dom';
import { store, type RootState } from '../store/index.js';
import { useAppDispatch } from '../store/hooks.js';
import { savePresentationAsync } from '../store/slices/serverSlice.js';
import { pushHistory } from '../store/slices/historySlice.js';
import { setToast } from '../store/slices/uiSlice.js';
import type { Presentation } from '../schemas/presentation.js';
import useAutoSave from './useAutoSave.js';

export default function useServerSync(presentation: Presentation) {
	const dispatch = useAppDispatch();
	const initial = useRef(presentation);
	const saved = useSelector((state: RootState) => state.history.saved) ?? initial.current;
	const uploading = useSelector((state: RootState) => state.ui.uploads > 0);
	const [saving, setSaving] = useState(false);
	const [showSaved, setShowSaved] = useState(false);
	const [error, setError] = useState('');
	const pending = useRef<Promise<boolean> | null>(null);
	const save = useCallback(async (): Promise<boolean> => {
		while (pending.current) {
			if (!await pending.current) return false;
		}
		const state = store.getState();
		const current = state.presentation.presentation;
		if (!current || current.id !== initial.current.id) return false;
		if (current === (state.history.saved ?? initial.current)) return true;
		setSaving(true);
		setError('');
		const operation = dispatch(savePresentationAsync(current)).unwrap().then(() => {
			// После успешного сохранения — добавляем в историю
			dispatch(pushHistory(current));
			const latest = store.getState();
			setShowSaved(latest.presentation.presentation === current && !latest.ui.uploads);
			return true;
		}).catch(err => {
			setError(err.message);
			dispatch(setToast({ message: 'Ошибка сохранения: ' + err.message, type: 'error' }));
			return false;
		}).finally(() => {
			pending.current = null;
			setSaving(false);
		});
		pending.current = operation;
		return operation;
	}, [dispatch]);

	const dirty = presentation !== saved;
	useEffect(() => {
		if (!showSaved) return;
		if (dirty || uploading) {
			setShowSaved(false);
			return;
		}
		const timer = window.setTimeout(() => setShowSaved(false), 3000);
		return () => window.clearTimeout(timer);
	}, [showSaved, dirty, uploading]);
	const blocker = useBlocker(() => uploading || dirty || !!pending.current || document.activeElement instanceof HTMLTextAreaElement);
	useAutoSave(presentation, dirty, saving || uploading, save);

	useEffect(() => {
		if (blocker.state !== 'blocked' || uploading) return;
		let cancelled = false;
		async function finish() {
			if (document.activeElement instanceof HTMLTextAreaElement) document.activeElement.blur();
			while (!cancelled) {
				const success = await save();
				if (cancelled || blocker.state !== 'blocked') return;
				if (!success) {
					blocker.reset();
					return;
				}
				const state = store.getState();
				if (state.ui.uploads) return;
				if (state.presentation.presentation === (state.history.saved ?? initial.current)) {
					blocker.proceed();
					return;
				}
			}
		}
		void finish();
		return () => { cancelled = true; };
	}, [blocker, save, uploading]);

	const status = uploading ? 'Загрузка изображения…' : saving ? 'Сохранение…' : dirty ? 'Не сохранено' : '';
	return { save, error: dirty ? error : '', status, showSaved: showSaved && !status };
}
