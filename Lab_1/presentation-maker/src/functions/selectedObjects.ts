import type { Presentation } from '../types/presentation.js';
import type { Slide } from '../types/slide.js';
import { moveObject, removeObject, resizeObject } from './objects.js';

function changeSlide(model: Presentation, slideId: string, change: (slide: Slide) => Slide): Presentation {
	if (model.activeSlideId !== slideId) return model;
	return { ...model, slides: model.slides.map((slide) => slide.id === slideId ? change(slide) : slide) };
}

function removeSelectedObjects(model: Presentation, params: { slideId: string; ids: string[] }): Presentation {
	return changeSlide(model, params.slideId, (slide) => params.ids.reduce(removeObject, slide));
}

type MoveParams = { slideId: string; positions: { objectId: string; x: number; y: number }[]; dx: number; dy: number };

function moveSelectedObjects(model: Presentation, params: MoveParams): Presentation {
	return changeSlide(model, params.slideId, (slide) => params.positions.reduce((updated, position) => moveObject(updated, {
		objectId: position.objectId,
		newX: position.x + params.dx,
		newY: position.y + params.dy,
	}), slide));
}

function resizeSelectedObject(model: Presentation, params: { slideId: string; objectId: string; newWidth: number; newHeight: number }): Presentation {
	return changeSlide(model, params.slideId, (slide) => resizeObject(slide, params));
}

export { removeSelectedObjects, moveSelectedObjects, resizeSelectedObject };
