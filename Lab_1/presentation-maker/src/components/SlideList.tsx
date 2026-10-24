import type { Presentation } from '../types/presentation.js';
import { dispatch } from '../editor.js';
import { setActiveSlide, removeSlides } from '../functions/slide.js';
import { SlidePreview } from './SlidePreview.js';
import { Button } from './Button.js';
import styles from './SlideList.module.css';

type SlideListProps = { presentation: Presentation };

function SlideList({ presentation }: SlideListProps) {
  return (
    <nav className={styles.list} aria-label="Слайды презентации">
      <h2>Слайды · {presentation.slides.length}</h2>
      {presentation.slides.map((slide, index) => (
        <div key={slide.id}
          className={`${styles.slide} ${slide.id === presentation.activeSlideId ? styles.active : ''}`}
          aria-current={slide.id === presentation.activeSlideId ? 'true' : undefined}
          onClick={() => dispatch(setActiveSlide, slide.id)}
          onContextMenu={(event) => {
            event.preventDefault();
            if (window.confirm(`Удалить слайд «${slide.name}»?`)) {
              dispatch(removeSlides, [slide.id]);
            }
          }}>
          <SlidePreview slide={slide} />
          <Button text={`${index + 1}. ${slide.name}`} className={styles.slideLabel} onClick={() => {}} />
        </div>
      ))}
      {presentation.slides.length === 0 && <p>Слайдов пока нет.</p>}
      <p className={styles.hint}>Правый клик по слайду — удалить</p>
    </nav>
  );
}

export { SlideList };
