import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, getApiError } from '../api/client';
import Loading from '../components/Loading';
import StatusBadge from '../components/StatusBadge';

const nextStatuses = {
  PENDING: ['CANCELLED'],
  ASSIGNED: ['IN_PROGRESS', 'CANCELLED'],
  IN_PROGRESS: ['COMPLETED', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
};

export default function AdminBookingDetailPage() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [drivers, setDrivers] = useState([]);
  const [driverId, setDriverId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadBooking = useCallback(async () => {
    try {
      const response = await api.get(`/admin/bookings/${id}`);
      setBooking(response.data); setError('');
    } catch (requestError) { setError(getApiError(requestError)); }
    finally { setLoading(false); }
  }, [id]);

  useEffect(() => { setLoading(true); loadBooking(); }, [loadBooking]);
  useEffect(() => {
    if (!booking || booking.status !== 'PENDING') { setDrivers([]); return; }
    api.get('/admin/drivers/available', { params: { cabType: booking.cabType } })
      .then((response) => setDrivers(response.data))
      .catch((requestError) => setError(getApiError(requestError)));
  }, [booking?.id, booking?.status, booking?.cabType]);

  const assign = async () => {
    if (!driverId) return;
    setSaving(true); setError('');
    try { const response = await api.patch(`/admin/bookings/${id}/assign`, { driverId: Number(driverId) }); setBooking(response.data); setDriverId(''); }
    catch (requestError) { setError(getApiError(requestError)); }
    finally { setSaving(false); }
  };

  const updateStatus = async (status) => {
    setSaving(true); setError('');
    try { const response = await api.patch(`/admin/bookings/${id}/status`, { status }); setBooking(response.data); }
    catch (requestError) { setError(getApiError(requestError)); }
    finally { setSaving(false); }
  };

  if (loading) return <Loading label="Loading booking..." />;
  if (!booking) return <div className="panel p-8 text-center"><p className="font-semibold">{error || 'Booking not found'}</p><Link to="/admin/bookings" className="btn-secondary mt-4">Back to bookings</Link></div>;
  const allowed = nextStatuses[booking.status] || [];

  return (
    <div>
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><Link to="/admin/bookings" className="text-sm font-semibold text-brand-600">← All bookings</Link><h1 className="mt-2 text-3xl font-bold">Booking #{booking.id}</h1><p className="mt-1 text-sm text-slate-500">Created {new Date(booking.createdAt).toLocaleString()}</p></div><StatusBadge status={booking.status} /></div>
      {error && <p className="mb-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <section className="panel p-6"><p className="text-xs font-bold uppercase tracking-wider text-slate-400">PASSENGER</p><h2 className="mt-1 text-xl font-bold">{booking.passengerName}</h2><div className="mt-4 grid gap-2 text-sm sm:grid-cols-2"><p className="text-slate-600">{booking.passengerEmail}</p><p className="text-slate-600">{booking.passengerPhone}</p></div></section>
          <section className="panel p-6"><p className="text-xs font-bold uppercase tracking-wider text-slate-400">TRIP INFORMATION</p><h2 className="mt-1 text-xl font-bold">Route and fare snapshot</h2><div className="mt-5 grid gap-4 sm:grid-cols-2"><div><p className="text-xs font-semibold uppercase text-slate-400">Pickup</p><p className="mt-1 text-sm leading-6">{booking.pickupAddress}</p></div><div><p className="text-xs font-semibold uppercase text-slate-400">Drop-off</p><p className="mt-1 text-sm leading-6">{booking.dropAddress}</p></div></div><div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-4"><div><p className="text-xs text-slate-400">Cab type</p><p className="mt-1 font-bold">{booking.cabType}</p></div><div><p className="text-xs text-slate-400">Distance</p><p className="mt-1 font-bold">{booking.distanceKm} km</p></div><div><p className="text-xs text-slate-400">Duration</p><p className="mt-1 font-bold">{booking.durationMin} min</p></div><div><p className="text-xs text-slate-400">Fare</p><p className="mt-1 font-bold">₹{Number(booking.estimatedFare).toFixed(0)}</p></div></div>{booking.approximate && <p className="mt-3 text-xs text-amber-700">Approximate estimate</p>}</section>
          <section className="panel p-6"><h2 className="text-lg font-bold">Status history</h2><div className="mt-4 space-y-4">{booking.statusHistory.map((item, index) => <div key={`${item.status}-${index}`} className="flex justify-between gap-4 text-sm"><div><p className="font-semibold">{item.status.replaceAll('_', ' ')}</p><p className="text-xs text-slate-500">By {item.changedBy}</p></div><p className="shrink-0 text-xs text-slate-400">{new Date(item.changedAt).toLocaleString()}</p></div>)}</div></section>
        </div>
        <aside className="space-y-6">
          <section className="panel p-6"><p className="text-xs font-bold uppercase tracking-wider text-slate-400">DRIVER ASSIGNMENT</p><h2 className="mt-1 text-xl font-bold">{booking.driver ? 'Assigned driver' : 'Assign a driver'}</h2>
            {booking.driver ? <div className="mt-5 rounded-xl bg-slate-50 p-4"><p className="font-bold">{booking.driver.name}</p><p className="mt-1 text-sm text-slate-500">{booking.driver.phone}</p><div className="mt-4 grid grid-cols-2 gap-3 text-sm"><div><p className="text-xs text-slate-400">Vehicle</p><p className="mt-1 font-semibold">{booking.driver.vehicleModel}</p></div><div><p className="text-xs text-slate-400">Number</p><p className="mt-1 font-semibold">{booking.driver.vehicleNumber}</p></div></div></div>
              : booking.status === 'PENDING' ? <><p className="mt-2 text-sm text-slate-500">Only AVAILABLE drivers with the matching {booking.cabType} cab type can be assigned.</p><label className="mb-2 mt-5 block text-sm font-semibold">Available drivers</label><select className="field" value={driverId} onChange={(e) => setDriverId(e.target.value)}><option value="">Select a driver</option>{drivers.map((driver) => <option key={driver.id} value={driver.id}>{driver.name} · {driver.vehicleModel} · {driver.vehicleNumber}</option>)}</select>{!drivers.length && <p className="mt-2 text-xs text-amber-700">No matching available drivers were found.</p>}<button disabled={!driverId || saving} onClick={assign} className="btn-primary mt-4 w-full">{saving ? 'Assigning...' : 'Assign driver'}</button></>
              : <p className="mt-3 text-sm text-slate-500">No driver is associated with this booking.</p>}
          </section>
          <section className="panel p-6"><h2 className="text-lg font-bold">Update booking status</h2><p className="mt-1 text-sm text-slate-500">Only transitions allowed by the booking lifecycle are available.</p><div className="mt-4 space-y-2">{allowed.map((status) => <button key={status} disabled={saving} onClick={() => updateStatus(status)} className={`w-full rounded-xl border px-4 py-3 text-left text-sm font-semibold ${status === 'CANCELLED' ? 'border-rose-200 text-rose-700 hover:bg-rose-50' : 'border-slate-200 text-slate-700 hover:bg-slate-50'}`}>{status.replaceAll('_', ' ')}</button>)}{!allowed.length && <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">This booking is in a terminal state. No further status changes are allowed.</p>}</div></section>
        </aside>
      </div>
    </div>
  );
}
