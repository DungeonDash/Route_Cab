import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, getApiError } from '../api/client';
import Loading from '../components/Loading';

const emptyForm = { name: '', phone: '', licenseNumber: '', vehicleNumber: '', vehicleModel: '', cabType: 'MINI' };

export default function DriverFormPage() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!editing) return;
    api.get(`/admin/drivers/${id}`)
      .then((response) => setForm({ name: response.data.name, phone: response.data.phone, licenseNumber: response.data.licenseNumber, vehicleNumber: response.data.vehicleNumber, vehicleModel: response.data.vehicleModel, cabType: response.data.cabType }))
      .catch((requestError) => setError(getApiError(requestError)))
      .finally(() => setLoading(false));
  }, [editing, id]);

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const submit = async (event) => {
    event.preventDefault(); setSaving(true); setErrors({}); setError('');
    try {
      if (editing) await api.put(`/admin/drivers/${id}`, form);
      else await api.post('/admin/drivers', form);
      navigate('/admin/drivers', { replace: true });
    } catch (requestError) {
      setErrors(requestError?.response?.data?.fieldErrors || {});
      setError(getApiError(requestError));
    } finally { setSaving(false); }
  };

  if (loading) return <Loading label="Loading driver details..." />;

  const fields = [
    ['name', 'Driver name', 'text'], ['phone', 'Phone number', 'tel'],
    ['licenseNumber', 'License number', 'text'], ['vehicleNumber', 'Vehicle number', 'text'],
    ['vehicleModel', 'Vehicle model', 'text'],
  ];

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/admin/drivers" className="text-sm font-semibold text-brand-600">← Driver management</Link>
      <div className="mb-6 mt-3"><p className="text-sm font-semibold uppercase tracking-wider text-brand-600">FLEET RECORD</p><h1 className="mt-1 text-3xl font-bold">{editing ? 'Edit driver' : 'Add a driver'}</h1><p className="mt-2 text-sm text-slate-500">Driver records are managed by the admin. Drivers do not have login accounts.</p></div>
      <form onSubmit={submit} className="panel p-6 sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          {fields.map(([field, label, type]) => <div key={field}><label className="mb-2 block text-sm font-semibold">{label}</label><input className={`field ${errors[field] ? 'border-rose-400' : ''}`} type={type} value={form[field]} onChange={(e) => update(field, e.target.value)} required />{errors[field] && <p className="mt-1 text-xs text-rose-600">{errors[field]}</p>}</div>)}
          <div><label className="mb-2 block text-sm font-semibold">Cab type</label><select className="field" value={form.cabType} onChange={(e) => update('cabType', e.target.value)}><option value="MINI">MINI</option><option value="SEDAN">SEDAN</option><option value="SUV">SUV</option></select></div>
        </div>
        {error && !Object.keys(errors).length && <p className="mt-5 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
        <div className="mt-8 flex flex-col-reverse justify-end gap-3 sm:flex-row"><Link to="/admin/drivers" className="btn-secondary">Discard</Link><button disabled={saving} className="btn-primary">{saving ? 'Saving...' : editing ? 'Save changes' : 'Create driver'}</button></div>
      </form>
    </div>
  );
}
