import { useAppDispatch } from '../../store/hooks.js';
import { addImageObject, setSlideBackgroundImage } from '../../store/slices/presentationSlice.js';
import { useCallback, useRef } from 'react';
import type { ChangeEvent } from 'react';
import { Button } from '../Button/Button.js';
import styles from './ImageUploadButton.module.css';

type ImageUploadButtonProps = {
	slideId: string | null;
	mode?: 'object' | 'background';
};

function ImageUploadButton({ slideId, mode = 'object' }: ImageUploadButtonProps) {
	const dispatch = useAppDispatch();
	const inputRef = useRef<HTMLInputElement>(null);

	const handleFileChange = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
		const file = event.currentTarget.files?.[0];
		event.currentTarget.value = '';
		if (!file || !slideId) return;

		if (!file.type.startsWith('image/')) {
			window.alert('Выберите файл изображения.');
			return;
		}

		const reader = new FileReader();
		reader.onerror = () => window.alert('Не удалось прочитать изображение. Попробуйте другой файл.');
		reader.onload = () => {
			const imageUrl = reader.result;
			if (typeof imageUrl !== 'string') return;

			if (mode === 'background') {
				dispatch(setSlideBackgroundImage({ slideId, imageUrl }));
			} else {
				dispatch(addImageObject({ slideId, imageUrl, x: 200, y: 150, width: 300, height: 200 }));
			}
		};
		reader.readAsDataURL(file);
	}, [slideId, mode, dispatch]);

	return (
		<span className={styles.control}>
			<Button icon={mode === 'object' && (
				<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
					strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
					<path d="m8 13 7-7a3 3 0 0 1 4.2 4.2l-9 9a5 5 0 0 1-7.1-7.1l9-9M7 15l8-8" />
				</svg>
			)} text={mode === 'background' ? 'Добавить фоновое изображение' : 'Добавить изображение'} onClick={() => {
				if (slideId) inputRef.current?.click();
			}} />
			<input ref={inputRef} type="file" accept="image/*" hidden
				aria-label={mode === 'background' ? 'Выбор фонового изображения' : 'Выбор изображения'} onChange={handleFileChange} />
		</span>
	);
}

export { ImageUploadButton };
