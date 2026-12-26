import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { getActiveSlideId } from '../../store/slices/selectors.js';
import { useAppDispatch } from '../../store/hooks.js';
import { updateTextContent } from '../../store/slices/presentationSlice.js';
import type { Presentation } from '../../types/presentation.js';
import { useObjectSelection } from '../../hooks/useObjectSelection.js';
import { useObjectDrag } from '../../hooks/useObjectDrag.js';
import { useObjectResize } from '../../hooks/useObjectResize.js';
import { useSlideGesture } from '../../hooks/useSlideGesture.js';
import { SlidePreview } from '../SlidePreview/SlidePreview.js';
import { SlideProperties } from '../SlideProperties/SlideProperties.js';
import styles from './Workspace.module.css';

type WorkspaceProps = { presentation: Presentation };

function Workspace({ presentation }: WorkspaceProps) {
	const activeSlideId = useSelector(getActiveSlideId);
	const dispatch = useAppDispatch();
	const slide = presentation.slides.find((item) => item.id === activeSlideId);
	const { begin, cancel, ignoreClick } = useSlideGesture(activeSlideId);
	const { selectedObjectIds, selectObject, clearSelection } = useObjectSelection(slide, ignoreClick, cancel);
	const startDrag = useObjectDrag(slide, selectedObjectIds, begin);
	const startResize = useObjectResize(slide, selectedObjectIds, begin);

	const changeText = useCallback((objectId: string, content: string) => {
		if (activeSlideId) dispatch(updateTextContent({ slideId: activeSlideId, objectId, content }));
	}, [activeSlideId, dispatch]);

	if (!slide) {
		return <main className={styles.empty}>Добавьте или выберите слайд.</main>;
	}

	return (
		<main className={styles.workspace}>
			<section className={styles.canvas} aria-label="Рабочая область">
				<SlidePreview slide={slide} selectedObjectIds={selectedObjectIds}
					onObjectClick={selectObject} onObjectMouseDown={startDrag}
					onObjectResizeStart={startResize}
					onTextChange={changeText}
					onBackgroundClick={clearSelection} />
			</section>
			<SlideProperties slide={slide}
				hasSelectedObjects={slide.objects.some((object) => selectedObjectIds.includes(object.id))}
				selectedObject={selectedObjectIds.length === 1
					? slide.objects.find((object) => object.id === selectedObjectIds[0])
					: undefined} />
		</main>
	);
}

export { Workspace };
