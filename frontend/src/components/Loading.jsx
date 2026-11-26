export default function Loading({ label = 'Loading...', compact = false }) {
  return (
    <div className={`flex items-center justify-center gap-3 text-slate-500 ${compact ? 'py-4' : 'py-14'}`}>
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-brand-600" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
