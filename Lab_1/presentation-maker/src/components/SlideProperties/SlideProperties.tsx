import { useRef } from 'react';
import { nanoid } from '@reduxjs/toolkit';
import { useAppDispatch } from '../../store/hooks.js';
import { addTextObject, clearSlideBackground, setSlideBackgroundColor } from '../../store/slices/presentationSlice.js';
import type { Slide } from '../../types/slide.js';
import type { SlideObject } from '../../types/object.js';
import { TextInput } from '../TextInput/TextInput.js';
import { Button } from '../Button/Button.js';
import { TextStylePanel } from '../TextStylePanel/TextStylePanel.js';
import { ImageUploadButton } from '../ImageUploadButton/ImageUploadButton.js';
import styles from './SlideProperties.module.css';

type SlidePropertiesProps = {
	slide: Slide;
	selectedObject?: SlideObject;
	hasSelectedObjects: boolean;
};

function SlideProperties({ slide, selectedObject, hasSelectedObjects }: SlidePropertiesProps) {
	const dispatch = useAppDispatch();
	const colorGesture = useRef<string | undefined>(undefined);

	function addText(): void {
		dispatch(addTextObject({
			slideId: slide.id,
			content: 'Текст', x: 50, y: 50, width: 400, height: 100,
			fontFamily: 'Arial', fontSize: 24, fontColor: '#000000',
		}));
	}

	return (
		<aside className={styles.properties} aria-label="Свойства слайда">
			<h2>Свойства слайда</h2>
			{selectedObject?.type === 'text' && <TextStylePanel key={selectedObject.id} object={selectedObject} slideId={slide.id} />}
			{!hasSelectedObjects && (
				<section className={styles.backgroundPanel} aria-label="Фон слайда">
					<h3>Фон слайда</h3>
					{slide.background.type !== 'image' ? (
						<>
							<label className={styles.field}>
								Цвет фона
								<TextInput type="color" value={slide.background.type === 'color' ? slide.background.color : '#ffffff'}
									onClick={() => { colorGesture.current = nanoid(); }}
									onChange={(color) => dispatch(setSlideBackgroundColor({
										slideId: slide.id, color, gesture: colorGesture.current,
									}))} />
							</label>
							<ImageUploadButton slideId={slide.id} mode="background" />
						</>
					) : <Button text="Убрать фон" onClick={() => dispatch(clearSlideBackground({ slideId: slide.id }))} />}
				</section>
			)}
			<Button text="Добавить надпись" onClick={addText} />
			<ImageUploadButton slideId={slide.id} />
		</aside>
	);
}

export { SlideProperties };
