import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { incidentService } from '../services/incidentService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import { CATEGORIES, PRIORITIES, STATUSES, PRIORITY_META, STATUS_META } from '../utils/constants';
import { PriorityBadge, StatusBadge, EnvironmentBadge } from '../components/common/Badges';
import { Pagination } from '../components/common/Pagination';
import { TableSkeleton } from '../components/common/LoadingSkeleton';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { formatRelativeTime, getApiErrorMessage } from '../utils/formatters';

export const IncidentsPage = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [incidents, setIncidents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0, limit: 8 });
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const search = searchParams.get('search') || '';
  const status = searchParams.get('status') || '';
  const priority = searchParams.get('priority') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = parseInt(searchParams.get('page') || '1', 10) || 1;

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const updateParam = useCallback(
    (updates) => {
      const next = new URLSearchParams(searchParams);
      Object.entries(updates).forEach(([key, value]) => {
        if (value === '' || value === null || value === undefined) {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      });
      setSearchParams(next);
    },
    [searchParams, setSearchParams]
  );

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== search) {
        updateParam({ search: searchInput.trim(), page: 1 });
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput, search, updateParam]);

  const loadIncidents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await incidentService.getIncidents({
        search,
        status,
        priority,
        category,
        sort,
        page,
        limit: 8,
      });
      setIncidents(res.data?.incidents || []);
      setPagination(res.data?.pagination || { page: 1, totalPages: 1, total: 0, limit: 8 });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to fetch incidents.'));
    } finally {
      setLoading(false);
    }
  }, [search, status, priority, category, sort, page, toast]);

  useEffect(() => {
    loadIncidents();
  }, [loadIncidents]);

  const hasFilters = Boolean(search || status || priority || category || sort !== 'newest');

  const clearFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const canEdit = (inc) => {
    if (isAdmin) return true;
    return inc.createdBy?._id === user?._id || inc.assignedTo?._id === user?._id;
  };

  const canDelete = (inc) => {
    if (isAdmin) return true;
    return inc.createdBy?._id === user?._id;
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await incidentService.deleteIncident(deleteTarget._id);
      toast.success(`Incident ${deleteTarget.incidentKey} deleted.`);
      setDeleteTarget(null);
      loadIncidents();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Unable to delete incident.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="animate-fade-in space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">All Incidents</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Search, triage, assign, and resolve cloud infrastructure incidents.
          </p>
        </div>
        <button type="button" onClick={() => navigate('/incidents/new')} className="btn-primary">
          <Plus className="h-4 w-4" />
          New Incident
        </button>
      </div>

      {/* Filters toolbar */}
      <div className="card p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filter &amp; Sort
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset filters
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by title, ID (INC-1001), or service..."
              className="input-field pl-10"
            />
          </div>

          <select
            value={status}
            onChange={(e) => updateParam({ status: e.target.value, page: 1 })}
            className="input-field"
            aria-label="Filter by status"
          >
            <option value="">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_META[s].label}
              </option>
            ))}
          </select>

          <select
            value={priority}
            onChange={(e) => updateParam({ priority: e.target.value, page: 1 })}
            className="input-field"
            aria-label="Filter by priority"
          >
            <option value="">All Priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {PRIORITY_META[p].label}
              </option>
            ))}
          </select>

          <div className="flex gap-2">
            <select
              value={category}
              onChange={(e) => updateParam({ category: e.target.value, page: 1 })}
              className="input-field min-w-0 flex-1"
              aria-label="Filter by category"
            >
              <option value="">Category</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={sort}
              onChange={(e) => updateParam({ sort: e.target.value, page: 1 })}
              className="input-field w-28 shrink-0"
              aria-label="Sort incidents"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
            </select>
          </div>
        </div>
      </div>

      {/* Data Table */}
      {loading ? (
        <TableSkeleton rows={8} cols={7} />
      ) : incidents.length === 0 ? (
        <div className="card p-6">
          <EmptyState
            title={hasFilters ? 'No matching incidents found' : 'No incidents recorded'}
            description={
              hasFilters
                ? 'Try clearing or broadening your search and filter criteria.'
                : 'Start tracking infrastructure issues by reporting your first incident.'
            }
            action={
              hasFilters ? (
                <button type="button" onClick={clearFilters} className="btn-secondary">
                  <RotateCcw className="h-4 w-4" />
                  Clear Filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate('/incidents/new')}
                  className="btn-primary"
                >
                  <Plus className="h-4 w-4" />
                  Create Incident
                </button>
              )
            }
          />
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Incident</th>
                  <th className="px-4 py-3.5">Category / Env</th>
                  <th className="px-4 py-3.5">Priority</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Assigned To</th>
                  <th className="px-4 py-3.5">Created</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {incidents.map((inc) => (
                  <tr key={inc._id} className="transition hover:bg-slate-50/80">
                    <td className="px-5 py-3.5">
                      <Link to={`/incidents/${inc._id}`} className="group block max-w-xs">
                        <span className="font-mono text-[11px] font-semibold text-brand-600">
                          {inc.incidentKey}
                        </span>
                        <p className="mt-0.5 truncate font-semibold text-slate-900 group-hover:text-brand-600">
                          {inc.title}
                        </p>
                      </Link>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-xs font-semibold text-slate-700">{inc.category}</p>
                      <div className="mt-1">
                        <EnvironmentBadge environment={inc.environment} />
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <PriorityBadge priority={inc.priority} />
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={inc.status} />
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-700">
                      {inc.assignedTo?.name || (
                        <span className="italic text-slate-400">Unassigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {formatRelativeTime(inc.createdAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          to={`/incidents/${inc._id}`}
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-brand-600"
                          title="View details"
                          aria-label={`View ${inc.title}`}
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        {canEdit(inc) && (
                          <Link
                            to={`/incidents/${inc._id}/edit`}
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-indigo-600"
                            title="Edit incident"
                            aria-label={`Edit ${inc.title}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                        )}
                        {canDelete(inc) && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(inc)}
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                            title="Delete incident"
                            aria-label={`Delete ${inc.title}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            limit={pagination.limit}
            onPageChange={(nextPage) => updateParam({ page: nextPage })}
          />
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Incident?"
        message={`Are you sure you want to permanently delete "${deleteTarget?.title}" (${deleteTarget?.incidentKey})? This action cannot be undone.`}
        confirmLabel="Delete Incident"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />
    </div>
  );
};
