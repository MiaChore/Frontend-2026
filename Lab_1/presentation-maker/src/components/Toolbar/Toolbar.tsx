import type { Presentation } from '../../types/presentation.js';
import { dispatch, setPreviewMode } from '../../editor.js';
import { addSlide } from '../../functions/slide.js';
import { updatePresentationName, savePresentation } from '../../functions/presentation.js';
import { Button } from '../Button/Button.js';
import { TextInput } from '../TextInput/TextInput.js';
import { ImageUploadButton } from '../ImageUploadButton/ImageUploadButton.js';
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

	function add(): void {
		dispatch((model) => {
			const updated = addSlide(model);
			return { ...updated, activeSlideId: updated.slides[updated.slides.length - 1].id };
		});
	}

	return (
		<header className={styles.toolbar}>
			<div className={styles.titleBar}>
				<span className={styles.brand}>Редактор презентаций</span>
				<TextInput placeholder="Название презентации" value={presentation.name}
				onChange={(name) => dispatch(updatePresentationName, name)} />
			</div>
			<div className={styles.ribbon}>
				<fieldset className={styles.control} disabled={!canUndo}>
					<Button text="Отменить" onClick={onUndo} />
				</fieldset>
				<fieldset className={styles.control} disabled={!canRedo}>
					<Button text="Повторить" onClick={onRedo} />
				</fieldset>
				<Button text="+ Слайд" onClick={add} />
				<fieldset className={styles.control} disabled={presentation.activeSlideId === null}>
					<ImageUploadButton slideId={presentation.activeSlideId} />
				</fieldset>
				<Button text="Сохранить" onClick={save} />
				<fieldset className={styles.control} disabled={presentation.slides.length === 0 || isExporting}>
					<Button text={isExporting ? 'Экспортируется PDF…' : 'Экспорт PDF'}
						onClick={() => { void exportToPdf(presentation); }} />
				</fieldset>
				<fieldset className={styles.control} disabled={presentation.slides.length === 0}>
					<Button className={styles.present} text="Предпросмотр" onClick={() => setPreviewMode(true)} />
				</fieldset>
			</div>
			{error && <p className={styles.error} role="alert">{error}</p>}
		</header>
	);
}

export { Toolbar };
