import { useState } from 'react';
import type { MouseEventHandler, ReactNode } from 'react';
import type { SlideObject as SlideObjectType } from '../../types/object.js';
import styles from './SlideObject.module.css';

type SlideObjectProps = {
	object: SlideObjectType;
	selected?: boolean;
	onTextChange?: (objectId: string, content: string) => void;
	onClick?: MouseEventHandler<SVGGElement>;
	onMouseDown?: MouseEventHandler<SVGGElement>;
};

function SlideObject({ object, selected = false, onClick, onMouseDown, onTextChange }: SlideObjectProps) {
	const [editing, setEditing] = useState(false);
	let content: ReactNode;
	switch (object.type) {
		case 'text':
			content = (
				<foreignObject x={object.x} y={object.y} width={object.width} height={object.height}>
					<div className={styles.text} style={{ fontFamily: object.fontFamily, fontSize: object.fontSize, color: object.fontColor }}>
						{editing ? (
							<textarea className={styles.editor} aria-label="Текст надписи" autoFocus defaultValue={object.content}
								onFocus={(event) => event.currentTarget.select()}
								onKeyDown={(event) => {
									event.stopPropagation();
									if (event.key === 'Escape') {
										event.currentTarget.value = object.content;
										event.currentTarget.blur();
									}
								}}
								onBlur={(event) => {
									const content = event.currentTarget.value;
									if (content !== object.content) onTextChange?.(object.id, content);
									setEditing(false);
								}} />
						) : object.content}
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
		<g onClick={editing ? (event) => event.stopPropagation() : onClick} onMouseDown={editing ? undefined : onMouseDown}
			onDoubleClick={onTextChange && object.type === 'text' ? () => setEditing(true) : undefined}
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
