// src/components/ImportButton.tsx
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../../store/hooks.js';
import { validatePresentation } from '../../utils/validate.js';
import { setToast } from '../../store/slices/uiSlice.js';
import { createPresentationAsync } from '../../store/slices/serverSlice.js';
import { importImage } from '../../services/storage.js';
import { Button } from '../Button/Button.js';

export default function ImportButton({ beforeImport }: { beforeImport?: () => Promise<boolean> }) {
	const dispatch = useAppDispatch();
	const navigate = useNavigate();
	const fileInputRef = useRef<HTMLInputElement>(null);
	const [loading, setLoading] = useState(false);

	async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
		const file = event.target.files?.[0];
		if (!file) return;
		setLoading(true);
		try {
			const text = await file.text();
			// 1. Парсинг JSON
			let parsed: unknown;
			try {
				parsed = JSON.parse(text);
			} catch {
				dispatch(setToast({ message: 'Файл не является валидным JSON', type: 'error' }));
				return;
			}
			// 2. Валидация по Zod-схеме
			const validation = validatePresentation(parsed);
			if (!validation.ok) {
				dispatch(setToast({ message: 'Невалидная структура:\n' + validation.errors.join('\n'), type: 'error' }));
				return;
			}
			if (beforeImport && !await beforeImport()) return;
			// 3. Безопасная загрузка в Redux (тип гарантирован схемой)
			for (const slide of validation.data.slides) {
				if (slide.background.type === 'image') {
					slide.background.imageUrl = await importImage(slide.background.imageUrl);
				}
				for (const object of slide.objects) {
					if (object.type === 'image') object.imageUrl = await importImage(object.imageUrl);
				}
			}
			const created = await dispatch(createPresentationAsync(validation.data)).unwrap();
			navigate('/editor/' + created.id);
			dispatch(setToast({ message: 'Загружено: ' + created.name, type: 'success' }));
		} catch {
			dispatch(setToast({ message: 'Ошибка при загрузке файла', type: 'error' }));
		} finally {
			// Сбрасываем input, чтобы можно было выбрать тот же файл повторно
			if (fileInputRef.current) fileInputRef.current.value = '';
			setLoading(false);
		}
	}

	return <>
		<input ref={fileInputRef} type="file" accept=".json" onChange={handleFileChange} hidden />
		<Button text={loading ? 'Загрузка…' : 'Загрузить JSON'} onClick={() => !loading && fileInputRef.current?.click()} />
	</>;
}
