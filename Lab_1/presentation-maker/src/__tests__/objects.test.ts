import { describe, it, expect } from 'vitest';
import { createPresentation, addTextObject, addImageObject, moveObject, 
    resizeObject, updateTextObjectStyle, removeObject} from '../index.js';

describe('Добавление текстового объекта', () => {
    it('Должен добавлять текстовый объект на слайд', () => {
        const presentation = createPresentation('Моя презентация');
        expect(presentation.slides[0].objects.length).toBe(0);
        const addedTextObject = addTextObject(presentation.slides[0], {
            content: 'Пепе шнеле', x: 10, y: 20, width: 200, height: 100,
            fontFamily: 'Arial', fontSize: 16, fontColor: 'black',
        });
        const textObject = addedTextObject.objects[0];
        expect(addedTextObject.objects).toHaveLength(1);
        expect(presentation.slides[0].objects).toHaveLength(0);
        expect(textObject).toBeDefined();
        expect(textObject.type).toBe('text');
    });
});

describe('Добавление изображения', () => {
    it('Должен добавлять изображение на слайд', () => {
        const presentation = createPresentation('Моя презентация');
        expect(presentation.slides[0].objects.length).toBe(0);
        const addedImageObject = addImageObject(presentation.slides[0], {
            imageUrl: '../../../versions.png', x: 10, y: 20, width: 200, height: 100,
        });
        const imageObject = addedImageObject.objects[0];
        expect(addedImageObject.objects).toHaveLength(1);
        expect(presentation.slides[0].objects).toHaveLength(0);
        expect(imageObject).toBeDefined();
        expect(imageObject.type).toBe('image');
    });
});

describe('Перемещение объекта', () => {
    it('Должен перемещать объект в новую позицию на слайде', () => {
        const presentation = createPresentation('Моя презентация');
        const slideWithText = addTextObject(presentation.slides[0], {
            content: 'Пепе шнеле', x: 10, y: 20, width: 200, height: 100,
            fontFamily: 'Arial', fontSize: 16, fontColor: 'black',
        });
        const textObject = slideWithText.objects[0];
        const movedObject = moveObject(slideWithText, { objectId: textObject.id, newX: 50, newY: 60 });
        expect(slideWithText.objects[0].x).toBe(10);
        expect(slideWithText.objects[0].y).toBe(20);
        expect(movedObject.objects[0].x).toBe(50);
        expect(movedObject.objects[0].y).toBe(60);
    });
});

describe('Изменение размера объекта', () => {
    it('Должен изменять размер объекта на слайде', () => {
        const presentation = createPresentation('Моя презентация');
        const slideWithText = addTextObject(presentation.slides[0], {
            content: 'Пепе шнеле', x: 10, y: 20, width: 200, height: 100,
            fontFamily: 'Arial', fontSize: 16, fontColor: 'black',
        });
        const textObject = slideWithText.objects[0];
        const resizedObject = resizeObject(slideWithText, { objectId: textObject.id, newWidth: 250, newHeight: 150 });
        expect(slideWithText.objects[0].width).toBe(200);
        expect(slideWithText.objects[0].height).toBe(100);
        expect(resizedObject.objects[0].width).toBe(250);
        expect(resizedObject.objects[0].height).toBe(150);
    });
});

describe('Изменение стиля текста', () => {
    it('Должен обновлять стиль текстового объекта на слайде', () => {
        const presentation = createPresentation('Моя презентация');
        const slideWithText = addTextObject(presentation.slides[0], {
            content: 'Пепе шнеле', x: 10, y: 20, width: 200, height: 100,
            fontFamily: 'Arial', fontSize: 16, fontColor: 'black',
        });
        const textObject = slideWithText.objects[0];
        const updatedObject = updateTextObjectStyle(slideWithText, {
            objectId: textObject.id, fontFamily: 'Times New Roman', fontSize: 18, fontColor: 'blue',
        });
        if (slideWithText.objects[0].type !== 'text') {
            throw new Error('Объект не является текстовым объектом');
        }
        expect(slideWithText.objects[0].fontFamily).toBe('Arial');
        expect(slideWithText.objects[0].fontSize).toBe(16);
        expect(slideWithText.objects[0].fontColor).toBe('black');

        if (!updatedObject.objects[0] || updatedObject.objects[0].type !== 'text') {
            throw new Error('Объект не найден или не является текстовым объектом');
        }
        expect(updatedObject.objects[0].fontFamily).toBe('Times New Roman');
        expect(updatedObject.objects[0].fontSize).toBe(18);
        expect(updatedObject.objects[0].fontColor).toBe('blue');
    });
});

describe('Удаление объекта', () => {
    it('Должен удалять объект со слайда', () => {
        const presentation = createPresentation('Моя презентация');
        const slideWithText = addTextObject(presentation.slides[0], {
            content: 'Пепе шнеле', x: 10, y: 20, width: 200, height: 100,
            fontFamily: 'Arial', fontSize: 16, fontColor: 'black',
        });
        const textObject = slideWithText.objects[0];
        expect(slideWithText.objects).toHaveLength(1);
        const removedObject = removeObject(slideWithText, textObject.id);
        expect(removedObject.objects).toHaveLength(0);
        expect(slideWithText.objects).toHaveLength(1);
    });
});
