import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, getApiError } from '../api/client';
import Loading from '../components/Loading';
import StatusBadge from '../components/StatusBadge';

const steps = ['PENDING', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED'];
function dateTime(value) { return new Date(value).toLocaleString(); }

export default function BookingDetailPage() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState('');

  const loadBooking = useCallback(async () => {
    try {
      const response = await api.get(`/bookings/${id}`);
      setBooking(response.data);
      setError('');
    } catch (requestError) { setError(getApiError(requestError)); }
    finally { setLoading(false); }
  }, [id]);

  useEffect(() => { setLoading(true); loadBooking(); }, [loadBooking]);

  useEffect(() => {
    if (!booking || !['PENDING', 'ASSIGNED', 'IN_PROGRESS'].includes(booking.status)) return undefined;
    const timer = setInterval(loadBooking, 10000);
    return () => clearInterval(timer);
  }, [booking?.status, loadBooking]);

  const cancelBooking = async () => {
    setCancelling(true); setError('');
    try {
      const response = await api.patch(`/bookings/${id}/cancel`);
      setBooking(response.data);
    } catch (requestError) { setError(getApiError(requestError)); }
    finally { setCancelling(false); }
  };

  if (loading) return <Loading label="Loading booking details..." />;
  if (!booking) return <div className="panel p-8 text-center"><p className="font-semibold">{error || 'Booking not found'}</p><Link to="/bookings" className="btn-secondary mt-4">Back to bookings</Link></div>;
  const activeIndex = steps.indexOf(booking.status);

  return (
    <div>
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><Link to="/bookings" className="text-sm font-semibold text-brand-600">← My bookings</Link><h1 className="mt-2 text-3xl font-bold">Booking #{booking.id}</h1><p className="mt-1 text-sm text-slate-500">Created {dateTime(booking.createdAt)}</p></div><StatusBadge status={booking.status} /></div>
      {error && <p className="mb-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <section className="panel p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start"><div><p className="text-xs font-bold uppercase tracking-wider text-slate-400">BOOKING STATUS</p><h2 className="mt-1 text-xl font-bold">Your trip progress</h2></div>{['PENDING', 'ASSIGNED', 'IN_PROGRESS'].includes(booking.status) && <span className="text-xs text-slate-400">Auto-refreshes every 10 seconds</span>}</div>
            {booking.status === 'CANCELLED' ? <div className="mt-6 rounded-xl bg-rose-50 p-4 text-sm font-semibold text-rose-700">This booking has been cancelled.</div> : <div className="mt-8 grid grid-cols-4 gap-2">{steps.map((step, index) => <div key={step}><div className={`h-2 rounded-full ${index <= activeIndex ? 'bg-brand-600' : 'bg-slate-100'}`} /><p className={`mt-2 text-[10px] font-bold uppercase sm:text-xs ${index <= activeIndex ? 'text-brand-700' : 'text-slate-400'}`}>{step.replace('_', ' ')}</p></div>)}</div>}
            <div className="mt-7 space-y-4">{booking.statusHistory?.map((item, index) => <div key={`${item.status}-${index}`} className="flex items-start gap-3"><span className="mt-1 h-2.5 w-2.5 rounded-full bg-brand-600 ring-4 ring-brand-50" /><div className="flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-semibold">{item.status.replaceAll('_', ' ')}</p><p className="text-xs text-slate-400">{dateTime(item.changedAt)}</p></div><p className="mt-0.5 text-xs text-slate-500">Updated by {item.changedBy}</p></div></div>)}</div>
          </section>
          <section className="panel p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">TRIP DETAILS</p><h2 className="mt-1 text-xl font-bold">Your route</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2"><div className="flex gap-3"><span className="mt-1 h-3 w-3 shrink-0 rounded-full bg-brand-600" /><div><p className="text-xs font-semibold uppercase text-slate-400">Pickup</p><p className="mt-1 text-sm font-medium leading-6">{booking.pickupAddress}</p></div></div><div className="flex gap-3"><span className="mt-1 h-3 w-3 shrink-0 rounded-full bg-orange-500" /><div><p className="text-xs font-semibold uppercase text-slate-400">Drop-off</p><p className="mt-1 text-sm font-medium leading-6">{booking.dropAddress}</p></div></div></div>
            <div className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-4"><div><p className="text-xs text-slate-400">Cab type</p><p className="mt-1 font-bold">{booking.cabType}</p></div><div><p className="text-xs text-slate-400">Distance</p><p className="mt-1 font-bold">{booking.distanceKm} km</p></div><div><p className="text-xs text-slate-400">Duration</p><p className="mt-1 font-bold">{booking.durationMin} min</p></div><div><p className="text-xs text-slate-400">Estimated fare</p><p className="mt-1 font-bold">₹{Number(booking.estimatedFare).toFixed(0)}</p></div></div>
            {booking.approximate && <p className="mt-4 text-xs font-medium text-amber-700">This estimate is approximate because road-routing service was unavailable.</p>}
          </section>
        </div>
        <aside className="space-y-6">
          <section className="panel p-6"><p className="text-xs font-bold uppercase tracking-wider text-slate-400">DRIVER</p><h2 className="mt-1 text-xl font-bold">Driver information</h2>
            {booking.driver ? <div className="mt-5"><p className="text-lg font-bold">{booking.driver.name}</p><p className="mt-1 text-sm text-slate-500">{booking.driver.phone}</p><div className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-sm"><div className="flex justify-between gap-3"><span className="text-slate-500">Vehicle</span><strong>{booking.driver.vehicleModel}</strong></div><div className="flex justify-between gap-3"><span className="text-slate-500">Registration</span><strong>{booking.driver.vehicleNumber}</strong></div></div></div>
              : <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">A driver has not been assigned yet. Details will appear here after assignment.</p>}
          </section>
          {booking.status === 'PENDING' && <section className="panel p-6"><h3 className="font-bold">Need to cancel?</h3><p className="mt-2 text-sm leading-6 text-slate-500">You can cancel this booking while its status is PENDING.</p><button onClick={cancelBooking} disabled={cancelling} className="btn-danger mt-4 w-full">{cancelling ? 'Cancelling...' : 'Cancel booking'}</button></section>}
        </aside>
      </div>
    </div>
  );
}
