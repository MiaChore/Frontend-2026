// src/hooks/useAutoSave.ts
import { useEffect } from 'react';
import type { Presentation } from '../schemas/presentation.js';

export default function useAutoSave(presentation: Presentation, dirty: boolean, saving: boolean, save: () => Promise<boolean>) {
	// Debounce-сохранение
	useEffect(() => {
		if (!dirty) return;
		const timer = window.setTimeout(save, 2000);
		return () => clearTimeout(timer);
	}, [presentation, dirty, save]);

	useEffect(() => {
		function warn(event: BeforeUnloadEvent) {
			if (!dirty && !saving && !(document.activeElement instanceof HTMLTextAreaElement)) return;
			event.preventDefault();
			event.returnValue = true;
		}
		window.addEventListener('beforeunload', warn);
		return () => window.removeEventListener('beforeunload', warn);
	}, [dirty, saving]);
}
