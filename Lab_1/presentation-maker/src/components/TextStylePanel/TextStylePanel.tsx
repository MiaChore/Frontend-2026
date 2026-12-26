import { useAppDispatch } from '../../store/hooks.js';
import { updateTextObjectStyle } from '../../store/slices/presentationSlice.js';
import { useEffect, useRef, useState } from 'react';
import { nanoid } from '@reduxjs/toolkit';
import type { TextObject } from '../../types/object.js';
import { TextInput } from '../TextInput/TextInput.js';
import { Button } from '../Button/Button.js';
import styles from './TextStylePanel.module.css';

type TextStylePanelProps = { object: TextObject; slideId: string };
type TextStyle = Pick<TextObject, 'fontFamily' | 'fontSize' | 'fontColor'>;

function TextStylePanel({ object, slideId }: TextStylePanelProps) {
	const dispatch = useAppDispatch();
	const colorGesture = useRef<string | undefined>(undefined);
	const sizeGesture = useRef<string | undefined>(undefined);
	const [fontSizeDraft, setFontSizeDraft] = useState(String(object.fontSize));

	useEffect(() => {
		setFontSizeDraft(String(object.fontSize));
	}, [object.id, object.fontSize]);

	function changeStyle(changes: Partial<TextStyle>, gesture?: string): void {
		dispatch(updateTextObjectStyle({
			slideId, objectId: object.id, gesture,
			fontFamily: changes.fontFamily ?? object.fontFamily,
			fontSize: changes.fontSize ?? object.fontSize,
			fontColor: changes.fontColor ?? object.fontColor,
		}));
	}

	function changeFontSize(value: string): void {
		setFontSizeDraft(value);
		const size = Number(value);
		if (value.trim() && Number.isFinite(size) && size >= 8 && size <= 200) {
			if (size !== object.fontSize) changeStyle({ fontSize: size }, sizeGesture.current);
		}
	}

	function commitFontSize(): void {
		const size = fontSizeDraft.trim() ? Number(fontSizeDraft) : object.fontSize;
		const limited = Math.min(200, Math.max(8, Number.isFinite(size) ? size : object.fontSize));
		setFontSizeDraft(String(limited));
		if (limited !== object.fontSize) changeStyle({ fontSize: limited }, sizeGesture.current);
	}

	function stepFontSize(step: number): void {
		const size = fontSizeDraft.trim() ? Number(fontSizeDraft) : object.fontSize;
		const limited = Math.min(200, Math.max(8, (Number.isFinite(size) ? size : object.fontSize) + step));
		setFontSizeDraft(String(limited));
		if (limited !== object.fontSize) changeStyle({ fontSize: limited });
	}

	const fonts = Array.from(new Set([object.fontFamily, 'Arial', 'Times New Roman', 'Georgia', 'Verdana', 'Courier New']));

	return (
		<section className={styles.panel} aria-label="Свойства текста">
			<h3>Свойства текста</h3>
			<label className={styles.field}>
				Шрифт
				<select className={styles.fontSelect} aria-label="Шрифт" value={object.fontFamily} onChange={(event) => {
					changeStyle({ fontFamily: event.target.value });
				}}>
					{fonts.map((font) => <option key={font} value={font}>{font}</option>)}
				</select>
			</label>
			<div className={styles.field}>
				<span>Размер шрифта (8–200)</span>
				<div className={styles.sizeControls} role="group" aria-label="Размер шрифта"
					onFocus={(event) => { if (event.target instanceof HTMLInputElement) sizeGesture.current = nanoid(); }}
					onBlur={(event) => { if (event.target instanceof HTMLInputElement) commitFontSize(); }}>
					<TextInput className={styles.sizeInput} type="number" placeholder="Размер шрифта"
						value={fontSizeDraft} onChange={changeFontSize} />
					<Button text="−" onClick={() => stepFontSize(-1)} />
					<Button text="+" onClick={() => stepFontSize(1)} />
				</div>
			</div>
			<label className={styles.field}>
				Цвет текста
				<TextInput type="color" value={object.fontColor}
					onClick={() => { colorGesture.current = nanoid(); }}
					onChange={(color) => changeStyle({ fontColor: color }, colorGesture.current)} />
			</label>
		</section>
	);
}

export { TextStylePanel };
