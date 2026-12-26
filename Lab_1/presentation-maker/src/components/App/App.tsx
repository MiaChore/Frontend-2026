import { createBrowserRouter, createRoutesFromElements, Route, Navigate, RouterProvider } from 'react-router-dom';
import LoginPage from '../../pages/LoginPage.js';
import RegisterPage from '../../pages/RegisterPage.js';
import PresentationsPage from '../../pages/PresentationsPage.js';
import EditorPage from '../../pages/EditorPage.js';
import ViewPage from '../../pages/ViewPage.js';
import ProtectedRoute from '../ProtectedRoute/ProtectedRoute.js';
import Toast from '../Toast/Toast.js';

const router = createBrowserRouter(createRoutesFromElements(
	<>
		<Route path="/login" element={<LoginPage />} />
		<Route path="/register" element={<RegisterPage />} />
		<Route path="/" element={<ProtectedRoute><PresentationsPage /></ProtectedRoute>} />
		<Route path="/editor/:id?" element={<ProtectedRoute><EditorPage /></ProtectedRoute>} />
		<Route path="/view/:id" element={<ProtectedRoute><ViewPage /></ProtectedRoute>} />
		<Route path="*" element={<Navigate to="/" replace />} />
	</>,
));

function App() {
	return <>
		<Toast />
		<RouterProvider router={router} />
	</>;
}

export { App };
