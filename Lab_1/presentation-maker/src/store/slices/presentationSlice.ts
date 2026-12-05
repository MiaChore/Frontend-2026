// src/store/slices/presentationSlice.ts
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Presentation } from '../../types/presentation.js';
import type { Slide } from '../../types/slide.js';

// Пример: импорт функций-модификаторов из лабы #1
import { updatePresentationName as updateNameFn } from '../../functions/presentation.js';
import {
	addSlide as addSlideFn, removeSlides as removeSlidesFn, moveSlide as moveSlideFn,
	duplicateSlide as duplicateSlideFn, setActiveSlide as setActiveSlideFn,
	setSlideBackgroundColor as setBgColorFn, setSlideBackgroundImage as setBgImageFn,
	setSlideBackgroundGradient as setBgGradientFn, clearSlideBackground as clearBgFn,
} from '../../functions/slide.js';
import {
	addTextObject as addTextObjFn, addImageObject as addImageObjFn, removeObject as removeObjFn,
	moveObject as moveObjFn, resizeObject as resizeObjFn, updateTextObjectStyle as updateTextStyleFn,
	updateTextContent as updateTextContentFn,
} from '../../functions/objects.js';

import { moveSelectedObjects as moveGroup, resizeSelectedObject as resizeOne, removeSelectedObjects as removeGroup } from '../../functions/selectedObjects.js';

// Пример: определение типа состояния
interface PresentationState {
	presentation: Presentation | null;
	activeSlideId: string | null;
	selectedObjectIds: string[];
	isPreviewMode: boolean;
}

const initialState: PresentationState = {
	presentation: null,
	activeSlideId: null,
	selectedObjectIds: [],
	isPreviewMode: false,
};

function changeSlide(state: PresentationState, slideId: string, change: (slide: Slide) => Slide): void {
	const slide = state.presentation?.slides.find((item) => item.id === slideId);
	if (!state.presentation || !slide) return;
	const updated = change(slide);
	state.presentation.slides = state.presentation.slides.map((item) => item.id === slideId ? updated : item);
}

type SlideParams<P> = { slideId: string } & P;

