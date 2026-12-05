import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPresentation } from '../functions/presentation.js';
import { createTestPresentation } from '../data.js';
import { store } from '../store/index.js';
import { setPresentation, setActiveSlide, updatePresentationName, addSlide, setPreviewMode, moveSelectedObjects } from '../store/slices/presentationSlice.js';
import { undo, redo } from '../store/slices/historySlice.js';
import * as selectors from '../store/slices/selectors.js';

const dispatch = store.dispatch;
const getState = () => selectors.getPresentation(store.getState());
const getCanUndo = () => selectors.getCanUndo(store.getState());
const getCanRedo = () => selectors.getCanRedo(store.getState());
const getHistoryState = () => ({ canUndo: getCanUndo(), canRedo: getCanRedo() });

beforeEach(() => {
	dispatch(setPresentation(createPresentation('Исходное название')));
	dispatch(setPreviewMode(false));
});

describe('История редактора', () => {
	it('Отменяет и повторяет действия в правильном порядке', () => {
		const initial = getState();
		expect(getHistoryState()).toEqual({ canUndo: false, canRedo: false });
		dispatch(undo());
		dispatch(redo());
		expect(getState()).toBe(initial);

		dispatch(updatePresentationName('Первое изменение'));
		dispatch(updatePresentationName('Второе изменение'));
		dispatch(undo());
		expect(getState()?.name).toBe('Первое изменение');
		dispatch(undo());
		expect(getState()).toBe(initial);
		expect(getCanUndo()).toBe(false);
		expect(getCanRedo()).toBe(true);
		dispatch(redo());
		expect(getState()?.name).toBe('Первое изменение');
		dispatch(redo());
		expect(getState()?.name).toBe('Второе изменение');
		expect(getCanRedo()).toBe(false);
	});

	it('Очищает повтор после нового действия', () => {
		dispatch(updatePresentationName('Отменённое название'));
		dispatch(undo());
		dispatch(addSlide({ slideName: 'Новый слайд' }));
		expect(getCanRedo()).toBe(false);
		dispatch(redo());
		expect(getState()?.name).toBe('Исходное название');
		expect(getState()?.slides).toHaveLength(2);
	});

	it('Сбрасывает историю при установке начальных данных', () => {
		dispatch(updatePresentationName('Изменение'));
		dispatch(undo());
		const replacement = createPresentation('Другая презентация');
		dispatch(setPresentation(replacement));
		expect(getHistoryState()).toEqual({ canUndo: false, canRedo: false });
		dispatch(undo());
		dispatch(redo());
		expect(getState()).toEqual(replacement);
	});

	it('Сохраняет исходные данные при изменении и восстановлении', () => {
		const initial = getState();
		dispatch(addSlide({ slideName: 'Второй слайд' }));
		const updated = getState();
		expect(initial?.slides).toHaveLength(1);
		expect(updated?.slides).toHaveLength(2);
		dispatch(undo());
		expect(getState()).toBe(initial);
		dispatch(redo());
		expect(getState()).toBe(updated);
		expect(initial?.slides).toHaveLength(1);
	});

	it('Объединяет обновления одного жеста в один шаг истории', () => {
		dispatch(setPresentation(createTestPresentation()));
		const initial = getState();
		const slideId = initial!.activeSlideId!;
		const move = (dx: number, gesture: string) => dispatch(moveSelectedObjects({
			slideId, positions: [{ objectId: initial!.slides[0].objects[0].id, x: 50, y: 50 }], dx, dy: 0, gesture,
		}));
		move(10, 'first');
		move(20, 'first');
		dispatch(undo());
		expect(getState()).toBe(initial);
		expect(getCanUndo()).toBe(false);
		dispatch(redo());
		const end = getState();
		expect(end?.slides[0].objects[0].x).toBe(70);
		move(30, 'second');
		dispatch(undo());
		expect(getState()).toBe(end);
	});

	it('Не меняет историю, если функция завершилась ошибкой', () => {
		dispatch(updatePresentationName('Изменение'));
		dispatch(undo());
		const initial = getState();
		expect(() => dispatch(setActiveSlide("missing"))).toThrow();
		expect(getState()).toBe(initial);
		expect(getHistoryState()).toEqual({ canUndo: false, canRedo: true });
	});

	it('Уведомляет несколько подписчиков и позволяет отписаться', () => {
		const render = vi.fn();
		const sync = vi.fn();
		const unsubscribeRender = store.subscribe(render);
		const unsubscribeSync = store.subscribe(sync);
		try {
			dispatch(updatePresentationName('Новое название'));
			expect(render).toHaveBeenCalledTimes(1);
			expect(sync).toHaveBeenCalledTimes(1);
			unsubscribeSync();
			dispatch(undo());
			expect(render).toHaveBeenCalledTimes(2);
			expect(sync).toHaveBeenCalledTimes(1);
		} finally {
			unsubscribeRender();
			unsubscribeSync();
		}
	});

	it('Не добавляет переключение предпросмотра в историю', () => {
		const initial = getState();
		dispatch(setPreviewMode(true));
		dispatch(setPreviewMode(false));
		expect(getState()).toBe(initial);
		expect(getHistoryState()).toEqual({ canUndo: false, canRedo: false });
	});

	it('Не добавляет действие без изменений и сохраняет возможность повтора', () => {
		dispatch(updatePresentationName('Изменение'));
		dispatch(undo());
		dispatch({ type: "test/noop" });
		expect(getHistoryState()).toEqual({ canUndo: false, canRedo: true });
	});
});
