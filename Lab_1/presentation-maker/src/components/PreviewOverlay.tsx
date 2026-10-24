import { createPortal } from 'react-dom';
import type { Presentation } from '../types/presentation.js';
import { Button } from './Button.js';
import { SlidePreview } from './SlidePreview.js';
import styles from './PreviewOverlay.module.css';

type PreviewOverlayProps = { presentation: Presentation; onClose: () => void };

function PreviewOverlay({ presentation, onClose }: PreviewOverlayProps) {
  const activeIndex = presentation.slides.findIndex((slide) => slide.id === presentation.activeSlideId);
  const index = activeIndex === -1 ? 0 : activeIndex;
  const slide = presentation.slides[index];
  const overlay = document.getElementById('overlay');
  if (!overlay) throw new Error('Не найден элемент предпросмотра');

  function handleNavigation(): void {}

  return createPortal(
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label="Предпросмотр презентации"
      tabIndex={-1} ref={(element) => { element?.focus(); }}
      onKeyDown={(event) => { if (event.key === 'Escape') onClose(); }}>
      <div className={styles.controls}>
        <fieldset className={styles.control} disabled={index === 0 || !slide}>
          <Button text="Назад" onClick={handleNavigation} />
        </fieldset>
        <span aria-label="Номер текущего слайда">{slide ? index + 1 : 0} / {presentation.slides.length}</span>
        <fieldset className={styles.control} disabled={!slide || index >= presentation.slides.length - 1}>
          <Button text="Далее" onClick={handleNavigation} />
        </fieldset>
        <Button text="Закрыть" onClick={onClose} />
      </div>
      <div className={styles.stage}>{slide ? <SlidePreview slide={slide} /> : <p>Нет слайдов для просмотра.</p>}</div>
    </div>,
    overlay,
  );
}

export { PreviewOverlay };
