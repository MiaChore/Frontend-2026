import type { MouseEventHandler, ReactNode } from 'react';
import type { SlideObject as SlideObjectType } from '../types/object.js';
import styles from './SlideObject.module.css';

type SlideObjectProps = {
  object: SlideObjectType;
  selected?: boolean;
  onClick?: MouseEventHandler<SVGGElement>;
  onMouseDown?: MouseEventHandler<SVGGElement>;
};

function SlideObject({ object, selected = false, onClick, onMouseDown }: SlideObjectProps) {
  let content: ReactNode;
  switch (object.type) {
    case 'text':
      content = (
        <foreignObject x={object.x} y={object.y} width={object.width} height={object.height}>
          <div className={styles.text} style={{ fontFamily: object.fontFamily, fontSize: object.fontSize, color: object.fontColor }}>
            {object.content}
          </div>
        </foreignObject>
      );
      break;
    case 'image':
      content = <image className={styles.image} href={object.imageUrl} x={object.x} y={object.y}
        width={object.width} height={object.height} preserveAspectRatio="xMidYMid meet" />;
      break;
  }

  return (
    <g onClick={onClick} onMouseDown={onMouseDown}
      className={selected && onMouseDown ? styles.draggable : undefined}>
      {onClick && <rect x={object.x} y={object.y} width={object.width} height={object.height}
        fill="transparent" pointerEvents="all" />}
      {content}
      {selected && <rect className={styles.selection} x={object.x} y={object.y}
        width={object.width} height={object.height} aria-hidden="true" />}
    </g>
  );
}

export { SlideObject };
