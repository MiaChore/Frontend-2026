// Пример: подключение historySlice в store
// src/store/index.ts
import { combineReducers, configureStore, type UnknownAction } from '@reduxjs/toolkit';
import presentationReducer, { setPresentation, moveSelectedObjects, resizeSelectedObject, restorePresentation } from './slices/presentationSlice.js';
import historyReducer, { pushHistory, undo, redo, recordUndo, recordRedo, clearHistory } from './slices/historySlice.js';

const combined = combineReducers({ presentation: presentationReducer, history: historyReducer });
type RootState = ReturnType<typeof combined>;

function rootReducer(state: RootState | undefined, action: UnknownAction): RootState {
	if (state && (undo.match(action) || redo.match(action))) {
		const stack = undo.match(action) ? state.history.past : state.history.future;
		const target = stack[stack.length - 1];
		const current = state.presentation.presentation;
		if (!target || !current) return state;
		return {
			presentation: presentationReducer(state.presentation, restorePresentation(target)),
			history: historyReducer(state.history, undo.match(action) ? recordUndo(current) : recordRedo(current)),
		};
	}

	const next = combined(state, action);
	if (setPresentation.match(action)) {
		return { ...next, history: historyReducer(next.history, clearHistory()) };
	}
	const previous = state?.presentation.presentation;
	if (!previous || previous === next.presentation.presentation) return next;
	const gesture = moveSelectedObjects.match(action) || resizeSelectedObject.match(action) ? action.payload.gesture : null;
	return { ...next, history: historyReducer(next.history, pushHistory({ previous, gesture })) };
}

export const store = configureStore({ reducer: rootReducer });
export type { RootState };
export type AppDispatch = typeof store.dispatch;
