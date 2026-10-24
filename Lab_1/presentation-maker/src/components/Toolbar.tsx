import type { Presentation } from '../types/presentation.js';
import { dispatch, setPreviewMode } from '../editor.js';
import { addSlide } from '../functions/slide.js';
import { updatePresentationName, savePresentation } from '../functions/presentation.js';
import { Button } from './Button.js';
import { TextInput } from './TextInput.js';
import { addImageToActiveSlide } from './slideActions.js';
import styles from './Toolbar.module.css';

type ToolbarProps = { presentation: Presentation };

function Toolbar({ presentation }: ToolbarProps) {
  function save(): void {
    const blob = new Blob([savePresentation(presentation)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'презентация.json';
    link.click();
    URL.revokeObjectURL(url);
  }

  function add(): void {
    dispatch((model) => {
      const updated = addSlide(model);
      return { ...updated, activeSlideId: updated.slides[updated.slides.length - 1].id };
    });
  }

  return (
    <header className={styles.toolbar}>
      <span className={styles.brand}>Редактор презентаций</span>
      <TextInput placeholder="Название презентации" value={presentation.name}
        onChange={(name) => dispatch(updatePresentationName, name)} />
      <Button text="+ Слайд" onClick={add} />
      <fieldset className={styles.control} disabled={presentation.activeSlideId === null}>
        <Button text="+ Изображение" onClick={addImageToActiveSlide} />
      </fieldset>
      <Button text="Сохранить" onClick={save} />
      <fieldset className={styles.control} disabled={presentation.slides.length === 0}>
        <Button text="Предпросмотр" onClick={() => setPreviewMode(true)} />
      </fieldset>
    </header>
  );
}

export { Toolbar };
