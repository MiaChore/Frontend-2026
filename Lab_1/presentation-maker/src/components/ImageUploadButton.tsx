import { useCallback, useRef } from 'react';
import type { ChangeEvent } from 'react';
import { dispatch } from '../editor.js';
import { addImageObject } from '../functions/objects.js';
import { setSlideBackgroundImage } from '../functions/slide.js';
import { Button } from './Button.js';
import styles from './ImageUploadButton.module.css';

type ImageUploadButtonProps = {
  slideId: string | null;
  mode?: 'object' | 'background';
};

function ImageUploadButton({ slideId, mode = 'object' }: ImageUploadButtonProps) {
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

      dispatch((presentation) => ({
        ...presentation,
        slides: presentation.slides.map((slide) =>
          slide.id === slideId
            ? mode === 'background'
              ? setSlideBackgroundImage(slide, imageUrl)
              : addImageObject(slide, { imageUrl, x: 200, y: 150, width: 300, height: 200 })
            : slide,
        ),
      }));
    };
    reader.readAsDataURL(file);
  }, [slideId, mode]);

  return (
    <span className={styles.control}>
      <Button text={mode === 'background' ? 'Добавить фоновое изображение' : 'Добавить изображение'} onClick={() => {
        if (slideId) inputRef.current?.click();
      }} />
      <input ref={inputRef} type="file" accept="image/*" hidden
        aria-label={mode === 'background' ? 'Выбор фонового изображения' : 'Выбор изображения'} onChange={handleFileChange} />
    </span>
  );
}

export { ImageUploadButton };
