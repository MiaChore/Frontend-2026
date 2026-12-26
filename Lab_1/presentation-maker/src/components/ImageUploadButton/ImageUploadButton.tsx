import { useAppDispatch } from '../../store/hooks.js';
import { addImageObject, setSlideBackgroundImage } from '../../store/slices/presentationSlice.js';
import { uploadSlideImage } from '../../services/storage.js';
import { setToast, startUpload, finishUpload } from '../../store/slices/uiSlice.js';
import { useCallback, useRef, useState } from 'react';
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

	const [loading, setLoading] = useState(false);
	const handleFileChange = useCallback(async (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.currentTarget.files?.[0];
		event.currentTarget.value = '';
		if (!file || !slideId) return;
		setLoading(true);
		dispatch(startUpload());
		try {
			const imageUrl = await uploadSlideImage(file);
			if (mode === 'background') {
				dispatch(setSlideBackgroundImage({ slideId, imageUrl }));
			} else {
				dispatch(addImageObject({ slideId, imageUrl, x: 200, y: 150, width: 300, height: 200 }));
			}
		} catch (err) {
			dispatch(setToast({ message: (err as Error).message, type: 'error' }));
		} finally {
			dispatch(finishUpload());
			setLoading(false);
		}
	}, [slideId, mode, dispatch]);

	return (
		<span className={styles.control}>
			<Button icon={mode === 'object' && (
				<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
					strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
					<path d="m8 13 7-7a3 3 0 0 1 4.2 4.2l-9 9a5 5 0 0 1-7.1-7.1l9-9M7 15l8-8" />
				</svg>
			)} text={loading ? 'Загрузка…' : mode === 'background' ? 'Добавить фоновое изображение' : 'Добавить изображение'} onClick={() => {
				if (slideId && !loading) inputRef.current?.click();
			}} />
			<input ref={inputRef} type="file" accept="image/*" hidden
				aria-label={mode === 'background' ? 'Выбор фонового изображения' : 'Выбор изображения'} onChange={handleFileChange} />
		</span>
	);
}

export { ImageUploadButton };
