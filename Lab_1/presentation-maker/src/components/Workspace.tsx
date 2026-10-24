import type { Presentation } from '../types/presentation.js';
import { SlidePreview } from './SlidePreview.js';
import { SlideProperties } from './SlideProperties.js';
import styles from './Workspace.module.css';

type WorkspaceProps = { presentation: Presentation };

function Workspace({ presentation }: WorkspaceProps) {
  const slide = presentation.slides.find((item) => item.id === presentation.activeSlideId);
  if (!slide) {
    return <main className={styles.empty}>Добавьте или выберите слайд.</main>;
  }

  return (
    <main className={styles.workspace}>
      <section className={styles.canvas} aria-label="Рабочая область">
        <h1>{slide.name}</h1>
        <SlidePreview slide={slide} />
      </section>
      <SlideProperties slide={slide} />
    </main>
  );
}

export { Workspace };
