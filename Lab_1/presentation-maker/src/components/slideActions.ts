import type { Slide } from '../types/slide.js';
import { dispatch } from '../editor.js';
import { addImageObject } from '../functions/objects.js';

function updateActiveSlide(modifier: (slide: Slide) => Slide): void {
  dispatch((presentation) => ({
    ...presentation,
    slides: presentation.slides.map((slide) =>
      slide.id === presentation.activeSlideId ? modifier(slide) : slide,
    ),
  }));
}

function addImageToActiveSlide(): void {
  const imageUrl = window.prompt('Введите адрес изображения');
  if (!imageUrl?.trim()) return;
  updateActiveSlide((slide) => addImageObject(slide, {
    imageUrl: imageUrl.trim(), x: 50, y: 50, width: 320, height: 200,
  }));
}

export { updateActiveSlide, addImageToActiveSlide };
