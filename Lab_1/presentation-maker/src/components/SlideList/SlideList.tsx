// Пример: использование useDispatch для удаления и переключения слайдов
// src/components/SlideList.tsx
import { useRef, useState } from 'react';
import type { Presentation } from '../../types/presentation.js';
import { useAppDispatch } from '../../store/hooks.js';
import { addSlide, setActiveSlide, removeSlides, moveSlide } from '../../store/slices/presentationSlice.js';
import { Button } from '../Button/Button.js';
import buttons from '../Button/Button.module.css';
import { SlidePreview } from '../SlidePreview/SlidePreview.js';
import styles from './SlideList.module.css';

type SlideListProps = { presentation: Presentation };

function SlideList({ presentation }: SlideListProps) {
	const dispatch = useAppDispatch();
	const dialog = useRef<HTMLDialogElement>(null);
	const [pendingId, setPendingId] = useState<string | null>(null);
	const pendingSlide = presentation.slides.find((slide) => slide.id === pendingId);
	return (
		<nav className={styles.list} aria-label="Слайды презентации">
			<h2>Слайды · {presentation.slides.length}</h2>
			{presentation.slides.map((slide, index) => (
				<div key={slide.id} className={styles.row}>
					<button type="button" className={`${styles.slide} ${slide.id === presentation.activeSlideId ? styles.active : ''}`}
						aria-current={slide.id === presentation.activeSlideId ? 'true' : undefined}
						onClick={() => dispatch(setActiveSlide(slide.id))}
						onContextMenu={(event) => {
							event.preventDefault();
							event.currentTarget.focus();
							setPendingId(slide.id);
							dialog.current?.showModal();
						}}>
						<SlidePreview slide={slide} />
						<span className={styles.slideLabel}>{index + 1}. {slide.name}</span>
					</button>
					{slide.id === presentation.activeSlideId && (
						<div className={styles.arrows}>
							<button type="button" className={buttons.button} aria-label="Переместить слайд вверх" title="Переместить слайд вверх"
								disabled={index === 0} onClick={() => dispatch(moveSlide({ slideId: slide.id, newIndex: index - 1 }))}>↑</button>
							<button type="button" className={buttons.button} aria-label="Переместить слайд вниз" title="Переместить слайд вниз"
								disabled={index === presentation.slides.length - 1} onClick={() => dispatch(moveSlide({ slideId: slide.id, newIndex: index + 1 }))}>↓</button>
						</div>
					)}
				</div>
			))}
			{presentation.slides.length === 0 && <p>Слайдов пока нет.</p>}
			<p className={styles.hint}>Правый клик по слайду — удалить</p>
			<Button text="Добавить слайд" onClick={() => dispatch(addSlide({}))} />
			<dialog ref={dialog} className={styles.dialog} aria-labelledby="delete-slide-title"
				aria-describedby="delete-slide-description" onClose={() => setPendingId(null)}
				onKeyDown={(event) => event.stopPropagation()}>
				<h2 id="delete-slide-title">Удалить слайд?</h2>
				<p id="delete-slide-description">Слайд «{pendingSlide?.name}» будет удалён из презентации.</p>
				<form method="dialog" className={styles.actions}>
					<button type="submit" className={buttons.button} autoFocus>Отмена</button>
					<button type="button" className={buttons.button} onClick={() => {
						dialog.current?.close();
						if (pendingSlide) dispatch(removeSlides({ slideIds: [pendingSlide.id] }));
					}}>Удалить</button>
				</form>
			</dialog>
		</nav>
	);
}

export { SlideList };
