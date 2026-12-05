import { useCallback } from 'react';
import type { MouseEvent } from 'react';
import type { Slide } from '../types/slide.js';
import type { BeginGesture } from './useSlideGesture.js';
import { useAppDispatch } from '../store/hooks.js';
import { nanoid } from '@reduxjs/toolkit';
import { moveSelectedObjects } from '../store/slices/presentationSlice.js';

function useObjectDrag(slide: Slide | undefined, ids: string[], begin: BeginGesture) {
	const dispatch = useAppDispatch();
	return useCallback((objectId: string, event: MouseEvent<SVGGElement>) => {
		const svg = event.currentTarget.ownerSVGElement;
		if (!slide || !svg || event.button !== 0 || event.shiftKey || !ids.includes(objectId)) return;
		const gesture = nanoid();
		const positions = slide.objects.filter((item) => ids.includes(item.id))
			.map((item) => ({ objectId: item.id, x: item.x, y: item.y }));
		begin(svg, event, (dx, dy) => {
			dispatch(moveSelectedObjects({ slideId: slide.id, positions, dx, dy, gesture }));
		});
	}, [slide, ids, begin, dispatch]);
}

export { useObjectDrag };
