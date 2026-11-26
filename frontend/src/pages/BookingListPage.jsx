import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, getApiError } from '../api/client';
import Loading from '../components/Loading';
import StatusBadge from '../components/StatusBadge';

function formatDate(value) { return new Date(value).toLocaleString(); }

export default function BookingListPage() {
  const [page, setPage] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true); setError('');
    api.get('/bookings', { params: { page, size: 10 } })
      .then((response) => { if (!cancelled) setData(response.data); })
      .catch((requestError) => { if (!cancelled) setError(getApiError(requestError)); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [page]);

  return (
    <div>
      <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold uppercase tracking-wider text-brand-600">YOUR RIDES</p><h1 className="mt-1 text-3xl font-bold">My bookings</h1><p className="mt-2 text-sm text-slate-500">Review your trips and follow each booking's status.</p></div><Link to="/book" className="btn-primary">Book a cab</Link></div>
      <section className="panel overflow-hidden">
        {loading ? <Loading label="Loading your bookings..." /> : error ? <p className="p-6 text-sm text-rose-700">{error}</p> : data?.content?.length ? <>
          <div className="overflow-x-auto"><table className="min-w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-4">Booking</th><th className="px-5 py-4">Route</th><th className="px-5 py-4">Cab</th><th className="px-5 py-4">Fare</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Created</th><th className="px-5 py-4" /></tr></thead><tbody className="divide-y divide-slate-100">{data.content.map((booking) => <tr key={booking.id} className="hover:bg-slate-50/70"><td className="px-5 py-4 font-semibold">#{booking.id}</td><td className="max-w-xs px-5 py-4"><p className="truncate font-medium">{booking.pickupAddress}</p><p className="mt-1 truncate text-xs text-slate-500">to {booking.dropAddress}</p></td><td className="px-5 py-4">{booking.cabType}</td><td className="px-5 py-4 font-semibold">₹{Number(booking.estimatedFare).toFixed(0)}</td><td className="px-5 py-4"><StatusBadge status={booking.status} /></td><td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">{formatDate(booking.createdAt)}</td><td className="px-5 py-4"><Link to={`/bookings/${booking.id}`} className="font-semibold text-brand-600 hover:text-brand-700">View</Link></td></tr>)}</tbody></table></div>
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4 text-sm"><span className="text-slate-500">Page {data.page + 1} of {Math.max(data.totalPages, 1)} · {data.totalElements} bookings</span><div className="flex gap-2"><button disabled={page === 0} onClick={() => setPage((v) => v - 1)} className="btn-secondary disabled:opacity-40">Previous</button><button disabled={page + 1 >= data.totalPages} onClick={() => setPage((v) => v + 1)} className="btn-secondary disabled:opacity-40">Next</button></div></div>
        </> : <div className="p-12 text-center"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-2xl">⌁</div><h2 className="mt-4 text-lg font-bold">No bookings yet</h2><p className="mt-1 text-sm text-slate-500">Your confirmed cab bookings will appear here.</p><Link to="/book" className="btn-primary mt-5">Book your first cab</Link></div>}
      </section>
    </div>
  );
}
