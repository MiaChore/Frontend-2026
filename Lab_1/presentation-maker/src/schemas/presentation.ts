// src/schemas/presentation.ts
import { z } from 'zod';

z.config(z.locales.ru());

// Схемы
const imageUrl = z.string().min(1);
export const BackgroundSchema = z.discriminatedUnion('type', [
	z.object({ type: z.literal('none') }),
	z.object({ type: z.literal('color'), color: z.string() }),
	z.object({ type: z.literal('image'), imageUrl }),
	z.object({ type: z.literal('gradient'), colors: z.array(z.string()).min(2), angle: z.number().optional() }),
]);

const bounds = {
	id: z.string().min(1),
	x: z.number(),
	y: z.number(),
	width: z.number().positive(),
	height: z.number().positive(),
};
export const SlideObjectSchema = z.discriminatedUnion('type', [
	z.object({
		...bounds, type: z.literal('text'), content: z.string(),
		fontFamily: z.string(), fontSize: z.number().positive(), fontColor: z.string(),
	}),
	z.object({ ...bounds, type: z.literal('image'), imageUrl }),
]);

function uniqueIds(items: { id: string }[]) {
	return new Set(items.map(item => item.id)).size === items.length;
}

export const SlideSchema = z.object({
	id: z.string().min(1),
	name: z.string(),
	background: BackgroundSchema,
	objects: z.array(SlideObjectSchema).refine(uniqueIds, 'Повторяются идентификаторы объектов'),
});

export const PresentationSchema = z.object({
	id: z.string().min(1),
	name: z.string().min(1).max(200).refine(value => value.trim().length > 0, 'Укажите название'),
	slides: z.array(SlideSchema).refine(uniqueIds, 'Повторяются идентификаторы слайдов'),
});

// Типы выводятся автоматически — НЕ пишутся вручную
export type Background = z.infer<typeof BackgroundSchema>;
export type SlideObject = z.infer<typeof SlideObjectSchema>;
export type Slide = z.infer<typeof SlideSchema>;
export type Presentation = z.infer<typeof PresentationSchema>;
export type PresentationInput = Presentation;
