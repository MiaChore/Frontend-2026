import { useEffect, useState } from 'react';
import type { Slide } from '../types/slide.js';
import type { SlideObject } from '../types/object.js';
import { clearSlideBackground, setSlideBackgroundColor } from '../functions/slide.js';
import { addTextObject } from '../functions/objects.js';
import { updateActiveSlide } from './slideActions.js';
import { TextInput } from './TextInput.js';
import { Button } from './Button.js';
import { TextStylePanel } from './TextStylePanel.js';
import { ImageUploadButton } from './ImageUploadButton.js';
import styles from './SlideProperties.module.css';

type SlidePropertiesProps = {
  slide: Slide;
  selectedObject?: SlideObject;
  hasSelectedObjects: boolean;
};

function SlideProperties({ slide, selectedObject, hasSelectedObjects }: SlidePropertiesProps) {
  const [isBackgroundVisible, setIsBackgroundVisible] = useState(!hasSelectedObjects);
  let textForm: HTMLFormElement | null = null;

  useEffect(() => {
    setIsBackgroundVisible(!hasSelectedObjects);
  }, [hasSelectedObjects, slide.id]);

  function addText(): void {
    const text = textForm?.querySelector('input')?.value.trim();
    if (!text) return;
    updateActiveSlide((current) => addTextObject(current, {
      content: text, x: 50, y: 50, width: 400, height: 100,
      fontFamily: 'Arial', fontSize: 24, fontColor: '#000000',
    }));
    textForm?.reset();
  }

  return (
    <aside className={styles.properties} aria-label="Свойства слайда">
      <h2>Свойства слайда</h2>
      {selectedObject?.type === 'text' && <TextStylePanel key={selectedObject.id} object={selectedObject} />}
      {!hasSelectedObjects && isBackgroundVisible && (
        <section className={styles.backgroundPanel} aria-label="Фон слайда">
          <h3>Фон слайда</h3>
          <label className={styles.field}>
            Цвет фона
            <TextInput type="color" value={slide.background.type === 'color' ? slide.background.color : '#ffffff'}
              onChange={(color) => updateActiveSlide((current) => setSlideBackgroundColor(current, color))} />
          </label>
          <ImageUploadButton slideId={slide.id} mode="background" />
          <Button text="Убрать фон" onClick={() => updateActiveSlide(clearSlideBackground)} />
        </section>
      )}
      <form className={styles.textForm}
        ref={(element) => { textForm = element; }}
        onSubmit={(event) => { event.preventDefault(); addText(); }}>
        <TextInput placeholder="Текст на слайде" />
        <Button text="+ Текст" onClick={addText} />
      </form>
      <ImageUploadButton slideId={slide.id} />
    </aside>
  );
}

export { SlideProperties };
