import { useSelector } from 'react-redux';
import { getActiveSlideId } from '../../store/slices/selectors.js';
// Пример: использование useDispatch для удаления и переключения слайдов
// src/components/SlideList.tsx
import { useLayoutEffect, useRef, useState } from 'react';
import type { Presentation } from '../../types/presentation.js';
import { useAppDispatch } from '../../store/hooks.js';
import { addSlide, setActiveSlide, removeSlides, moveSlide, updateSlideName } from '../../store/slices/presentationSlice.js';
import { SlidePreview } from '../SlidePreview/SlidePreview.js';
import styles from './SlideList.module.css';

type SlideListProps = { presentation: Presentation };

function SlideList({ presentation }: SlideListProps) {
	const activeSlideId = useSelector(getActiveSlideId);
	const dispatch = useAppDispatch();
	const list = useRef<HTMLElement>(null);
	const adding = useRef(false);
	useLayoutEffect(() => {
		list.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
	}, []);

	useLayoutEffect(() => {
		if (!adding.current || !list.current) return;
		adding.current = false;
		const panel = list.current;
		panel.scrollTo(panel.scrollWidth, panel.scrollHeight);
	}, [presentation.slides.length]);
	const [dragId, setDragId] = useState<string | null>(null);
	const [target, setTarget] = useState<number | null>(null);
	const source = presentation.slides.findIndex(slide => slide.id === dragId);

	function endDrag() {
		setDragId(null);
		setTarget(null);
	}

	function reorder(slideId: string, newIndex: number) {
		if (presentation.slides[newIndex]?.id !== slideId) {
			dispatch(moveSlide({ slideId, newIndex }));
		}
		endDrag();
	}
	return (
		<nav ref={list} className={styles.list} aria-label="Слайды презентации"
			onDragLeave={event => {
				if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setTarget(null);
			}}>
			<h2>Слайды · {presentation.slides.length}</h2>
			{presentation.slides.map((slide, index) => (
				<div key={slide.id} className={styles.row}
					data-drop={target === index && index !== source ? (index < source ? 'before' : 'after') : undefined}
					onDragOver={event => {
						if (source < 0) return;
						event.preventDefault();
						event.dataTransfer.dropEffect = 'move';
						setTarget(index);
					}}
					onDrop={event => {
						if (!dragId || source < 0) return;
						event.preventDefault();
						reorder(dragId, index);
					}}>
					<button type="button" className={`${styles.slide} ${slide.id === activeSlideId ? styles.active : ''}`}
						draggable={presentation.slides.length > 1}
						data-dragging={slide.id === dragId}
						onDragStart={event => {
							event.dataTransfer.effectAllowed = 'move';
							event.dataTransfer.setData('application/x-slide-id', slide.id);
							setDragId(slide.id);
						}}
						onDragEnd={endDrag}
						aria-current={slide.id === activeSlideId ? 'true' : undefined}
						onClick={() => dispatch(setActiveSlide(slide.id))}
						onContextMenu={(event) => {
							event.preventDefault();
							dispatch(removeSlides({ slideIds: [slide.id] }));
						}}>
						<SlidePreview slide={slide} />
					</button>
					<label className={styles.slideLabel}>
						<span aria-hidden="true">{index + 1}</span>
						<input key={slide.name} defaultValue={slide.name} aria-label={`Название слайда ${index + 1}`}
							title={slide.name} placeholder="Без названия"
							onFocus={event => {
								if (slide.id !== activeSlideId) dispatch(setActiveSlide(slide.id));
								event.currentTarget.select();
							}}
							onKeyDown={event => {
								event.stopPropagation();
								if (event.nativeEvent.isComposing) return;
								if (event.key === 'Escape') event.currentTarget.value = slide.name;
								if (event.key === 'Enter' || event.key === 'Escape') event.currentTarget.blur();
							}}
							onBlur={event => {
								const name = event.currentTarget.value.trim() || slide.name;
								event.currentTarget.value = name;
								if (name !== slide.name) dispatch(updateSlideName({ slideId: slide.id, name }));
							}} />
					</label>
				</div>
			))}
			{presentation.slides.length === 0 && <p>Слайдов пока нет.</p>}
			<button type="button" className={styles.add} aria-label="Добавить слайд" title="Добавить слайд"
				onClick={() => {
					adding.current = true;
					dispatch(addSlide({}));
				}}>
				<svg width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden="true">
					<path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
				</svg>
			</button>
		</nav>
	);
}

export { SlideList };
