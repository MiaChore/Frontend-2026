import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

type Notice = { message: string; type: 'success' | 'error' | 'info' };

const uiSlice = createSlice({
	name: 'ui',
	initialState: { uploads: 0, toast: null as Notice | null },
	reducers: {
		startUpload(state) {
			state.uploads++;
		},
		finishUpload(state) {
			state.uploads--;
		},
		setToast(state, action: PayloadAction<Notice | null>) {
			state.toast = action.payload;
		},
	},
});

export const { setToast, startUpload, finishUpload } = uiSlice.actions;
export default uiSlice.reducer;
