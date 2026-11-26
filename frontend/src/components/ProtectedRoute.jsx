import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import Loading from './Loading';

export default function ProtectedRoute({ role }) {
  const { user, initializing } = useAuth();
  if (initializing) return <Loading label="Checking your session..." />;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to={user.role === 'ADMIN' ? '/admin/bookings' : '/book'} replace />;
  return <Outlet />;
}
