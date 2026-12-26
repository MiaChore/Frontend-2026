// Пример: использование useDispatch в компоненте
// src/components/Toolbar.tsx
import type { Presentation } from '../../types/presentation.js';
import { useAppDispatch } from '../../store/hooks.js';
import { updatePresentationName, setPreviewMode } from '../../store/slices/presentationSlice.js';
import { useNavigate } from 'react-router-dom';
import ExportButton from '../ExportButton/ExportButton.js';
import ImportButton from '../ImportButton/ImportButton.js';
import type useServerSync from '../../hooks/useServerSync.js';
import { Button } from '../Button/Button.js';
import { TextInput } from '../TextInput/TextInput.js';
import { usePdfExport } from '../../hooks/usePdfExport.js';
import styles from './Toolbar.module.css';

type ToolbarProps = {
	presentation: Presentation;
	sync: ReturnType<typeof useServerSync>;
	canUndo: boolean;
	canRedo: boolean;
	onUndo: () => void;
	onRedo: () => void;
};

function Toolbar({ presentation, sync, canUndo, canRedo, onUndo, onRedo }: ToolbarProps) {
	const dispatch = useAppDispatch();
	const { exportToPdf, isExporting, error } = usePdfExport();
	const navigate = useNavigate();

	return (
		<header className={styles.toolbar}>
			<div className={styles.titleBar}>
				<Button className={styles.brand} text="Мои презентации" onClick={() => navigate('/')} />
				<TextInput placeholder="Название презентации" value={presentation.name}
				onChange={(name) => dispatch(updatePresentationName(name))} />
			</div>
			<div className={styles.ribbon}>
				<fieldset className={styles.control} disabled={!canUndo}>
					<Button text="Отменить" onClick={onUndo} />
				</fieldset>
				<fieldset className={styles.control} disabled={!canRedo}>
					<Button text="Повторить" onClick={onRedo} />
				</fieldset>
				<Button text={sync.error ? 'Повторить сохранение' : 'Сохранить'} onClick={sync.save} />
				{sync.status && <span role="status" className={`${styles.notice} ${styles.pending}`}>{sync.status}</span>}
				{sync.showSaved && <span role="status" className={`${styles.notice} ${styles.saved}`}>
					<svg width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true">
						<circle cx="10" cy="10" r="9" fill="currentColor" />
						<path d="M6 10l3 3 5-6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
					</svg>
					Сохранено
				</span>}
				<ExportButton presentation={presentation} />
				<ImportButton beforeImport={sync.save} />
				<fieldset className={styles.control} disabled={presentation.slides.length === 0 || isExporting}>
					<Button text={isExporting ? 'Экспортируется PDF…' : 'Экспорт PDF'} iconOnly icon={
						<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
							<path d="M5 2h10l4 4v16H5z M14 2v5h5" fill="none" stroke="currentColor" strokeWidth="1.5" />
							<text x="12" y="17" textAnchor="middle" fill="currentColor" fontSize="7" fontWeight="bold">PDF</text>
						</svg>
					}
						onClick={() => { void exportToPdf(presentation); }} />
				</fieldset>
				<fieldset className={styles.control} disabled={presentation.slides.length === 0}>
					<Button className={styles.present} text="Предпросмотр" onClick={() => dispatch(setPreviewMode(true))} />
				</fieldset>
			</div>
			{sync.error && <p className={styles.error} role="alert">{sync.error}</p>}
			{error && <p className={styles.error} role="alert">{error}</p>}
		</header>
	);
}

export { Toolbar };
