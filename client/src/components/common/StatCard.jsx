const ACCENT_MAP = {
  blue: 'bg-blue-50 text-blue-600 ring-blue-100',
  rose: 'bg-rose-50 text-rose-600 ring-rose-100',
  indigo: 'bg-indigo-50 text-indigo-600 ring-indigo-100',
  emerald: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
  violet: 'bg-violet-50 text-violet-600 ring-violet-100',
  amber: 'bg-amber-50 text-amber-600 ring-amber-100',
};

export const StatCard = ({ title, value, subtitle, icon: Icon, accent = 'blue', onClick }) => {
  const accentCls = ACCENT_MAP[accent] || ACCENT_MAP.blue;
  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`card w-full p-5 text-left transition-all duration-200 ${
        onClick ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-card-hover' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">{value}</p>
        </div>
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${accentCls}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {subtitle && <p className="mt-3 text-xs font-medium text-slate-500">{subtitle}</p>}
    </Wrapper>
  );
};
