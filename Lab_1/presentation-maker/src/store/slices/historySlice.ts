// Пример: slice для управления историей undo/redo
// src/store/slices/historySlice.ts
import { createAction, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Presentation } from '../../types/presentation.js';

interface HistoryState {
	past: Presentation[];
	future: Presentation[];
	lastGesture: string | null;
	saved?: Presentation;
}

const initialState: HistoryState = { past: [], future: [], lastGesture: null };

const historySlice = createSlice({
	name: 'history',
	initialState,
	reducers: {
		pushHistory(state, action: PayloadAction<Presentation | { previous: Presentation; gesture: string | null }>) {
			if ('slides' in action.payload) {
				state.saved = action.payload;
				return;
			}
			const { previous, gesture } = action.payload;
			if (gesture === null || gesture !== state.lastGesture) state.past.push(previous);
			state.future = [];
			state.lastGesture = gesture;
		},
		recordUndo(state, action: PayloadAction<Presentation>) {
			if (!state.past.length) return;
			state.past.pop();
			state.future.push(action.payload);
			state.lastGesture = null;
		},
		recordRedo(state, action: PayloadAction<Presentation>) {
			if (!state.future.length) return;
			state.future.pop();
			state.past.push(action.payload);
			state.lastGesture = null;
		},
		clearHistory() {
			return initialState;
		},
	},
});

export const undo = createAction('history/undo');
export const redo = createAction('history/redo');
export const { pushHistory, recordUndo, recordRedo, clearHistory } = historySlice.actions;
export default historySlice.reducer;
