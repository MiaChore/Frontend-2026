// Пример: подключение Provider и начальная инициализация
// src/index.tsx
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './store/index.js';
import { createTestPresentation } from './data.js';
import { setPresentation } from './store/slices/presentationSlice.js';
import { App } from './components/App/App.js';

const initialData = createTestPresentation();
store.dispatch(setPresentation(initialData));

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Не найден корневой элемент приложения');

const root = createRoot(rootElement);
root.render(
	<Provider store={store}>
		<App />
	</Provider>
);
