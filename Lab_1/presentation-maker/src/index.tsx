// src/index.tsx
import { createTestPresentation } from './data.js';
import { createRoot } from 'react-dom/client';
import { App } from './components/App.js';
import { setInitialState, getState, addEditorChangeHandler } from './editor.js';

// Устанавливаем начальное состояние
const initialData = createTestPresentation();
setInitialState(initialData);

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Не найден корневой элемент приложения');
}

const root = createRoot(rootElement);

function renderApp(): void {
  const presentation = getState();

  if (presentation) {
    root.render(<App presentation={presentation} />);
  }
}

renderApp();
addEditorChangeHandler(renderApp);
