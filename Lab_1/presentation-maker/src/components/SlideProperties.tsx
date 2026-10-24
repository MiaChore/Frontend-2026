import type { Slide } from '../types/slide.js';
import { setSlideBackgroundColor } from '../functions/slide.js';
import { addTextObject } from '../functions/objects.js';
import { updateActiveSlide, addImageToActiveSlide } from './slideActions.js';
import { TextInput } from './TextInput.js';
import { Button } from './Button.js';
import styles from './SlideProperties.module.css';

type SlidePropertiesProps = { slide: Slide };

function SlideProperties({ slide }: SlidePropertiesProps) {
  let textForm: HTMLFormElement | null = null;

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
      <label className={styles.field}>
        Цвет фона
        <TextInput type="color" value={slide.background.type === 'color' ? slide.background.color : '#ffffff'}
          onChange={(color) => updateActiveSlide((current) => setSlideBackgroundColor(current, color))} />
      </label>
      <form className={styles.textForm}
        ref={(element) => { textForm = element; }}
        onSubmit={(event) => { event.preventDefault(); addText(); }}>
        <TextInput placeholder="Текст на слайде" />
        <Button text="+ Текст" onClick={addText} />
      </form>
      <Button text="+ Изображение" onClick={addImageToActiveSlide} />
    </aside>
  );
}

export { SlideProperties };
