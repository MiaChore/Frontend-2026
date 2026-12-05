// Пример: использование useSelector и useAppDispatch
// src/components/App.tsx
import { useSelector } from 'react-redux';
import { getPresentation, getIsPreviewMode } from '../../store/slices/selectors.js';
import { setPreviewMode } from '../../store/slices/presentationSlice.js';
import { useAppDispatch } from '../../store/hooks.js';
import { useHistoryUI } from '../../hooks/useHistoryUI.js';
import { Toolbar } from '../Toolbar/Toolbar.js';
import { SlideList } from '../SlideList/SlideList.js';
import { Workspace } from '../Workspace/Workspace.js';
import { PreviewOverlay } from '../PreviewOverlay/PreviewOverlay.js';
import styles from './App.module.css';

function App() {
	const presentation = useSelector(getPresentation);
	const isPreviewMode = useSelector(getIsPreviewMode);
	const dispatch = useAppDispatch();
	const { canUndo, canRedo, onUndo, onRedo } = useHistoryUI();
	if (!presentation) return <div>Загрузка...</div>;
	if (isPreviewMode) {
		return <PreviewOverlay presentation={presentation} onClose={() => dispatch(setPreviewMode(false))} />;
	}

	return (
		<div className={styles.app}>
			<Toolbar presentation={presentation} canUndo={canUndo} canRedo={canRedo}
				onUndo={onUndo} onRedo={onRedo} />
			<div className={styles.main}>
				<SlideList presentation={presentation} />
				<Workspace presentation={presentation} />
			</div>
		</div>
	);
}

export { App };
