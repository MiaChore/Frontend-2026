import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPresentation } from '../functions/presentation.js';
import { createTestPresentation } from '../data.js';
import { store } from '../store/index.js';
import { setPresentation, setActiveSlide, updatePresentationName, addSlide, setPreviewMode, moveSelectedObjects } from '../store/slices/presentationSlice.js';
import { undo, redo, pushHistory } from '../store/slices/historySlice.js';
import * as selectors from '../store/slices/selectors.js';
import * as actions from '../store/slices/presentationSlice.js';
import type { UnknownAction } from '@reduxjs/toolkit';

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
	it('Отменяет и повторяет правки слайдов и объектов по одной операции, включая выбор цвета', () => {
		const snapshots = [getState()!];
		function step(...changes: UnknownAction[]) {
			for (const change of changes) dispatch(change);
			const current = getState()!;
			expect(current).not.toEqual(snapshots[snapshots.length - 1]);
			snapshots.push(current);
		}

		const slideId = snapshots[0].slides[0].id;
		const bounds = { slideId, x: 10, y: 20, width: 200, height: 100 };
		const font = { fontFamily: 'Arial', fontSize: 24, fontColor: '#000000' };
		const imageUrl = 'https://example.com/image.png';
		step(updatePresentationName('Новая презентация'));
		step(actions.updateSlideName({ slideId, name: 'Начало' }));
		step(actions.setSlideBackgroundColor({ slideId, color: '#113355', gesture: 'фон' }),
			actions.setSlideBackgroundColor({ slideId, color: '#225566', gesture: 'фон' }));
		step(actions.setSlideBackgroundGradient({ slideId, colors: ['#ffffff', '#000000'] }));
		step(actions.setSlideBackgroundImage({ slideId, imageUrl }));
		step(actions.clearSlideBackground({ slideId }));
		step(actions.addTextObject({ ...bounds, ...font, content: 'Текст' }));
		const objectId = getState()!.slides[0].objects[0].id;
		const text = { slideId, objectId };
		const color = (fontColor: string, gesture: string) =>
			actions.updateTextObjectStyle({ ...text, ...font, fontColor, gesture });
		step(color('#111111', 'цвет 1'), color('#222222', 'цвет 1'), color('#333333', 'цвет 1'));
		dispatch(pushHistory(getState()!));
		step(color('#444444', 'цвет 2'), color('#555555', 'цвет 2'));
		step(actions.updateTextObjectStyle({ ...text, ...font, fontColor: '#555555', fontFamily: 'Georgia' }));
		step(actions.updateTextObjectStyle({ ...text, ...font, fontSize: 10, gesture: 'размер' }),
			actions.updateTextObjectStyle({ ...text, ...font, fontSize: 100, gesture: 'размер' }));
		step(actions.updateTextContent({ ...text, content: 'Изменено' }));
		step(actions.moveObject({ ...text, newX: 30, newY: 40 }));
		step(actions.resizeObject({ ...text, newWidth: 250, newHeight: 125 }));
		step(actions.resizeSelectedObject({ ...text, newWidth: 270, newHeight: 135, gesture: 'рамка' }),
			actions.resizeSelectedObject({ ...text, newWidth: 300, newHeight: 150, gesture: 'рамка' }));
		step(actions.addImageObject({ ...bounds, imageUrl }));
		const imageId = getState()!.slides[0].objects[1].id;
		step(actions.removeSelectedObjects({ slideId, ids: [objectId, imageId] }));
		step(actions.addImageObject({ ...bounds, imageUrl }));
		step(actions.removeObject({ slideId, objectId: getState()!.slides[0].objects[0].id }));
		step(addSlide({}));
		step(actions.moveSlide({ slideId, newIndex: 1 }));
		step(actions.duplicateSlide({ slideId }));
		step(actions.removeSlides({ slideIds: [slideId] }));

		for (const snapshot of snapshots.slice(0, -1).reverse()) {
			dispatch(undo());
			expect(getState()).toEqual(snapshot);
		}
		expect(getCanUndo()).toBe(false);
		for (const snapshot of snapshots.slice(1)) {
			dispatch(redo());
			expect(getState()).toEqual(snapshot);
		}
		expect(getCanRedo()).toBe(false);
	});

	it('Хранит выбор слайда отдельно от презентации и истории', () => {
		dispatch(addSlide({}));
		const model = getState()!;
		const history = store.getState().history;
		dispatch(setActiveSlide(model.slides[0].id));
		expect(selectors.getActiveSlideId(store.getState())).toBe(model.slides[0].id);
		expect(getState()).toBe(model);
		expect(model).not.toHaveProperty('activeSlideId');
		expect(store.getState().history).toBe(history);
	});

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
		const slideId = selectors.getActiveSlideId(store.getState())!;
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
