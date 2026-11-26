import { useApiStatus } from '../api/client';

export default function GlobalStatus() {
  const { loading, slow } = useApiStatus();
  if (!loading) return null;
  if (slow) {
    return (
      <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-sm font-medium text-amber-900">
        The server is waking up. The first request after inactivity can take up to a minute.
      </div>
    );
  }
  return <div aria-label="Request in progress" className="h-0.5 w-full animate-pulse bg-brand-500" />;
}
