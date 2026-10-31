import { useEffect, useState } from 'react';
import type { TextObject } from '../types/object.js';
import { updateTextObjectStyle } from '../functions/objects.js';
import { updateActiveSlide } from './slideActions.js';
import { TextInput } from './TextInput.js';
import { Button } from './Button.js';
import styles from './TextStylePanel.module.css';

type TextStylePanelProps = { object: TextObject };
type TextStyle = Pick<TextObject, 'fontFamily' | 'fontSize' | 'fontColor'>;

function TextStylePanel({ object }: TextStylePanelProps) {
  const [fontFamily, setFontFamily] = useState(object.fontFamily);
  const [fontSize, setFontSize] = useState(String(object.fontSize));
  const [fontColor, setFontColor] = useState(object.fontColor);

  useEffect(() => {
    setFontFamily(object.fontFamily);
    setFontSize(String(object.fontSize));
    setFontColor(object.fontColor);
  }, [object.id, object.fontFamily, object.fontSize, object.fontColor]);

  function changeStyle(changes: Partial<TextStyle>): void {
    updateActiveSlide((slide) => {
      const current = slide.objects.find((item) => item.id === object.id);
      if (!current || current.type !== 'text') return slide;

      return updateTextObjectStyle(slide, {
        objectId: current.id,
        fontFamily: changes.fontFamily ?? current.fontFamily,
        fontSize: changes.fontSize ?? current.fontSize,
        fontColor: changes.fontColor ?? current.fontColor,
      });
    });
  }

  function changeFontSize(value: string): void {
    setFontSize(value);
    const size = Number(value);
    if (value.trim() && Number.isFinite(size) && size >= 8 && size <= 200) {
      changeStyle({ fontSize: size });
    }
  }

  function commitFontSize(): void {
    const size = fontSize.trim() ? Number(fontSize) : object.fontSize;
    const limited = Math.min(200, Math.max(8, Number.isFinite(size) ? size : object.fontSize));
    setFontSize(String(limited));
    if (limited !== object.fontSize) changeStyle({ fontSize: limited });
  }

  function stepFontSize(step: number): void {
    const size = fontSize.trim() ? Number(fontSize) : object.fontSize;
    const limited = Math.min(200, Math.max(8, (Number.isFinite(size) ? size : object.fontSize) + step));
    setFontSize(String(limited));
    if (limited !== object.fontSize) changeStyle({ fontSize: limited });
  }

  const fonts = Array.from(new Set([object.fontFamily, 'Arial', 'Times New Roman', 'Georgia', 'Verdana', 'Courier New']));

  return (
    <section className={styles.panel} aria-label="Свойства текста">
      <h3>Свойства текста</h3>
      <label className={styles.field}>
        Шрифт
        <select className={styles.fontSelect} aria-label="Шрифт" value={fontFamily} onChange={(event) => {
          setFontFamily(event.target.value);
          changeStyle({ fontFamily: event.target.value });
        }}>
          {fonts.map((font) => <option key={font} value={font}>{font}</option>)}
        </select>
      </label>
      <div className={styles.field}>
        <span>Размер шрифта (8–200)</span>
        <div className={styles.sizeControls} role="group" aria-label="Размер шрифта"
          onBlur={(event) => { if (event.target instanceof HTMLInputElement) commitFontSize(); }}>
          <Button text="−" onClick={() => stepFontSize(-1)} />
          <TextInput className={styles.sizeInput} type="number" placeholder="Размер шрифта"
            value={fontSize} onChange={changeFontSize} />
          <Button text="+" onClick={() => stepFontSize(1)} />
        </div>
      </div>
      <label className={styles.field}>
        Цвет текста
        <TextInput type="color" value={fontColor} onChange={(color) => {
          setFontColor(color);
          changeStyle({ fontColor: color });
        }} />
      </label>
    </section>
  );
}

export { TextStylePanel };
