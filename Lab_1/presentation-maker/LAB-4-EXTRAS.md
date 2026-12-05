# Лабораторная № 4. Что я добавил по своему желанию

По заданию нужно уметь перемещать слайды и экспортировать PDF. Стрелки под миниатюрой и кнопка в виде документа — мои решения для этих операций. Ниже собраны эти и другие доработки, которые я выбрал для редактора.

## 1. Оформил редактор в стиле хаори Зеницу

В шапке цвет переходит от жёлтого к оранжевому. Поверх градиента повторяется небольшой узор из светлых треугольников. Слева узор почти прозрачный, поэтому название редактора остаётся читаемым. Кнопки однотонные: при наведении они светлеют, а при нажатии плавно становятся золотистыми.

- [App.module.css:6](src/components/App/App.module.css#L6) — цвета и направление градиента.
- [Toolbar.module.css:17](src/components/Toolbar/Toolbar.module.css#L17) — фон шапки. Ниже расположен узор, а [строка 28](src/components/Toolbar/Toolbar.module.css#L28) задаёт его плавное проявление.
- [Button.module.css:8](src/components/Button/Button.module.css#L8) — обычный цвет кнопки, [строка 10](src/components/Button/Button.module.css#L10) — длительность перехода, [строка 19](src/components/Button/Button.module.css#L19) — оформление при нажатии.

## 2. Добавил редактирование надписи прямо на слайде

Кнопка «Добавить надпись» сразу создаёт блок со словом «Текст». По двойному щелчку открывается поле ввода, и содержимое выделяется. Можно сразу печатать. Щелчок вне поля сохраняет правку, а Escape возвращает текст, который был до редактирования.

| Где показать | Как это работает |
|---|---|
| [SlideProperties.tsx:23](src/components/SlideProperties/SlideProperties.tsx#L23) и [строка 47](src/components/SlideProperties/SlideProperties.tsx#L47) | Здесь заданы начальное содержимое и кнопка создания надписи. |
| [SlideObject.tsx:50](src/components/SlideObject/SlideObject.tsx#L50) и [строка 23](src/components/SlideObject/SlideObject.tsx#L23) | Двойной щелчок включает режим редактирования. Внутри объекта появляется многострочное поле с текущим текстом. |
| [SlideObject.tsx:32](src/components/SlideObject/SlideObject.tsx#L32) и [Workspace.tsx:33](src/components/Workspace/Workspace.tsx#L33) | Когда поле теряет фокус, изменённый текст передаётся в рабочую область. Она отправляет действие в Redux. |
| [presentationSlice.ts:138](src/store/slices/presentationSlice.ts#L138) и [objects.ts:132](src/functions/objects.ts#L132) | Обработчик находит слайд, а функция обновляет содержимое текстового объекта по ID. Изменение можно отменить через Ctrl+Z. |

**Как показать на защите.** Добавить надпись, дважды щёлкнуть по слову «Текст», написать «План выступления» и щёлкнуть рядом. Новая надпись появится и на миниатюре слева.

## 3. Изменил поведение панели фона

Цвет можно выбирать в палитре несколько раз подряд. После выбора цвета всё ещё можно загрузить фотографию. Когда фоном становится фотография, панель показывает «Убрать фон». После удаления фотографии снова доступны палитра и загрузка.

[SlideProperties.tsx:35](src/components/SlideProperties/SlideProperties.tsx#L35) проверяет тип фона. [Строка 39](src/components/SlideProperties/SlideProperties.tsx#L39) показывает текущий цвет в палитре, а [строка 44](src/components/SlideProperties/SlideProperties.tsx#L44) выводит кнопку удаления для фотографии.

## 4. Перестроил список слайдов

| Моё изменение | Где реализовано |
|---|---|
| Поместил стрелки вверх и вниз под миниатюрой, справа от названия активного слайда. При выборе слайда картинка сохраняет свою ширину. На первом слайде отключена стрелка вверх, на последнем — вниз. | [SlideList.tsx:37](src/components/SlideList/SlideList.tsx#L37) — кнопки и условия. [SlideList.module.css:55](src/components/SlideList/SlideList.module.css#L55) — расположение стрелок. |
| Перенёс «Добавить слайд» из верхней панели под список и выровнял кнопку по центру колонки. | [SlideList.tsx:48](src/components/SlideList/SlideList.tsx#L48) — кнопка. [SlideList.module.css:7](src/components/SlideList/SlideList.module.css#L7) — центрирование. |
| Оформил окно подтверждения удаления в стиле редактора. Правый щелчок по миниатюре открывает окно с названием слайда и кнопками «Отмена» и «Удалить». | [SlideList.tsx:31](src/components/SlideList/SlideList.tsx#L31) — открытие окна, [строка 49](src/components/SlideList/SlideList.tsx#L49) — его содержимое. [SlideList.module.css:72](src/components/SlideList/SlideList.module.css#L72) — оформление. |

## 5. Упростил кнопки и настройку размера шрифта

| Моё изменение | Где реализовано |
|---|---|
| Оставил «Добавить изображение» в правой панели и добавил слева от надписи значок скрепки. | [SlideProperties.tsx:48](src/components/SlideProperties/SlideProperties.tsx#L48) — место кнопки. [ImageUploadButton.tsx:45](src/components/ImageUploadButton/ImageUploadButton.tsx#L45) — рисунок скрепки. |
| Заменил надпись «Экспорт PDF» значком документа. При наведении появляется подсказка, а у кнопки остаётся текстовое имя для программ чтения с экрана. | [Toolbar.tsx:49](src/components/Toolbar/Toolbar.tsx#L49) — значок. [Button.tsx:14](src/components/Button/Button.tsx#L14) — подсказка и доступное имя. |
| В поле размера шрифта поставил сначала число, затем минус и плюс. Убрал встроенные стрелки браузера, чтобы рядом с числом осталась одна пара кнопок. | [TextStylePanel.tsx:68](src/components/TextStylePanel/TextStylePanel.tsx#L68) — порядок элементов. [TextStylePanel.module.css:31](src/components/TextStylePanel/TextStylePanel.module.css#L31) — скрытие встроенных стрелок. |
