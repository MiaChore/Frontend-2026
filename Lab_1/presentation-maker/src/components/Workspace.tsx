import { useEffect, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';
import type { Presentation } from '../types/presentation.js';
import { dispatch } from '../editor.js';
import { moveObject, removeObject, resizeObject } from '../functions/objects.js';
import { SlidePreview } from './SlidePreview.js';
import { SlideProperties } from './SlideProperties.js';
import styles from './Workspace.module.css';

type WorkspaceProps = { presentation: Presentation };

type DragState = {
  slideId: string;
  svg: SVGSVGElement;
  clientX: number;
  clientY: number;
  startX: number;
  startY: number;
  positions: { objectId: string; x: number; y: number }[];
  moved: boolean;
};

type ResizeState = {
  slideId: string;
  objectId: string;
  svg: SVGSVGElement;
  clientX: number;
  clientY: number;
  startX: number;
  startY: number;
  width: number;
  height: number;
  moved: boolean;
};

function Workspace({ presentation }: WorkspaceProps) {
  const [selectedObjectIds, setSelectedObjectIds] = useState<string[]>([]);
  const dragState = useRef<DragState | null>(null);
  const resizeState = useRef<ResizeState | null>(null);
  const ignoreClick = useRef(false);
  const clickResetTimer = useRef<number | null>(null);
  const slide = presentation.slides.find((item) => item.id === presentation.activeSlideId);

  useEffect(() => {
    setSelectedObjectIds([]);
    dragState.current = null;
    resizeState.current = null;
    ignoreClick.current = false;
  }, [presentation.activeSlideId]);

  useEffect(() => {
    setSelectedObjectIds((selected) => {
      const remaining = selected.filter((id) => slide?.objects.some((object) => object.id === id));
      return remaining.length === selected.length ? selected : remaining;
    });
  }, [slide?.objects]);

  useEffect(() => {
    function handleMouseMove(event: MouseEvent): void {
      const resize = resizeState.current;
      if (resize) {
        if (!resize.moved && event.clientX === resize.clientX && event.clientY === resize.clientY) return;

        const matrix = resize.svg.getScreenCTM();
        if (!matrix) return;
        event.preventDefault();

        const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
        resize.moved = true;
        ignoreClick.current = true;

        dispatch((model) => {
          if (model.activeSlideId !== resize.slideId) return model;

          return {
            ...model,
            slides: model.slides.map((currentSlide) =>
              currentSlide.id === resize.slideId
                ? resizeObject(currentSlide, {
                  objectId: resize.objectId,
                  newWidth: Math.max(30, resize.width + point.x - resize.startX),
                  newHeight: Math.max(30, resize.height + point.y - resize.startY),
                })
                : currentSlide,
            ),
          };
        }, null, resize);
        return;
      }

      const drag = dragState.current;
      if (!drag) return;
      if (!drag.moved && event.clientX === drag.clientX && event.clientY === drag.clientY) return;

      const matrix = drag.svg.getScreenCTM();
      if (!matrix) return;
      event.preventDefault();

      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
      const deltaX = point.x - drag.startX;
      const deltaY = point.y - drag.startY;
      drag.moved = true;
      ignoreClick.current = true;

      dispatch((model) => {
        if (model.activeSlideId !== drag.slideId) return model;

        return {
          ...model,
          slides: model.slides.map((currentSlide) => {
            if (currentSlide.id !== drag.slideId) return currentSlide;

            let updatedSlide = currentSlide;
            for (const position of drag.positions) {
              updatedSlide = moveObject(updatedSlide, {
                objectId: position.objectId,
                newX: position.x + deltaX,
                newY: position.y + deltaY,
              });
            }
            return updatedSlide;
          }),
        };
      }, null, drag);
    }

    function handleMouseUp(event: MouseEvent): void {
      if (!dragState.current && !resizeState.current) return;
      handleMouseMove(event);
      dragState.current = null;
      resizeState.current = null;
      clickResetTimer.current = window.setTimeout(() => {
        ignoreClick.current = false;
        clickResetTimer.current = null;
      }, 0);
    }

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      dragState.current = null;
      resizeState.current = null;
      if (clickResetTimer.current !== null) window.clearTimeout(clickResetTimer.current);
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.ctrlKey && (event.code === 'KeyZ' || event.code === 'KeyY')) {
        dragState.current = null;
        resizeState.current = null;
        return;
      }
      if (event.key !== 'Delete' && event.key !== 'Backspace') return;
      if (selectedObjectIds.length === 0) return;
      if (event.target instanceof Element
        && event.target.closest('input, textarea, select, [contenteditable="true"]')) return;

      event.preventDefault();
      dragState.current = null;
      resizeState.current = null;
      dispatch((model) => ({
        ...model,
        slides: model.slides.map((currentSlide) => {
          if (currentSlide.id !== presentation.activeSlideId) return currentSlide;

          let updatedSlide = currentSlide;
          for (const objectId of selectedObjectIds) {
            updatedSlide = removeObject(updatedSlide, objectId);
          }
          return updatedSlide;
        }),
      }));
      setSelectedObjectIds([]);
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [presentation.activeSlideId, selectedObjectIds]);

  function selectObject(objectId: string, shiftKey: boolean): void {
    if (ignoreClick.current) return;
    setSelectedObjectIds((selected) => {
      if (!shiftKey) return [objectId];
      return selected.includes(objectId)
        ? selected.filter((id) => id !== objectId)
        : [...selected, objectId];
    });
  }

  function startDrag(objectId: string, event: ReactMouseEvent<SVGGElement>): void {
    if (event.button !== 0 || event.shiftKey || !slide || !selectedObjectIds.includes(objectId)) return;

    const svg = event.currentTarget.ownerSVGElement;
    const matrix = svg?.getScreenCTM();
    if (!svg || !matrix) return;

    event.preventDefault();
    svg.focus();
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    dragState.current = {
      slideId: slide.id,
      svg,
      clientX: event.clientX,
      clientY: event.clientY,
      startX: point.x,
      startY: point.y,
      positions: slide.objects.filter((object) => selectedObjectIds.includes(object.id))
        .map((object) => ({ objectId: object.id, x: object.x, y: object.y })),
      moved: false,
    };
  }

  function startResize(objectId: string, event: ReactMouseEvent<HTMLDivElement>, svg: SVGSVGElement): void {
    if (event.button !== 0 || !slide || !selectedObjectIds.includes(objectId)) return;

    const object = slide.objects.find((item) => item.id === objectId);
    const matrix = svg.getScreenCTM();
    if (!object || !matrix) return;

    event.preventDefault();
    event.stopPropagation();
    svg.focus();
    dragState.current = null;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    resizeState.current = {
      slideId: slide.id,
      objectId,
      svg,
      clientX: event.clientX,
      clientY: event.clientY,
      startX: point.x,
      startY: point.y,
      width: object.width,
      height: object.height,
      moved: false,
    };
  }

  if (!slide) {
    return <main className={styles.empty}>Добавьте или выберите слайд.</main>;
  }

  return (
    <main className={styles.workspace}>
      <section className={styles.canvas} aria-label="Рабочая область">
        <h1>{slide.name}</h1>
        <SlidePreview slide={slide} selectedObjectIds={selectedObjectIds}
          onObjectClick={selectObject} onObjectMouseDown={startDrag}
          onObjectResizeStart={startResize}
          onBackgroundClick={() => { if (!ignoreClick.current) setSelectedObjectIds([]); }} />
      </section>
      <SlideProperties slide={slide}
        hasSelectedObjects={slide.objects.some((object) => selectedObjectIds.includes(object.id))}
        selectedObject={selectedObjectIds.length === 1
          ? slide.objects.find((object) => object.id === selectedObjectIds[0])
          : undefined} />
    </main>
  );
}

export { Workspace };
