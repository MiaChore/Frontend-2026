import type { Presentation } from '../schemas/presentation.js';
import { getAuth } from './auth.js';

function storageKey(presentationId: string) {
	const userId = getAuth()?.id;
	return userId ? `presentation-maker:last-slide:${userId}:${presentationId}` : null;
}

function getLastSlide(presentation: Presentation) {
	const key = storageKey(presentation.id);
	try {
		const id = key && localStorage.getItem(key);
		return presentation.slides.find(slide => slide.id === id) ?? presentation.slides[0];
	} catch {
		return presentation.slides[0];
	}
}

function rememberSlide(presentationId: string, slideId: string | null) {
	const key = storageKey(presentationId);
	if (!key) return;
	try {
		if (slideId === null) localStorage.removeItem(key);
		else localStorage.setItem(key, slideId);
	} catch {
		return;
	}
}

export { getLastSlide, rememberSlide };
