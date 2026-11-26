const styles = {
  PENDING: 'bg-amber-50 text-amber-700 ring-amber-200',
  ASSIGNED: 'bg-sky-50 text-sky-700 ring-sky-200',
  IN_PROGRESS: 'bg-violet-50 text-violet-700 ring-violet-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  CANCELLED: 'bg-rose-50 text-rose-700 ring-rose-200',
  AVAILABLE: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  BUSY: 'bg-amber-50 text-amber-700 ring-amber-200',
  INACTIVE: 'bg-slate-100 text-slate-600 ring-slate-200',
};

export default function StatusBadge({ status }) {
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${styles[status] || 'bg-slate-100 text-slate-600 ring-slate-200'}`}>{status?.replaceAll('_', ' ')}</span>;
}
