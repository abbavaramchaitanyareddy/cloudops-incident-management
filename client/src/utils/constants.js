export const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

export const STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED'];

export const ENVIRONMENTS = ['Production', 'Staging', 'Development'];

export const CATEGORIES = [
  'Compute',
  'Database',
  'Networking',
  'Security',
  'Storage',
  'Kubernetes',
  'CI/CD',
  'API Gateway',
  'Monitoring',
  'Other',
];

export const PRIORITY_META = {
  LOW: {
    label: 'Low',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    dotClass: 'bg-slate-400',
    color: '#64748B',
  },
  MEDIUM: {
    label: 'Medium',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    dotClass: 'bg-blue-500',
    color: '#3B82F6',
  },
  HIGH: {
    label: 'High',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    dotClass: 'bg-amber-500',
    color: '#F59E0B',
  },
  CRITICAL: {
    label: 'Critical',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-500',
    color: '#EF4444',
  },
};

export const STATUS_META = {
  OPEN: {
    label: 'Open',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-500',
    color: '#EF4444',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    dotClass: 'bg-indigo-500',
    color: '#6366F1',
  },
  RESOLVED: {
    label: 'Resolved',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
    color: '#10B981',
  },
};

export const ROLE_META = {
  ADMIN: {
    label: 'Admin',
    badgeClass: 'bg-violet-500/15 text-violet-300 border-violet-400/30',
    lightBadgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
  },
  DEVELOPER: {
    label: 'Developer',
    badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-400/30',
    lightBadgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
  },
};
