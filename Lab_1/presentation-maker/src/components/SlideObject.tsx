import type { SlideObject as SlideObjectType } from '../types/object.js';
import styles from './SlideObject.module.css';

type SlideObjectProps = { object: SlideObjectType };

function SlideObject({ object }: SlideObjectProps) {
  switch (object.type) {
    case 'text':
      return (
        <foreignObject x={object.x} y={object.y} width={object.width} height={object.height}>
          <div className={styles.text} style={{ fontFamily: object.fontFamily, fontSize: object.fontSize, color: object.fontColor }}>
            {object.content}
          </div>
        </foreignObject>
      );
    case 'image':
      return <image className={styles.image} href={object.imageUrl} x={object.x} y={object.y}
        width={object.width} height={object.height} preserveAspectRatio="xMidYMid meet" />;
  }
}

export { SlideObject };
