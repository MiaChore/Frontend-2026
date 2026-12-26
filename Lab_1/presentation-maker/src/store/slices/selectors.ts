// Пример: вынесение селекторов в отдельные функции
// src/store/slices/selectors.ts
import type { RootState } from '../index.js';

export const getPresentation = (state: RootState) => state.presentation.presentation;
export const getIsPreviewMode = (state: RootState) => state.presentation.isPreviewMode;
export const getCanUndo = (state: RootState) => state.history.past.length > 0;
export const getCanRedo = (state: RootState) => state.history.future.length > 0;
export const getActiveSlideId = (state: RootState) => state.presentation.activeSlideId;
