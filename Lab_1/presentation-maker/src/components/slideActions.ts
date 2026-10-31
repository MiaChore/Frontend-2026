import type { Slide } from '../types/slide.js';
import { dispatch } from '../editor.js';

function updateActiveSlide(modifier: (slide: Slide) => Slide): void {
  dispatch((presentation) => ({
    ...presentation,
    slides: presentation.slides.map((slide) =>
      slide.id === presentation.activeSlideId ? modifier(slide) : slide,
    ),
  }));
}

export { updateActiveSlide };
