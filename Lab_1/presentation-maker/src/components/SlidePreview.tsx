import type { CSSProperties } from 'react';
import type { Slide } from '../types/slide.js';
import { SlideObject } from './SlideObject.js';
import styles from './SlidePreview.module.css';

type SlidePreviewProps = { slide: Slide };

function SlidePreview({ slide }: SlidePreviewProps) {
  const background: CSSProperties = {};

  switch (slide.background.type) {
    case 'none':
      background.backgroundColor = '#ffffff';
      break;
    case 'color':
      background.backgroundColor = slide.background.color;
      break;
    case 'image':
      background.backgroundImage = `url(${JSON.stringify(slide.background.imageUrl)})`;
      break;
    case 'gradient': {
      const colors = slide.background.colors;
      if (colors.length === 1) background.backgroundColor = colors[0];
      else if (colors.length > 1) {
        background.backgroundImage = `linear-gradient(${slide.background.angle ?? 0}deg, ${colors.join(', ')})`;
      }
      break;
    }
  }

  return (
    <svg className={styles.preview} viewBox="0 0 960 540" role="img" aria-label={`Слайд: ${slide.name}`}>
      <foreignObject width="960" height="540">
        <div className={styles.background} style={background} />
      </foreignObject>
      {slide.objects.map((object) => <SlideObject key={object.id} object={object} />)}
    </svg>
  );
}

export { SlidePreview };
