import { useEffect, useState } from 'react';
import { api, getApiError } from '../api/client';

export default function LocationInput({ label, point, onSelect, placeholder }) {
  const [query, setQuery] = useState(point?.address || '');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (point?.address) setQuery(point.address);
  }, [point?.address]);

  useEffect(() => {
    if (query.trim().length < 3 || query.trim() === point?.address) {
      setResults([]);
      setError('');
      return undefined;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      setError('');
      try {
        const response = await api.get('/locations/search', { params: { q: query.trim() } });
        setResults(response.data || []);
      } catch (requestError) {
        setError(getApiError(requestError));
      } finally {
        setSearching(false);
      }
    }, 700);
    return () => clearTimeout(timer);
  }, [query, point?.address]);

  const choose = (result) => {
    onSelect({ address: result.displayName, lat: Number(result.lat), lng: Number(result.lng) });
    setQuery(result.displayName);
    setResults([]);
  };

  return (
    <div className="relative">
      <label className="mb-2 block text-sm font-semibold text-slate-700">{label}</label>
      <div className="relative">
        <input
          value={query}
          onChange={(event) => {
            const value = event.target.value;
            setQuery(value);
            if (point && value !== point.address) onSelect(null);
          }}
          placeholder={placeholder}
          className="field pr-10"
          autoComplete="off"
        />
        {searching && <span className="absolute right-3 top-3 h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-brand-600" />}
      </div>
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
      {results.length > 0 && (
        <div className="absolute z-[900] mt-1 max-h-64 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
          {results.map((result, index) => (
            <button key={`${result.lat}-${result.lng}-${index}`} type="button" onClick={() => choose(result)}
              className="block w-full border-b border-slate-100 px-4 py-3 text-left text-sm text-slate-700 last:border-0 hover:bg-brand-50">
              {result.displayName}
            </button>
          ))}
        </div>
      )}
      {point && query === point.address && <p className="mt-1.5 text-xs text-emerald-700">Location selected</p>}
    </div>
  );
}
