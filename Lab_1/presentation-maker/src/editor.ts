// src/editor.ts
import type { Presentation } from './types/presentation.js';

type Modifier<P = any> = (model: Presentation, params: P) => Presentation;

let currentPresentation: Presentation | null = null;
let modifierParams: any = null;
let editorChangeHandler: (() => void) | null = null;
let isPreviewMode = false;

/**
 * Устанавливает начальное состояние презентации.
 * Вызывается один раз при загрузке приложения.
 */
function setInitialState(presentation: Presentation): void {
  currentPresentation = presentation;
}

/**
 * Возвращает актуальное состояние презентации.
 * Вызывается из index.tsx для рендеринга.
 */
function getState(): Presentation | null {
  return currentPresentation;
}

function dispatch(modifier: Modifier, params: any = null): void {
  if (!currentPresentation) {
    console.error('Текущее состояние презентации не установлено');
    return;
  }

  modifierParams = params;
  currentPresentation = modifier(currentPresentation, params);

  if (editorChangeHandler) {
    editorChangeHandler();
  }
}

function addEditorChangeHandler(handler: () => void): void {
  editorChangeHandler = handler;
}

function setPreviewMode(mode: boolean): void {
  isPreviewMode = mode;
  if (editorChangeHandler) {
    editorChangeHandler();
  }
}

function getPreviewMode(): boolean {
  return isPreviewMode;
}

export { setInitialState, getState, dispatch, addEditorChangeHandler,
  setPreviewMode, getPreviewMode };
