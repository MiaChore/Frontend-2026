import { PresentationSchema } from '../schemas/presentation.js';
import type { Presentation } from '../types/presentation.js';
import { generateId } from '../index.js';

function createPresentation(name: string): Presentation {
	const firstSlideId = generateId();
	return {
		id: generateId(),
		name: name,
		slides: [
			{
				id: firstSlideId,
				name: "Первый слайд",
				background: { type: 'none' },
				objects: [],
			}
		],
	};
}

function updatePresentationName(presentation: Presentation, name: string): Presentation {
	return {
		...presentation,
		name: name,
	};
}

function savePresentation(presentation: Presentation): string {
	return JSON.stringify(presentation)
}

function loadPresentation(json: string): Presentation {
	return PresentationSchema.parse(JSON.parse(json))
}

export { createPresentation, updatePresentationName, savePresentation, loadPresentation };
