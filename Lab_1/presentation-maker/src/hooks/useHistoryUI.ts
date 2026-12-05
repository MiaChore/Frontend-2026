import { useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '../store/hooks.js';
import { undo, redo } from '../store/slices/historySlice.js';
import { getCanUndo, getCanRedo, getIsPreviewMode } from '../store/slices/selectors.js';

type HistoryUI = {
	canUndo: boolean;
	canRedo: boolean;
	onUndo: () => void;
	onRedo: () => void;
};

function useHistoryUI(): HistoryUI {
	const dispatch = useAppDispatch();
	const canUndo = useSelector(getCanUndo);
	const canRedo = useSelector(getCanRedo);
	const isPreviewMode = useSelector(getIsPreviewMode);
	const onUndo = useCallback(() => { dispatch(undo()); }, [dispatch]);
	const onRedo = useCallback(() => { dispatch(redo()); }, [dispatch]);

	useEffect(() => {

		function handleKeyDown(event: KeyboardEvent): void {
			if (event.defaultPrevented || event.isComposing || !event.ctrlKey
				|| event.altKey || event.shiftKey || isPreviewMode) return;

			if (event.code === 'KeyZ') {
				event.preventDefault();
				onUndo();
			} else if (event.code === 'KeyY') {
				event.preventDefault();
				onRedo();
			}
		}

		document.addEventListener('keydown', handleKeyDown);

		return () => {

			document.removeEventListener('keydown', handleKeyDown);
		};
	}, [isPreviewMode, onUndo, onRedo]);

	return { canUndo, canRedo, onUndo, onRedo };
}

export { useHistoryUI };
