import { useRef } from 'react';
import type { CSSProperties, MouseEvent as ReactMouseEvent } from 'react';
import type { Slide } from '../types/slide.js';
import { SlideObject } from './SlideObject.js';
import styles from './SlidePreview.module.css';

type SlidePreviewProps = {
  slide: Slide;
  selectedObjectIds?: string[];
  onObjectClick?: (objectId: string, shiftKey: boolean) => void;
  onObjectMouseDown?: (objectId: string, event: ReactMouseEvent<SVGGElement>) => void;
  onObjectResizeStart?: (objectId: string, event: ReactMouseEvent<HTMLDivElement>, svg: SVGSVGElement) => void;
  onBackgroundClick?: () => void;
};

function SlidePreview({ slide, selectedObjectIds = [], onObjectClick, onObjectMouseDown, onObjectResizeStart, onBackgroundClick }: SlidePreviewProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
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
    <div className={styles.container}>
    <svg ref={svgRef} className={`${styles.preview} ${onObjectMouseDown ? styles.interactive : ''}`}
      viewBox="0 0 960 540" role="img" aria-label={`Слайд: ${slide.name}`}
      onDragStart={onObjectMouseDown ? (event) => event.preventDefault() : undefined}
      tabIndex={onBackgroundClick ? 0 : undefined}
      onClick={(event) => {
        if (onBackgroundClick) {
          event.currentTarget.focus();
          onBackgroundClick();
        }
      }}>
      <foreignObject width="960" height="540">
        <div className={styles.background} style={background} />
      </foreignObject>
      {slide.objects.map((object) => (
        <SlideObject key={object.id} object={object} selected={selectedObjectIds.includes(object.id)}
          onMouseDown={onObjectMouseDown ? (event) => {
            event.stopPropagation();
            onObjectMouseDown(object.id, event);
          } : undefined}
          onClick={onObjectClick ? (event) => {
            event.stopPropagation();
            event.currentTarget.ownerSVGElement?.focus();
            onObjectClick(object.id, event.shiftKey);
          } : undefined} />
      ))}
    </svg>
    {onObjectResizeStart && slide.objects.filter((object) => selectedObjectIds.includes(object.id)).map((object) => (
      <div key={object.id} className={styles.resizeHandle} title="Изменить размер объекта"
        style={{ left: `${(object.x + object.width) / 960 * 100}%`, top: `${(object.y + object.height) / 540 * 100}%` }}
        onClick={(event) => event.stopPropagation()}
        onMouseDown={(event) => {
          if (svgRef.current) onObjectResizeStart(object.id, event, svgRef.current);
        }} />
    ))}
    </div>
  );
}

export { SlidePreview };
