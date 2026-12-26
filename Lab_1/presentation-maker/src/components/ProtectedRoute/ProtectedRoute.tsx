// src/components/ProtectedRoute.tsx
import { Navigate, useLocation } from 'react-router-dom';
import { isAuthenticated } from '../../services/auth.js';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
	const location = useLocation();
	if (!isAuthenticated()) return <Navigate to="/login" state={{ from: location }} replace />;
	return <>{children}</>;
}

export default ProtectedRoute;
