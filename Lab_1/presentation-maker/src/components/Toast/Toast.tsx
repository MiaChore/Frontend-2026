// src/components/Toast.tsx
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '../../store/hooks.js';
import type { RootState } from '../../store/index.js';
import { setToast } from '../../store/slices/uiSlice.js';
import styles from './Toast.module.css';

function Toast() {
	const toast = useSelector((state: RootState) => state.ui.toast);
	const dispatch = useAppDispatch();
	useEffect(() => {
		if (!toast) return;
		const timer = setTimeout(() => dispatch(setToast(null)), 3000);
		return () => clearTimeout(timer);
	}, [toast, dispatch]);
	if (!toast) return null;
	return <div role="status" className={styles.toast + ' ' + styles[toast.type]}>{toast.message}</div>;
}

export default Toast;
