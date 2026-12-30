export const StatCardSkeleton = () => (
  <div className="card animate-pulse p-5">
    <div className="flex items-start justify-between">
      <div className="space-y-3">
        <div className="h-3.5 w-24 rounded bg-slate-200" />
        <div className="h-8 w-16 rounded bg-slate-200" />
      </div>
      <div className="h-10 w-10 rounded-xl bg-slate-200" />
    </div>
    <div className="mt-4 h-3 w-32 rounded bg-slate-100" />
  </div>
);

export const TableSkeleton = ({ rows = 6, cols = 6 }) => (
  <div className="card overflow-hidden">
    <div className="divide-y divide-slate-100">
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div key={rIdx} className="grid animate-pulse gap-4 px-5 py-4" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {Array.from({ length: cols }).map((__, cIdx) => (
            <div key={cIdx} className="h-4 rounded bg-slate-200/80" />
          ))}
        </div>
      ))}
    </div>
  </div>
);

export const ChartSkeleton = () => (
  <div className="card animate-pulse p-6">
    <div className="h-4 w-40 rounded bg-slate-200" />
    <div className="mt-2 h-3 w-56 rounded bg-slate-100" />
    <div className="mt-6 h-60 w-full rounded-xl bg-slate-100" />
  </div>
);

export const PageLoader = () => (
  <div className="flex min-h-screen items-center justify-center bg-slate-50">
    <div className="flex flex-col items-center gap-3">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
      <p className="text-sm font-medium text-slate-600">Loading CloudOps...</p>
    </div>
  </div>
);
