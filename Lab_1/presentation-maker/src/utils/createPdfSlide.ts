import type { Slide } from '../types/slide.js';

function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const timer = window.setTimeout(() => {
      reject(new Error('Не удалось загрузить изображение для PDF.'));
    }, 15000);

    image.crossOrigin = 'anonymous';
    image.onload = () => {
      window.clearTimeout(timer);
      resolve(image);
    };
    image.onerror = () => {
      window.clearTimeout(timer);
      reject(new Error('Не удалось загрузить изображение для PDF.'));
    };
    image.src = source;
  });
}

async function createPdfSlide(slide: Slide): Promise<HTMLDivElement> {
  const page = document.createElement('div');
  Object.assign(page.style, {
    position: 'relative', width: '960px', height: '540px', overflow: 'hidden',
    margin: '0', padding: '0', backgroundColor: '#ffffff',
  });

  switch (slide.background.type) {
    case 'none':
      break;
    case 'color':
      page.style.backgroundColor = slide.background.color;
      break;
    case 'image':
      await loadImage(slide.background.imageUrl);
      page.style.backgroundImage = `url(${JSON.stringify(slide.background.imageUrl)})`;
      page.style.backgroundSize = 'cover';
      page.style.backgroundPosition = 'center';
      break;
    case 'gradient':
      if (slide.background.colors.length === 1) {
        page.style.backgroundColor = slide.background.colors[0];
      } else if (slide.background.colors.length > 1) {
        page.style.backgroundImage = `linear-gradient(${slide.background.angle ?? 0}deg, ${slide.background.colors.join(', ')})`;
      }
      break;
  }

  for (const object of slide.objects) {
    const element = document.createElement('div');
    Object.assign(element.style, {
      position: 'absolute', left: `${object.x}px`, top: `${object.y}px`,
      width: `${object.width}px`, height: `${object.height}px`,
      overflow: 'hidden', margin: '0', padding: '0',
    });

    if (object.type === 'text') {
      element.textContent = object.content;
      Object.assign(element.style, {
        fontFamily: object.fontFamily, fontSize: `${object.fontSize}px`, color: object.fontColor,
        whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', lineHeight: '1.2',
      });
    } else {
      const image = await loadImage(object.imageUrl);
      const scale = Math.min(object.width / image.naturalWidth, object.height / image.naturalHeight);
      const width = image.naturalWidth * scale;
      const height = image.naturalHeight * scale;
      Object.assign(image.style, {
        position: 'absolute', width: `${width}px`, height: `${height}px`,
        left: `${(object.width - width) / 2}px`, top: `${(object.height - height) / 2}px`,
      });
      element.append(image);
    }
    page.append(element);
  }

  return page;
}

export { createPdfSlide };
