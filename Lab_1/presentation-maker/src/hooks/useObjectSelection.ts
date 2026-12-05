import { useCallback, useEffect, useState } from 'react';
import type { RefObject } from 'react';
import type { Slide } from '../types/slide.js';
import { useAppDispatch } from '../store/hooks.js';
import { removeSelectedObjects } from '../store/slices/presentationSlice.js';

function useObjectSelection(slide: Slide | undefined, ignoreClick: RefObject<boolean>, cancel: () => void) {
	const dispatch = useAppDispatch();
	const [ids, setIds] = useState<string[]>([]);
	const slideId = slide?.id;
	const objects = slide?.objects;

	useEffect(() => { setIds([]); }, [slideId]);
	useEffect(() => {
		setIds((selected) => {
			const remaining = selected.filter((id) => objects?.some((object) => object.id === id));
			return remaining.length === selected.length ? selected : remaining;
		});
	}, [objects]);

	const selectObject = useCallback((id: string, shift: boolean) => {
		if (ignoreClick.current) return;
		setIds((selected) => {
			if (!shift) return [id];
			return selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id];
		});
	}, [ignoreClick]);

	const clearSelection = useCallback(() => {
		if (!ignoreClick.current) setIds([]);
	}, [ignoreClick]);

	useEffect(() => {
		function keyDown(event: KeyboardEvent) {
			if (event.ctrlKey && (event.code === 'KeyZ' || event.code === 'KeyY')) {
				cancel();
				return;
			}
			if (!slideId || !ids.length || (event.key !== 'Delete' && event.key !== 'Backspace')) return;
			if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
			event.preventDefault();
			cancel();
			dispatch(removeSelectedObjects({ slideId, ids }));
			setIds([]);
		}
		document.addEventListener('keydown', keyDown);
		return () => document.removeEventListener('keydown', keyDown);
	}, [slideId, ids, cancel, dispatch]);

	return { selectedObjectIds: ids, selectObject, clearSelection };
}

export { useObjectSelection };
