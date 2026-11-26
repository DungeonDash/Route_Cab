import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { api, getApiError } from '../api/client';
import { useAuth } from '../auth/AuthContext';

export default function RegisterPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  if (user) return <Navigate to={user.role === 'ADMIN' ? '/admin/bookings' : '/book'} replace />;

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const submit = async (event) => {
    event.preventDefault(); setErrors({}); setError(''); setLoading(true);
    try {
      await api.post('/auth/register', form);
      navigate('/login', { replace: true, state: { registered: true } });
    } catch (requestError) {
      setErrors(requestError?.response?.data?.fieldErrors || {});
      setError(getApiError(requestError));
    } finally { setLoading(false); }
  };

  return (
    <div className="mx-auto max-w-xl rounded-3xl bg-white p-7 shadow-soft sm:p-10">
      <p className="text-sm font-semibold text-brand-600">GET STARTED</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Create your account</h1>
      <p className="mt-2 text-sm text-slate-500">Register as a passenger to book and manage your cabs.</p>
      <form onSubmit={submit} className="mt-8 space-y-4">
        {[['fullName', 'Full name', 'text', 'Your full name'], ['email', 'Email address', 'email', 'you@example.com'], ['phone', 'Phone number', 'tel', '+91 98765 43210'], ['password', 'Password', 'password', 'At least 8 characters']].map(([field, label, type, placeholder]) => (
          <div key={field}>
            <label className="mb-2 block text-sm font-semibold">{label}</label>
            <input className={`field ${errors[field] ? 'border-rose-400' : ''}`} type={type} value={form[field]} onChange={(e) => update(field, e.target.value)} placeholder={placeholder} required autoComplete={field === 'password' ? 'new-password' : field === 'email' ? 'email' : 'off'} />
            {errors[field] && <p className="mt-1 text-xs text-rose-600">{errors[field]}</p>}
          </div>
        ))}
        {error && !Object.keys(errors).length && <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
        <button className="btn-primary w-full" disabled={loading}>{loading ? 'Creating account...' : 'Create account'}</button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">Already registered? <Link to="/login" className="font-bold text-brand-600">Log in</Link></p>
    </div>
  );
}
