// Пример: подключение Provider и начальная инициализация
// src/index.tsx
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './store/index.js';
import { App } from './components/App/App.js';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Не найден корневой элемент приложения');

const root = createRoot(rootElement);
root.render(
	<Provider store={store}>
		<App />
	</Provider>
);