// Пример: создание slice с reducers
const presentationSlice = createSlice({
	name: 'presentation',
	initialState,
	reducers: {
		setPresentation(state, action: PayloadAction<Presentation>) {
			const activeSlideId = action.payload.slides[0]?.id ?? null;
			state.presentation = { ...action.payload, activeSlideId };
			state.activeSlideId = activeSlideId;
			state.selectedObjectIds = [];
		},
		restorePresentation(state, action: PayloadAction<Presentation>) {
			const presentation = action.payload;
			state.presentation = presentation;
			state.activeSlideId = presentation.activeSlideId;
			const active = presentation.slides.find((slide) => slide.id === presentation.activeSlideId);
			state.selectedObjectIds = state.selectedObjectIds.filter((id) => active?.objects.some((object) => object.id === id));
		},
		setActiveSlide(state, action: PayloadAction<string>) {
			if (!state.presentation) return;
			state.presentation = setActiveSlideFn(state.presentation, action.payload);
			state.activeSlideId = action.payload;
			state.selectedObjectIds = [];
		},
		toggleSelectObject(state, action: PayloadAction<string>) {
			const index = state.selectedObjectIds.indexOf(action.payload);
			if (index === -1) {
				state.selectedObjectIds.push(action.payload);
			} else {
				state.selectedObjectIds.splice(index, 1);
			}
		},
		clearSelection(state) {
			state.selectedObjectIds = [];
		},
		setPreviewMode(state, action: PayloadAction<boolean>) {
			state.isPreviewMode = action.payload;
		},
		// Actions для модификаторов
		addSlide(state, action: PayloadAction<{ slideName?: string }>) {
			if (!state.presentation) return;
			const updated = addSlideFn(state.presentation, action.payload.slideName);
			const activeSlideId = updated.slides[updated.slides.length - 1].id;
			state.presentation = { ...updated, activeSlideId };
			state.activeSlideId = activeSlideId;
			state.selectedObjectIds = [];
		},
		removeSlides(state, action: PayloadAction<{ slideIds: string[] }>) {
			if (!state.presentation) return;
			const updated = removeSlidesFn(state.presentation, action.payload.slideIds);
			if (state.activeSlideId !== updated.activeSlideId) state.selectedObjectIds = [];
			state.activeSlideId = updated.activeSlideId;
			state.presentation = updated;
		},
		moveSelectedObjects(state, action: PayloadAction<Parameters<typeof moveGroup>[1] & { gesture: string }>) {
			if (state.presentation) state.presentation = moveGroup(state.presentation, action.payload);
		},
		resizeSelectedObject(state, action: PayloadAction<Parameters<typeof resizeOne>[1] & { gesture: string }>) {
			if (state.presentation) state.presentation = resizeOne(state.presentation, action.payload);
		},
		removeSelectedObjects(state, action: PayloadAction<Parameters<typeof removeGroup>[1]>) {
			if (!state.presentation || state.activeSlideId !== action.payload.slideId) return;
			state.presentation = removeGroup(state.presentation, action.payload);
			state.selectedObjectIds = state.selectedObjectIds.filter((id) => !action.payload.ids.includes(id));
		},
		moveSlide(state, action: PayloadAction<{ slideId: string; newIndex: number }>) {
			if (!state.presentation) return;
			state.presentation = moveSlideFn(state.presentation, action.payload.slideId, action.payload.newIndex);
		},
		duplicateSlide(state, action: PayloadAction<{ slideId: string }>) {
			if (!state.presentation) return;
			state.presentation = duplicateSlideFn(state.presentation, action.payload.slideId);
		},
		updatePresentationName(state, action: PayloadAction<string>) {
			if (!state.presentation) return;
			state.presentation = updateNameFn(state.presentation, action.payload);
		},
		addTextObject(state, action: PayloadAction<SlideParams<Parameters<typeof addTextObjFn>[1]>>) {
			changeSlide(state, action.payload.slideId, (slide) => addTextObjFn(slide, action.payload));
		},
		addImageObject(state, action: PayloadAction<SlideParams<Parameters<typeof addImageObjFn>[1]>>) {
			changeSlide(state, action.payload.slideId, (slide) => addImageObjFn(slide, action.payload));
		},
		moveObject(state, action: PayloadAction<SlideParams<Parameters<typeof moveObjFn>[1]>>) {
			changeSlide(state, action.payload.slideId, (slide) => moveObjFn(slide, action.payload));
		},
		resizeObject(state, action: PayloadAction<SlideParams<Parameters<typeof resizeObjFn>[1]>>) {
			changeSlide(state, action.payload.slideId, (slide) => resizeObjFn(slide, action.payload));
		},
		updateTextObjectStyle(state, action: PayloadAction<SlideParams<Parameters<typeof updateTextStyleFn>[1]>>) {
			changeSlide(state, action.payload.slideId, (slide) => updateTextStyleFn(slide, action.payload));
		},
		updateTextContent(state, action: PayloadAction<SlideParams<{ objectId: string; content: string }>>) {
			const { slideId, objectId, content } = action.payload;
			changeSlide(state, slideId, (slide) => updateTextContentFn(slide, objectId, content));
		},
		setSlideBackgroundColor(state, action: PayloadAction<SlideParams<{ color: string }>>) {
			changeSlide(state, action.payload.slideId, (slide) => setBgColorFn(slide, action.payload.color));
		},
		setSlideBackgroundImage(state, action: PayloadAction<SlideParams<{ imageUrl: string }>>) {
			changeSlide(state, action.payload.slideId, (slide) => setBgImageFn(slide, action.payload.imageUrl));
		},
		setSlideBackgroundGradient(state, action: PayloadAction<SlideParams<{ colors: string[]; angle?: number }>>) {
			changeSlide(state, action.payload.slideId, (slide) => setBgGradientFn(slide, action.payload.colors, action.payload.angle));
		},
		removeObject(state, action: PayloadAction<{ slideId: string; objectId: string }>) {
			const { slideId, objectId } = action.payload;
			changeSlide(state, slideId, (slide) => removeObjFn(slide, objectId));
			if (state.activeSlideId === slideId) {
				state.selectedObjectIds = state.selectedObjectIds.filter((id) => id !== objectId);
			}
		},
		clearSlideBackground(state, action: PayloadAction<{ slideId: string }>) {
			changeSlide(state, action.payload.slideId, clearBgFn);
		},
	},
});

export type { PresentationState };
export const {
	setPresentation, restorePresentation, setActiveSlide, toggleSelectObject, clearSelection, setPreviewMode,
	addSlide, removeSlides, moveSlide, duplicateSlide, updatePresentationName,
	moveSelectedObjects, resizeSelectedObject, removeSelectedObjects,
	addTextObject, addImageObject, removeObject, moveObject, resizeObject, updateTextObjectStyle,
	updateTextContent,
	setSlideBackgroundColor, setSlideBackgroundImage, setSlideBackgroundGradient, clearSlideBackground,
} = presentationSlice.actions;
export default presentationSlice.reducer;
