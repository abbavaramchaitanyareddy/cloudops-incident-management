import { PRIORITY_META, STATUS_META, ROLE_META } from '../../utils/constants';

export const PriorityBadge = ({ priority }) => {
  const meta = PRIORITY_META[priority] || PRIORITY_META.MEDIUM;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
      {meta.label}
    </span>
  );
};

export const StatusBadge = ({ status }) => {
  const meta = STATUS_META[status] || STATUS_META.OPEN;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
      {meta.label}
    </span>
  );
};

export const RoleBadge = ({ role, dark = false }) => {
  const meta = ROLE_META[role] || ROLE_META.DEVELOPER;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
        dark ? meta.badgeClass : meta.lightBadgeClass
      }`}
    >
      {meta.label}
    </span>
  );
};

export const EnvironmentBadge = ({ environment }) => {
  const cls =
    environment === 'Production'
      ? 'bg-slate-900 text-white'
      : environment === 'Staging'
      ? 'bg-amber-100 text-amber-800'
      : 'bg-sky-100 text-sky-800';
  return (
    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${cls}`}>
      {environment || 'Production'}
    </span>
  );
};
