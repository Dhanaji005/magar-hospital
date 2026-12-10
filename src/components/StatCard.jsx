import { Link } from 'react-router-dom';

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'blue',
  to,
}) {
  const accentStyles = {
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    sky: 'bg-sky-50 text-sky-600 border-sky-100',
  };

  const content = (
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
          {title}
        </p>
        <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
        {subtitle && (
          <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
        )}
      </div>
      {Icon && (
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border ${
            accentStyles[accent] || accentStyles.blue
          }`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      )}
    </div>
  );

  if (to) {
    return (
      <Link
        to={to}
        className="block rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-colors hover:border-blue-400 hover:bg-blue-50/30"
      >
        {content}
      </Link>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      {content}
    </div>
  );
}
