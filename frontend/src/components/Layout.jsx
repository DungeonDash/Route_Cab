import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import GlobalStatus from './GlobalStatus';

const linkClass = ({ isActive }) => `rounded-lg px-2 py-2 text-xs font-medium transition sm:px-3 sm:text-sm ${isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`;

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/login', { replace: true }); };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-[1000] border-b border-slate-800 bg-ink text-white shadow-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link to={user?.role === 'ADMIN' ? '/admin/bookings' : '/book'} className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-400 text-sm font-black text-ink">R</span>
            <span className="text-lg font-bold tracking-tight">RouteCab</span>
          </Link>
          {user ? (
            <div className="flex items-center gap-3">
              <nav className="flex items-center gap-0.5">
                {user.role === 'USER' ? <>
                  <NavLink to="/book" className={linkClass}><span className="sm:hidden">Book</span><span className="hidden sm:inline">Book a cab</span></NavLink>
                  <NavLink to="/bookings" className={linkClass}><span className="sm:hidden">Trips</span><span className="hidden sm:inline">My bookings</span></NavLink>
                </> : <>
                  <NavLink to="/admin/bookings" className={linkClass}>Bookings</NavLink>
                  <NavLink to="/admin/drivers" className={linkClass}>Drivers</NavLink>
                </>}
              </nav>
              <div className="hidden border-l border-slate-700 pl-3 text-right sm:block">
                <p className="text-sm font-medium">{user.fullName}</p>
                <p className="text-[11px] uppercase tracking-wider text-slate-400">{user.role}</p>
              </div>
              <button onClick={handleLogout} className="rounded-lg border border-slate-600 px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-700">Log out</button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Link to="/login" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-200 hover:bg-white/5">Log in</Link>
              <Link to="/register" className="rounded-lg bg-lime-400 px-3 py-2 text-sm font-bold text-ink hover:bg-lime-300">Create account</Link>
            </div>
          )}
        </div>
      </header>
      <GlobalStatus />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 bg-white px-4 py-5 text-center text-xs text-slate-500">
        RouteCab · Route estimates may be approximate when road-routing service is unavailable.
      </footer>
    </div>
  );
}
