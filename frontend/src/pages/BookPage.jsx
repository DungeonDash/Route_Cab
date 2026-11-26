import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, getApiError } from '../api/client';
import LocationInput from '../components/LocationInput';
import MapPicker from '../components/MapPicker';
import Loading from '../components/Loading';

const CAB_TYPES = ['MINI', 'SEDAN', 'SUV'];
const cabDescriptions = { MINI: 'Compact · Everyday trips', SEDAN: 'Comfort · Extra space', SUV: 'Roomy · Larger groups' };

function EstimateCard({ estimate, selected, onSelect }) {
  return (
    <button type="button" onClick={onSelect} className={`w-full rounded-2xl border p-4 text-left transition ${selected ? 'border-brand-600 bg-brand-50 ring-2 ring-brand-100' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
      <div className="flex items-start justify-between gap-3">
        <div><p className="font-bold text-ink">{estimate.cabType}</p><p className="mt-1 text-xs text-slate-500">{cabDescriptions[estimate.cabType]}</p></div>
        {selected && <span className="rounded-full bg-brand-600 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white">Selected</span>}
      </div>
      <p className="mt-4 text-2xl font-bold tracking-tight text-ink">₹{Number(estimate.estimatedFare).toFixed(0)}</p>
      <div className="mt-2 flex gap-3 text-xs text-slate-500"><span>{Number(estimate.distanceKm).toFixed(1)} km</span><span>·</span><span>{estimate.durationMin} min</span></div>
      {estimate.approximate && <p className="mt-3 text-xs font-medium text-amber-700">Approximate estimate</p>}
    </button>
  );
}

export default function BookPage() {
  const navigate = useNavigate();
  const [pickup, setPickup] = useState(null);
  const [drop, setDrop] = useState(null);
  const [activeTarget, setActiveTarget] = useState('pickup');
  const [estimates, setEstimates] = useState([]);
  const [selectedCab, setSelectedCab] = useState('MINI');
  const [estimating, setEstimating] = useState(false);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState('');
  const selectedEstimate = useMemo(() => estimates.find((item) => item.cabType === selectedCab), [estimates, selectedCab]);

  useEffect(() => {
    if (!pickup || !drop) { setEstimates([]); return undefined; }
    let cancelled = false;
    setEstimating(true); setError('');
    const request = (cabType) => api.post('/estimates', {
      pickupLat: pickup.lat, pickupLng: pickup.lng,
      dropLat: drop.lat, dropLng: drop.lng, cabType,
    }).then((response) => response.data);
    Promise.all(CAB_TYPES.map(request))
      .then((results) => { if (!cancelled) setEstimates(results); })
      .catch((requestError) => { if (!cancelled) { setEstimates([]); setError(getApiError(requestError)); } })
      .finally(() => { if (!cancelled) setEstimating(false); });
    return () => { cancelled = true; };
  }, [pickup?.lat, pickup?.lng, drop?.lat, drop?.lng]);

  const handleMapClick = async ({ lat, lng }) => {
    setError('');
    try {
      const response = await api.get('/locations/reverse', { params: { lat, lng } });
      const point = { address: response.data.displayName, lat: Number(response.data.lat), lng: Number(response.data.lng) };
      if (activeTarget === 'pickup') setPickup(point); else setDrop(point);
    } catch (requestError) { setError(getApiError(requestError)); }
  };

  const confirmBooking = async () => {
    if (!pickup || !drop || !selectedEstimate) return;
    setBooking(true); setError('');
    try {
      const response = await api.post('/bookings', {
        pickupAddress: pickup.address, pickupLat: pickup.lat, pickupLng: pickup.lng,
        dropAddress: drop.address, dropLat: drop.lat, dropLng: drop.lng,
        cabType: selectedCab,
      });
      navigate(`/bookings/${response.data.id}`);
    } catch (requestError) { setError(getApiError(requestError)); }
    finally { setBooking(false); }
  };

  const currentRoute = selectedEstimate?.routeGeometry || estimates[0]?.routeGeometry || [];

  return (
    <div>
      <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div><p className="text-sm font-semibold uppercase tracking-wider text-brand-600">BOOK A RIDE</p><h1 className="mt-1 text-3xl font-bold tracking-tight">Where are you headed?</h1><p className="mt-2 text-sm text-slate-500">Choose your pickup and destination to compare cab estimates.</p></div>
        <button className="btn-secondary" onClick={() => navigate('/bookings')}>View my bookings</button>
      </div>
      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <section className="panel p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between"><h2 className="text-lg font-bold">Your route</h2><span className="text-xs text-slate-400">INR · Kilometres</span></div>
          <div className="mb-4 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
            <button onClick={() => setActiveTarget('pickup')} className={`rounded-lg px-3 py-2 text-sm font-semibold ${activeTarget === 'pickup' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-500'}`}>Set pickup point</button>
            <button onClick={() => setActiveTarget('drop')} className={`rounded-lg px-3 py-2 text-sm font-semibold ${activeTarget === 'drop' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-500'}`}>Set drop-off point</button>
          </div>
          <div className="space-y-4">
            <LocationInput label="Pickup location" point={pickup} onSelect={setPickup} placeholder="Search pickup address" />
            <LocationInput label="Drop-off location" point={drop} onSelect={setDrop} placeholder="Search destination" />
          </div>
          <div className="mt-6 border-t border-slate-100 pt-5">
            <div className="flex items-center justify-between"><h3 className="font-bold">Choose your cab</h3>{estimating && <span className="text-xs text-slate-500">Calculating estimates...</span>}</div>
            {!pickup || !drop ? <p className="mt-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">Set both locations to view distance, travel time and fares.</p>
              : estimating ? <Loading label="Calculating route and fares..." compact />
              : estimates.length > 0 ? <div className="mt-3 grid gap-3 sm:grid-cols-3 xl:grid-cols-1 2xl:grid-cols-3">{estimates.map((estimate) => <EstimateCard key={estimate.cabType} estimate={estimate} selected={selectedCab === estimate.cabType} onSelect={() => setSelectedCab(estimate.cabType)} />)}</div>
              : <p className="mt-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No estimate available yet.</p>}
          </div>
          {error && <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
          <button onClick={confirmBooking} disabled={!selectedEstimate || estimating || booking} className="btn-primary mt-6 w-full">{booking ? 'Confirming booking...' : selectedEstimate ? `Confirm ${selectedCab} · ₹${Number(selectedEstimate.estimatedFare).toFixed(0)}` : 'Select a route to continue'}</button>
          <p className="mt-3 text-center text-xs leading-5 text-slate-400">Your fare and route estimate are recalculated and stored by the server when you confirm.</p>
        </section>
        <section className="space-y-3">
          <div className="flex items-center justify-between"><h2 className="font-bold text-slate-800">Route map</h2><span className="text-xs text-slate-500">Click map to set {activeTarget === 'pickup' ? 'pickup' : 'drop-off'}</span></div>
          <MapPicker pickup={pickup} drop={drop} route={currentRoute} activeTarget={activeTarget} onMapClick={handleMapClick} />
          <div className="flex flex-wrap gap-4 text-xs text-slate-500"><span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-brand-600" /> Pickup</span><span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-orange-500" /> Drop-off</span><span>© OpenStreetMap contributors</span></div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500"><strong className="text-slate-700">Map tip:</strong> Use the selector above the address fields to choose which point a map click updates. You can also search for an address.</div>
        </section>
      </div>
    </div>
  );
}
