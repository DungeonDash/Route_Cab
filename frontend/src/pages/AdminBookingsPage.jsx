import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, getApiError } from '../api/client';
import Loading from '../components/Loading';
import StatusBadge from '../components/StatusBadge';

const statuses = ['', 'PENDING', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];

export default function AdminBookingsPage() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true); setError('');
    api.get('/admin/bookings', { params: { page, size: 10, ...(status ? { status } : {}) } })
      .then((response) => { if (!cancelled) setData(response.data); })
      .catch((requestError) => { if (!cancelled) setError(getApiError(requestError)); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [status, page]);

  const changeStatus = (value) => { setStatus(value); setPage(0); };

  return (
    <div>
      <div className="mb-7"><p className="text-sm font-semibold uppercase tracking-wider text-brand-600">OPERATIONS</p><h1 className="mt-1 text-3xl font-bold">Booking management</h1><p className="mt-2 text-sm text-slate-500">Review passenger bookings, assign drivers and update trip status.</p></div>
      <section className="panel overflow-hidden">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center"><div><h2 className="font-bold">All bookings</h2><p className="mt-1 text-xs text-slate-500">Newest bookings appear first.</p></div><select className="field max-w-xs" value={status} onChange={(e) => changeStatus(e.target.value)}><option value="">All statuses</option>{statuses.slice(1).map((item) => <option key={item} value={item}>{item.replaceAll('_', ' ')}</option>)}</select></div>
        {loading ? <Loading label="Loading bookings..." /> : error ? <p className="p-6 text-sm text-rose-700">{error}</p> : data?.content?.length ? <>
          <div className="overflow-x-auto"><table className="min-w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-4">Booking</th><th className="px-5 py-4">Passenger route</th><th className="px-5 py-4">Cab</th><th className="px-5 py-4">Fare</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Created</th><th className="px-5 py-4" /></tr></thead><tbody className="divide-y divide-slate-100">{data.content.map((item) => <tr key={item.id} className="hover:bg-slate-50/70"><td className="px-5 py-4 font-bold">#{item.id}</td><td className="max-w-sm px-5 py-4"><p className="truncate font-medium">{item.pickupAddress}</p><p className="mt-1 truncate text-xs text-slate-500">to {item.dropAddress}</p></td><td className="px-5 py-4">{item.cabType}</td><td className="px-5 py-4 font-semibold">₹{Number(item.estimatedFare).toFixed(0)}</td><td className="px-5 py-4"><StatusBadge status={item.status} /></td><td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">{new Date(item.createdAt).toLocaleString()}</td><td className="px-5 py-4"><Link className="font-semibold text-brand-600" to={`/admin/bookings/${item.id}`}>Manage</Link></td></tr>)}</tbody></table></div>
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4 text-sm"><span className="text-slate-500">Page {data.page + 1} of {Math.max(data.totalPages, 1)} · {data.totalElements} bookings</span><div className="flex gap-2"><button disabled={page === 0} onClick={() => setPage((v) => v - 1)} className="btn-secondary disabled:opacity-40">Previous</button><button disabled={page + 1 >= data.totalPages} onClick={() => setPage((v) => v + 1)} className="btn-secondary disabled:opacity-40">Next</button></div></div>
        </> : <div className="p-12 text-center"><h3 className="font-bold">No bookings found</h3><p className="mt-1 text-sm text-slate-500">Try another status filter.</p></div>}
      </section>
    </div>
  );
}
