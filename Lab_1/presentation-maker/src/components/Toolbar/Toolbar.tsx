// Пример: использование useDispatch в компоненте
// src/components/Toolbar.tsx
import type { Presentation } from '../../types/presentation.js';
import { useAppDispatch } from '../../store/hooks.js';
import { updatePresentationName, setPreviewMode } from '../../store/slices/presentationSlice.js';
import { savePresentation } from '../../functions/presentation.js';
import { Button } from '../Button/Button.js';
import { TextInput } from '../TextInput/TextInput.js';
import { usePdfExport } from '../../hooks/usePdfExport.js';
import styles from './Toolbar.module.css';

type ToolbarProps = {
	presentation: Presentation;
	canUndo: boolean;
	canRedo: boolean;
	onUndo: () => void;
	onRedo: () => void;
};

function Toolbar({ presentation, canUndo, canRedo, onUndo, onRedo }: ToolbarProps) {
	const dispatch = useAppDispatch();
	const { exportToPdf, isExporting, error } = usePdfExport();
	function save(): void {
		const blob = new Blob([savePresentation(presentation)], { type: 'application/json' });
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = 'презентация.json';
		link.click();
		URL.revokeObjectURL(url);
	}

	return (
		<header className={styles.toolbar}>
			<div className={styles.titleBar}>
				<span className={styles.brand}>Редактор презентаций</span>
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
				<Button text="Сохранить" onClick={save} />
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
			{error && <p className={styles.error} role="alert">{error}</p>}
		</header>
	);
}

export { Toolbar };
