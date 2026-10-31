import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPresentation, updatePresentationName } from '../functions/presentation.js';
import { addSlide } from '../functions/slide.js';
import {
    addEditorChangeHandler, dispatch, getCanRedo, getCanUndo, getHistoryState,
    getState, redo, setInitialState, setPreviewMode, undo,
} from '../editor.js';

beforeEach(() => {
    setInitialState(createPresentation('Исходное название'));
    setPreviewMode(false);
});

describe('История редактора', () => {
    it('Отменяет и повторяет действия в правильном порядке', () => {
        const initial = getState();
        expect(getHistoryState()).toEqual({ canUndo: false, canRedo: false });
        undo();
        redo();
        expect(getState()).toBe(initial);

        dispatch(updatePresentationName, 'Первое изменение');
        dispatch(updatePresentationName, 'Второе изменение');
        undo();
        expect(getState()?.name).toBe('Первое изменение');
        undo();
        expect(getState()).toBe(initial);
        expect(getCanUndo()).toBe(false);
        expect(getCanRedo()).toBe(true);
        redo();
        expect(getState()?.name).toBe('Первое изменение');
        redo();
        expect(getState()?.name).toBe('Второе изменение');
        expect(getCanRedo()).toBe(false);
    });

    it('Очищает повтор после нового действия', () => {
        dispatch(updatePresentationName, 'Отменённое название');
        undo();
        dispatch(addSlide, 'Новый слайд');
        expect(getCanRedo()).toBe(false);
        redo();
        expect(getState()?.name).toBe('Исходное название');
        expect(getState()?.slides).toHaveLength(2);
    });

    it('Сбрасывает историю при установке начальных данных', () => {
        dispatch(updatePresentationName, 'Изменение');
        undo();
        const replacement = createPresentation('Другая презентация');
        setInitialState(replacement);
        expect(getHistoryState()).toEqual({ canUndo: false, canRedo: false });
        undo();
        redo();
        expect(getState()).toBe(replacement);
    });

    it('Сохраняет исходные данные при изменении и восстановлении', () => {
        const initial = getState();
        dispatch(addSlide, 'Второй слайд');
        const updated = getState();
        expect(initial?.slides).toHaveLength(1);
        expect(updated?.slides).toHaveLength(2);
        undo();
        expect(getState()).toBe(initial);
        redo();
        expect(getState()).toBe(updated);
        expect(initial?.slides).toHaveLength(1);
    });

    it('Объединяет обновления одного жеста в один шаг истории', () => {
        const initial = getState();
        const gesture = {};
        dispatch(updatePresentationName, 'Промежуточное значение', gesture);
        dispatch(updatePresentationName, 'Конечное значение', gesture);
        undo();
        expect(getState()).toBe(initial);
        expect(getCanUndo()).toBe(false);
        redo();
        expect(getState()?.name).toBe('Конечное значение');

        dispatch(updatePresentationName, 'Другой жест', {});
        undo();
        expect(getState()?.name).toBe('Конечное значение');
    });

    it('Не меняет историю, если функция завершилась ошибкой', () => {
        dispatch(updatePresentationName, 'Изменение');
        undo();
        const initial = getState();
        expect(() => dispatch(() => {
            throw new Error('Не удалось выполнить действие');
        })).toThrow('Не удалось выполнить действие');
        expect(getState()).toBe(initial);
        expect(getHistoryState()).toEqual({ canUndo: false, canRedo: true });
    });

    it('Уведомляет несколько подписчиков и позволяет отписаться', () => {
        const render = vi.fn();
        const sync = vi.fn();
        const unsubscribeRender = addEditorChangeHandler(render);
        const unsubscribeSync = addEditorChangeHandler(sync);
        try {
            dispatch(updatePresentationName, 'Новое название');
            expect(render).toHaveBeenCalledTimes(1);
            expect(sync).toHaveBeenCalledTimes(1);
            unsubscribeSync();
            undo();
            expect(render).toHaveBeenCalledTimes(2);
            expect(sync).toHaveBeenCalledTimes(1);
        } finally {
            unsubscribeRender();
            unsubscribeSync();
        }
    });

    it('Не добавляет переключение предпросмотра в историю', () => {
        const initial = getState();
        setPreviewMode(true);
        setPreviewMode(false);
        expect(getState()).toBe(initial);
        expect(getHistoryState()).toEqual({ canUndo: false, canRedo: false });
    });

    it('Не добавляет действие без изменений и сохраняет возможность повтора', () => {
        dispatch(updatePresentationName, 'Изменение');
        undo();
        dispatch((model) => model);
        expect(getHistoryState()).toEqual({ canUndo: false, canRedo: true });
    });
});
