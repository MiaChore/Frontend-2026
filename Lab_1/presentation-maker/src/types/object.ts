import type { SlideObject } from '../schemas/presentation.js';

type TextObject = Extract<SlideObject, { type: 'text' }>;
type ImageObject = Extract<SlideObject, { type: 'image' }>;

export type { TextObject, ImageObject, SlideObject};
