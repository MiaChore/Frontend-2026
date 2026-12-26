// src/utils/validate.ts
import { PresentationSchema } from '../schemas/presentation.js';

/**
 * Валидирует презентацию по Zod-схеме.
 * Возвращает { ok: true, data } при успехе или { ok: false, errors } при ошибке.
 */
type ValidationResult =
	| { ok: true; data: ReturnType<typeof PresentationSchema.parse> }
	| { ok: false; errors: string[] };

export function validatePresentation(data: unknown): ValidationResult {
	const result = PresentationSchema.safeParse(data);
	if (result.success) return { ok: true, data: result.data };
	// Формируем читаемый список ошибок
	const errors = result.error.issues.map(issue => {
		const path = issue.path.map(String).join('.');
		return path ? `${path}: ${issue.message}` : issue.message;
	});
	return { ok: false, errors };
}
