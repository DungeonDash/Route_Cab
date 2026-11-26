import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, getApiError } from '../api/client';
import Loading from '../components/Loading';
import StatusBadge from '../components/StatusBadge';

export default function AdminDriversPage() {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { const timer = setTimeout(() => { setQuery(search); setPage(0); }, 400); return () => clearTimeout(timer); }, [search]);
  const reload = () => {
    setLoading(true); setError('');
    api.get('/admin/drivers', { params: { search: query, page, size: 10 } })
      .then((response) => setData(response.data))
      .catch((requestError) => setError(getApiError(requestError)))
      .finally(() => setLoading(false));
  };
  useEffect(() => { let cancelled = false; setLoading(true); setError(''); api.get('/admin/drivers', { params: { search: query, page, size: 10 } }).then((response) => { if (!cancelled) setData(response.data); }).catch((requestError) => { if (!cancelled) setError(getApiError(requestError)); }).finally(() => { if (!cancelled) setLoading(false); }); return () => { cancelled = true; }; }, [query, page]);

  const toggleStatus = async (driver) => {
    const status = driver.status === 'AVAILABLE' ? 'INACTIVE' : 'AVAILABLE';
    setWorkingId(driver.id); setError('');
    try { await api.patch(`/admin/drivers/${driver.id}/status`, { status }); reload(); }
    catch (requestError) { setError(getApiError(requestError)); }
    finally { setWorkingId(null); }
  };
  const remove = async (driver) => {
    if (!window.confirm(`Delete ${driver.name}? Drivers with booking records cannot be deleted.`)) return;
    setWorkingId(driver.id); setError('');
    try { await api.delete(`/admin/drivers/${driver.id}`); reload(); }
    catch (requestError) { setError(getApiError(requestError)); }
    finally { setWorkingId(null); }
  };

  return (
    <div>
      <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold uppercase tracking-wider text-brand-600">FLEET</p><h1 className="mt-1 text-3xl font-bold">Driver management</h1><p className="mt-2 text-sm text-slate-500">Manage driver records and availability for booking assignment.</p></div><Link to="/admin/drivers/new" className="btn-primary">+ Add driver</Link></div>
      <section className="panel overflow-hidden">
        <div className="border-b border-slate-100 p-5"><label className="mb-2 block text-sm font-semibold">Search drivers</label><input className="field max-w-md" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or phone" /></div>
        {error && <p className="m-5 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
        {loading ? <Loading label="Loading drivers..." /> : data?.content?.length ? <>
          <div className="overflow-x-auto"><table className="min-w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-4">Driver</th><th className="px-5 py-4">Vehicle</th><th className="px-5 py-4">Cab type</th><th className="px-5 py-4">Availability</th><th className="px-5 py-4">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{data.content.map((driver) => <tr key={driver.id} className="hover:bg-slate-50/70"><td className="px-5 py-4"><p className="font-semibold">{driver.name}</p><p className="mt-1 text-xs text-slate-500">{driver.phone}</p></td><td className="px-5 py-4"><p className="font-medium">{driver.vehicleModel}</p><p className="mt-1 text-xs text-slate-500">{driver.vehicleNumber}</p></td><td className="px-5 py-4">{driver.cabType}</td><td className="px-5 py-4"><StatusBadge status={driver.status} /></td><td className="px-5 py-4"><div className="flex flex-wrap gap-2"><Link to={`/admin/drivers/${driver.id}/edit`} className="btn-secondary !px-3 !py-2 text-xs">Edit</Link><button disabled={driver.status === 'BUSY' || workingId === driver.id} onClick={() => toggleStatus(driver)} className="btn-secondary !px-3 !py-2 text-xs disabled:opacity-40">{driver.status === 'INACTIVE' ? 'Activate' : driver.status === 'AVAILABLE' ? 'Deactivate' : 'Busy'}</button><button disabled={workingId === driver.id} onClick={() => remove(driver)} className="btn-danger !px-3 !py-2 text-xs">Delete</button></div></td></tr>)}</tbody></table></div>
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4 text-sm"><span className="text-slate-500">Page {data.page + 1} of {Math.max(data.totalPages, 1)} · {data.totalElements} drivers</span><div className="flex gap-2"><button disabled={page === 0} onClick={() => setPage((v) => v - 1)} className="btn-secondary disabled:opacity-40">Previous</button><button disabled={page + 1 >= data.totalPages} onClick={() => setPage((v) => v + 1)} className="btn-secondary disabled:opacity-40">Next</button></div></div>
        </> : !error ? <div className="p-12 text-center"><h3 className="font-bold">No drivers found</h3><p className="mt-1 text-sm text-slate-500">Add a driver or change your search.</p><Link to="/admin/drivers/new" className="btn-primary mt-5">Add driver</Link></div> : null}
      </section>
    </div>
  );
}
