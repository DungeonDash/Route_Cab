import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import BookPage from './pages/BookPage';
import BookingListPage from './pages/BookingListPage';
import BookingDetailPage from './pages/BookingDetailPage';
import AdminBookingsPage from './pages/AdminBookingsPage';
import AdminBookingDetailPage from './pages/AdminBookingDetailPage';
import AdminDriversPage from './pages/AdminDriversPage';
import DriverFormPage from './pages/DriverFormPage';
import { useAuth } from './auth/AuthContext';

function LandingRedirect() {
  const { user, initializing } = useAuth();
  if (initializing) return <div className="py-20 text-center text-sm text-slate-500">Loading RouteCab...</div>;
  return <Navigate to={user ? (user.role === 'ADMIN' ? '/admin/bookings' : '/book') : '/login'} replace />;
}

function NotFound() {
  return <div className="panel mx-auto max-w-xl p-10 text-center"><h1 className="text-2xl font-bold">Page not found</h1><p className="mt-2 text-sm text-slate-500">The page you requested does not exist.</p><a className="btn-primary mt-6" href="/">Go to RouteCab</a></div>;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<LandingRedirect />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route element={<ProtectedRoute role="USER" />}>
          <Route path="/book" element={<BookPage />} />
          <Route path="/bookings" element={<BookingListPage />} />
          <Route path="/bookings/:id" element={<BookingDetailPage />} />
        </Route>
        <Route element={<ProtectedRoute role="ADMIN" />}>
          <Route path="/admin/bookings" element={<AdminBookingsPage />} />
          <Route path="/admin/bookings/:id" element={<AdminBookingDetailPage />} />
          <Route path="/admin/drivers" element={<AdminDriversPage />} />
          <Route path="/admin/drivers/new" element={<DriverFormPage />} />
          <Route path="/admin/drivers/:id/edit" element={<DriverFormPage />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
