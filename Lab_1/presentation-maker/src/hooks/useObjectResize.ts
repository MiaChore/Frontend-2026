import { useCallback } from 'react';
import type { MouseEvent } from 'react';
import type { Slide } from '../types/slide.js';
import type { BeginGesture } from './useSlideGesture.js';
import { useAppDispatch } from '../store/hooks.js';
import { nanoid } from '@reduxjs/toolkit';
import { resizeSelectedObject } from '../store/slices/presentationSlice.js';

function useObjectResize(slide: Slide | undefined, ids: string[], begin: BeginGesture) {
	const dispatch = useAppDispatch();
	return useCallback((objectId: string, event: MouseEvent<HTMLDivElement>, svg: SVGSVGElement) => {
		if (!slide || event.button !== 0 || !ids.includes(objectId)) return;
		const object = slide.objects.find((item) => item.id === objectId);
		if (!object) return;
		event.stopPropagation();
		const gesture = nanoid();
		begin(svg, event, (dx, dy) => {
			dispatch(resizeSelectedObject({
				gesture,
				slideId: slide.id, objectId,
				newWidth: Math.max(30, object.width + dx),
				newHeight: Math.max(30, object.height + dy),
			}));
		});
	}, [slide, ids, begin, dispatch]);
}

export { useObjectResize };
