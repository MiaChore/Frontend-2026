import { useCallback } from 'react';
import type { MouseEvent } from 'react';
import type { Slide } from '../types/slide.js';
import type { BeginGesture } from './useSlideGesture.js';
import { dispatch } from '../editor.js';
import { resizeSelectedObject } from '../functions/selectedObjects.js';

function useObjectResize(slide: Slide | undefined, ids: string[], begin: BeginGesture) {
	return useCallback((objectId: string, event: MouseEvent<HTMLDivElement>, svg: SVGSVGElement) => {
		if (!slide || event.button !== 0 || !ids.includes(objectId)) return;
		const object = slide.objects.find((item) => item.id === objectId);
		if (!object) return;
		event.stopPropagation();
		const gesture = {};
		begin(svg, event, (dx, dy) => {
			dispatch(resizeSelectedObject, {
				slideId: slide.id, objectId,
				newWidth: Math.max(30, object.width + dx),
				newHeight: Math.max(30, object.height + dy),
			}, gesture);
		});
	}, [slide, ids, begin]);
}

export { useObjectResize };
