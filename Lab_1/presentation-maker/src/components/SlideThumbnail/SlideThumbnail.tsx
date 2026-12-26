// src/components/SlideThumbnail.tsx
import type { Slide } from '../../schemas/presentation.js';
import { SlidePreview } from '../SlidePreview/SlidePreview.js';
import styles from './SlideThumbnail.module.css';

export default function SlideThumbnail({ slide, remaining }: { slide: Slide; remaining: number }) {
	return <div className={styles.thumbnail}>
		<SlidePreview slide={slide} />
		{remaining > 0 && (
			<span className={styles.slideCount} role="img" aria-label={`Дополнительных слайдов: ${remaining}`}
				title={`Всего слайдов: ${remaining + 1}`}>
				<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor"
					strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
					<rect x="4.5" y="2.5" width="10" height="8" rx="1.5" />
					<path d="M1.5 6v6a1.5 1.5 0 0 0 1.5 1.5h8" />
				</svg>
				+{remaining}
			</span>
		)}
	</div>;
}
