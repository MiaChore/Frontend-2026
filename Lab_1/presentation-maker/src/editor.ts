// src/editor.ts
import type { Presentation } from './types/presentation.js';

type Modifier<P = any> = (model: Presentation, params: P) => Presentation;

let currentPresentation: Presentation | null = null;
let past: Presentation[] = [];
let future: Presentation[] = [];
let modifierParams: any = null;
const editorChangeHandlers = new Set<() => void>();
let lastHistoryGroup: object | null = null;
let isPreviewMode = false;

/**
 * Устанавливает начальное состояние презентации.
 * Вызывается один раз при загрузке приложения.
 */
function setInitialState(presentation: Presentation): void {
  currentPresentation = presentation;
  past = [];
  future = [];
  lastHistoryGroup = null;
  notifyEditorChange();
}

/**
 * Возвращает актуальное состояние презентации.
 * Вызывается из index.tsx для рендеринга.
 */
function getState(): Presentation | null {
  return currentPresentation;
}

function notifyEditorChange(): void {
  for (const handler of editorChangeHandlers) {
    handler();
  }
}

function getHistoryState(): { canUndo: boolean; canRedo: boolean } {
  return { canUndo: past.length > 0, canRedo: future.length > 0 };
}

function getCanUndo(): boolean {
  return past.length > 0;
}

function getCanRedo(): boolean {
  return future.length > 0;
}

function dispatch(modifier: Modifier, params: any = null, historyGroup?: object): void {
  if (!currentPresentation) {
    console.error('Текущее состояние презентации не установлено');
    return;
  }

  const updatedPresentation = modifier(currentPresentation, params);
  if (updatedPresentation === currentPresentation) return;

  if (!historyGroup || historyGroup !== lastHistoryGroup) {
    past = [...past, currentPresentation];
  }
  future = [];
  lastHistoryGroup = historyGroup ?? null;
  modifierParams = params;
  currentPresentation = updatedPresentation;
  notifyEditorChange();
}

function undo(): void {
  if (!currentPresentation || past.length === 0) return;

  future = [currentPresentation, ...future];
  currentPresentation = past[past.length - 1];
  past = past.slice(0, -1);
  lastHistoryGroup = null;
  notifyEditorChange();
}

function redo(): void {
  if (!currentPresentation || future.length === 0) return;

  past = [...past, currentPresentation];
  currentPresentation = future[0];
  future = future.slice(1);
  lastHistoryGroup = null;
  notifyEditorChange();
}

function addEditorChangeHandler(handler: () => void): () => void {
  editorChangeHandlers.add(handler);
  return () => { editorChangeHandlers.delete(handler); };
}

function setPreviewMode(mode: boolean): void {
  isPreviewMode = mode;
  notifyEditorChange();
}

function getPreviewMode(): boolean {
  return isPreviewMode;
}

export { setInitialState, getState, dispatch, addEditorChangeHandler,
  setPreviewMode, getPreviewMode, getHistoryState, getCanUndo, getCanRedo, undo, redo };
