import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { api, getApiError } from '../api/client';
import { useAuth } from '../auth/AuthContext';

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to={user.role === 'ADMIN' ? '/admin/bookings' : '/book'} replace />;

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await api.post('/auth/login', form);
      login(response.data);
      navigate(response.data.user.role === 'ADMIN' ? '/admin/bookings' : '/book', { replace: true });
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl bg-white shadow-soft md:grid-cols-2">
      <section className="hidden bg-ink p-10 text-white md:flex md:flex-col md:justify-between">
        <div>
          <span className="inline-flex rounded-xl bg-lime-400 px-3 py-2 text-sm font-black text-ink">RC</span>
          <p className="mt-14 text-xs font-bold uppercase tracking-[0.24em] text-lime-300">Your city, within reach</p>
          <h1 className="mt-4 text-4xl font-bold leading-tight">A smarter way to get there.</h1>
          <p className="mt-4 max-w-sm leading-7 text-slate-300">Choose your route, compare a clear fare estimate and keep track of your booking.</p>
        </div>
        <p className="text-xs text-slate-500">ROUTECAB · ONLINE CAB BOOKING</p>
      </section>
      <section className="p-7 sm:p-10 lg:p-12">
        <p className="text-sm font-semibold text-brand-600">WELCOME BACK</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink">Log in to RouteCab</h2>
        <p className="mt-2 text-sm text-slate-500">Use your registered email and password.</p>
        <form onSubmit={submit} className="mt-8 space-y-5">
          <div><label className="mb-2 block text-sm font-semibold">Email address</label><input className="field" type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></div>
          <div><label className="mb-2 block text-sm font-semibold">Password</label><input className="field" type="password" required autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Your password" /></div>
          {error && <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
          <button className="btn-primary w-full" disabled={loading}>{loading ? 'Logging in...' : 'Log in'}</button>
        </form>
        <p className="mt-7 text-center text-sm text-slate-500">New to RouteCab? <Link to="/register" className="font-bold text-brand-600 hover:text-brand-700">Create an account</Link></p>
      </section>
    </div>
  );
}
