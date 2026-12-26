// src/components/ExportButton.tsx
import { useAppDispatch } from '../../store/hooks.js';
import { setToast } from '../../store/slices/uiSlice.js';
import { validatePresentation } from '../../utils/validate.js';
import type { Presentation } from '../../schemas/presentation.js';
import { Button } from '../Button/Button.js';

export default function ExportButton({ presentation }: { presentation: Presentation }) {
	const dispatch = useAppDispatch();
	function handleExport() {
		// Валидация перед экспортом — на случай, если в state есть невалидные данные
		const validation = validatePresentation(presentation);
		if (!validation.ok) {
			dispatch(setToast({ message: 'Экспорт невозможен:\n' + validation.errors.join('\n'), type: 'error' }));
			return;
		}
		try {
			const jsonString = JSON.stringify(presentation, null, 2);
			const blob = new Blob([jsonString], { type: 'application/json' });
			const url = URL.createObjectURL(blob);
			const link = document.createElement('a');
			link.href = url;
			link.download = presentation.name + '.json';
			document.body.appendChild(link);
			link.click();
			link.remove();
			URL.revokeObjectURL(url);
			dispatch(setToast({ message: 'Презентация сохранена в файл', type: 'success' }));
		} catch {
			dispatch(setToast({ message: 'Ошибка при сохранении файла', type: 'error' }));
		}
	}
	return <Button text="Скачать JSON" onClick={handleExport} />;
}
