import { useCallback, useEffect, useRef } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';

type ApplyDelta = (dx: number, dy: number) => void;

function useSlideGesture(slideId: string | null) {
	const active = useRef<((event: MouseEvent) => void) | null>(null);
	const ignoreClick = useRef(false);
	const timer = useRef<number | undefined>(undefined);

	const cancel = useCallback(() => {
		active.current = null;
		ignoreClick.current = false;
		window.clearTimeout(timer.current);
	}, []);

	const begin = useCallback((svg: SVGSVGElement, event: ReactMouseEvent, apply: ApplyDelta) => {
		const matrix = svg.getScreenCTM();
		if (!matrix) return;
		cancel();
		event.preventDefault();
		svg.focus();
		const start = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
		let lastX = event.clientX;
		let lastY = event.clientY;
		active.current = (next) => {
			if (next.clientX === lastX && next.clientY === lastY) return;
			const currentMatrix = svg.getScreenCTM();
			if (!currentMatrix) return;
			lastX = next.clientX;
			lastY = next.clientY;
			next.preventDefault();
			const point = new DOMPoint(lastX, lastY).matrixTransform(currentMatrix.inverse());
			ignoreClick.current = true;
			apply(point.x - start.x, point.y - start.y);
		};
	}, [cancel]);

	useEffect(() => {
		function move(event: MouseEvent) {
			active.current?.(event);
		}
		function end(event: MouseEvent) {
			if (!active.current) return;
			move(event);
			active.current = null;
			timer.current = window.setTimeout(() => { ignoreClick.current = false; }, 0);
		}
		document.addEventListener('mousemove', move);
		document.addEventListener('mouseup', end);
		return () => {
			document.removeEventListener('mousemove', move);
			document.removeEventListener('mouseup', end);
			cancel();
		};
	}, [slideId, cancel]);

	return { begin, cancel, ignoreClick };
}

export { useSlideGesture };
export type BeginGesture = ReturnType<typeof useSlideGesture>['begin'];
