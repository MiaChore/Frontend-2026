// src/store/slices/serverSlice.ts
import { createAsyncThunk, createSlice, isAnyOf } from '@reduxjs/toolkit';
import { getPresentation, getPresentations, savePresentation, deletePresentation } from '../../services/presentation.js';
import type { Presentation } from '../../schemas/presentation.js';

// Загрузка списка презентаций
export const fetchPresentations = createAsyncThunk('server/fetchPresentations', getPresentations);
// Загрузка одной презентации
export const fetchPresentation = createAsyncThunk('server/fetchPresentation', getPresentation);
// Сохранение презентации
export const savePresentationAsync = createAsyncThunk('server/savePresentation',
	async (presentation: Presentation) => savePresentation(presentation));
// Создание новой презентации
export const createPresentationAsync = createAsyncThunk('server/createPresentationAsync',
	async (presentation: Presentation) => savePresentation(presentation, true));
// Удаление презентации
export const removePresentationAsync = createAsyncThunk('server/removePresentationAsync', deletePresentation);

interface ServerState {
	status: 'idle' | 'loading' | 'saving' | 'error';
	error: string | null;
}

const initialState: ServerState = { status: 'idle', error: null };
const operations = [fetchPresentations, fetchPresentation, savePresentationAsync, createPresentationAsync, removePresentationAsync];
const serverSlice = createSlice({
	name: 'server',
	initialState,
	reducers: {
		clearError() {
			return initialState;
		},
	},
	extraReducers: builder => {
		builder.addMatcher(isAnyOf(...operations.map(op => op.pending)), (state, action) => {
			state.status = savePresentationAsync.pending.match(action) ? 'saving' : 'loading';
			state.error = null;
		}).addMatcher(isAnyOf(...operations.map(op => op.fulfilled)), () => initialState)
			.addMatcher(isAnyOf(...operations.map(op => op.rejected)), (state, action) => {
				state.status = 'error';
				state.error = action.error.message ?? 'Ошибка сервера';
			});
	},
});

export const { clearError } = serverSlice.actions;
export default serverSlice.reducer;
