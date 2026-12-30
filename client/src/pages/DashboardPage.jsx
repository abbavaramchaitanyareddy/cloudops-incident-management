import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  Clock,
  CheckCircle2,
  Flame,
  ArrowUpRight,
  RefreshCw,
  Plus,
  Users,
  Timer,
} from 'lucide-react';
import { dashboardService } from '../services/dashboardService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import { StatCard } from '../components/common/StatCard';
import { PriorityBadge, StatusBadge } from '../components/common/Badges';
import { PriorityChart } from '../components/charts/PriorityChart';
import { StatusChart } from '../components/charts/StatusChart';
import { TrendChart } from '../components/charts/TrendChart';
import { ChartSkeleton, StatCardSkeleton, TableSkeleton } from '../components/common/LoadingSkeleton';
import { EmptyState } from '../components/common/EmptyState';
import { formatRelativeTime, getApiErrorMessage } from '../utils/formatters';

export const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchStats = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError('');
      try {
        const res = await dashboardService.getStats();
        setData(res.data);
      } catch (err) {
        const msg = getApiErrorMessage(err, 'Failed to load dashboard metrics.');
        setError(msg);
        if (isRefresh) toast.error(msg);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [toast]
  );

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const summary = data?.summary || {};
  const charts = data?.charts || {};
  const recentIncidents = data?.recentIncidents || [];
  const maxCategoryCount = Math.max(1, ...(charts.byCategory || []).map((c) => c.count));

  return (
    <div className="animate-fade-in space-y-6">
      {/* Welcome header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Welcome back, {user?.name?.split(' ')[0] || 'Engineer'}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Live snapshot of cloud infrastructure incidents, severities, and resolution velocity.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => fetchStats(true)}
            disabled={refreshing || loading}
            className="btn-secondary"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button type="button" onClick={() => navigate('/incidents/new')} className="btn-primary">
            <Plus className="h-4 w-4" />
            Report Incident
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard
              title="Total Incidents"
              value={summary.totalIncidents ?? 0}
              subtitle={`${summary.teamMembers ?? 0} active engineers`}
              icon={Activity}
              accent="blue"
              onClick={() => navigate('/incidents')}
            />
            <StatCard
              title="Open"
              value={summary.openIncidents ?? 0}
              subtitle="Awaiting triage or action"
              icon={AlertCircle}
              accent="rose"
              onClick={() => navigate('/incidents?status=OPEN')}
            />
            <StatCard
              title="In Progress"
              value={summary.inProgressIncidents ?? 0}
              subtitle="Actively being investigated"
              icon={Clock}
              accent="indigo"
              onClick={() => navigate('/incidents?status=IN_PROGRESS')}
            />
            <StatCard
              title="Resolved"
              value={summary.resolvedIncidents ?? 0}
              subtitle={`${summary.resolutionRate ?? 0}% resolution rate`}
              icon={CheckCircle2}
              accent="emerald"
              onClick={() => navigate('/incidents?status=RESOLVED')}
            />
            <StatCard
              title="Critical Priority"
              value={summary.criticalIncidents ?? 0}
              subtitle={`${summary.activeCriticalIncidents ?? 0} currently unresolved`}
              icon={Flame}
              accent="amber"
              onClick={() => navigate('/incidents?priority=CRITICAL')}
            />
          </>
        )}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {loading ? (
          <>
            <div className="lg:col-span-2">
              <ChartSkeleton />
            </div>
            <ChartSkeleton />
          </>
        ) : (
          <>
            <div className="lg:col-span-2">
              <PriorityChart data={charts.byPriority} />
            </div>
            <StatusChart data={charts.byStatus} />
          </>
        )}
      </div>

      {/* Trend & Category Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {loading ? (
          <>
            <div className="lg:col-span-2">
              <ChartSkeleton />
            </div>
            <ChartSkeleton />
          </>
        ) : (
          <>
            <div className="lg:col-span-2">
              <TrendChart data={charts.trend} />
            </div>

            <div className="card flex flex-col justify-between p-5 sm:p-6">
              <div>
                <h3 className="text-base font-bold text-slate-900">Top Categories</h3>
                <p className="text-xs text-slate-500">Most affected infrastructure domains</p>

                <div className="mt-5 space-y-3.5">
                  {(charts.byCategory || []).length === 0 ? (
                    <p className="text-sm text-slate-400">No categories recorded yet.</p>
                  ) : (
                    charts.byCategory.slice(0, 6).map((item) => {
                      const pct = Math.round((item.count / maxCategoryCount) * 100);
                      return (
                        <div key={item.category}>
                          <div className="mb-1 flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-700">{item.category}</span>
                            <span className="font-mono font-medium text-slate-500">{item.count}</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-brand-500 to-violet-500 transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                    <Timer className="h-3.5 w-3.5 text-brand-500" />
                    Avg MTTR
                  </div>
                  <p className="mt-1 text-lg font-extrabold text-slate-900">
                    {summary.avgResolutionHours ?? 0}h
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                    <Users className="h-3.5 w-3.5 text-violet-500" />
                    Responders
                  </div>
                  <p className="mt-1 text-lg font-extrabold text-slate-900">
                    {summary.teamMembers ?? 0}
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Recent Incidents */}
      {loading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : (
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
            <div>
              <h3 className="text-base font-bold text-slate-900">Recent Incidents</h3>
              <p className="text-xs text-slate-500">Latest reported infrastructure events</p>
            </div>
            <Link
              to="/incidents"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 transition hover:text-brand-700"
            >
              View all
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentIncidents.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No incidents yet"
                description="Everything looks calm. Report an incident when an infrastructure event occurs."
                action={
                  <button
                    type="button"
                    onClick={() => navigate('/incidents/new')}
                    className="btn-primary"
                  >
                    <Plus className="h-4 w-4" />
                    Create First Incident
                  </button>
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3">Incident</th>
                    <th className="px-5 py-3">Category</th>
                    <th className="px-5 py-3">Priority</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Owner</th>
                    <th className="px-5 py-3 text-right">Reported</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {recentIncidents.map((inc) => (
                    <tr
                      key={inc._id}
                      onClick={() => navigate(`/incidents/${inc._id}`)}
                      className="cursor-pointer transition hover:bg-slate-50/90"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex flex-col">
                          <span className="font-mono text-[11px] font-semibold text-brand-600">
                            {inc.incidentKey}
                          </span>
                          <span className="mt-0.5 max-w-xs truncate font-semibold text-slate-900">
                            {inc.title}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-medium text-slate-600">
                        {inc.category}
                      </td>
                      <td className="px-5 py-3.5">
                        <PriorityBadge priority={inc.priority} />
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={inc.status} />
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {inc.assignedTo?.name || (
                          <span className="italic text-slate-400">Unassigned</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right text-xs text-slate-500">
                        {formatRelativeTime(inc.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
