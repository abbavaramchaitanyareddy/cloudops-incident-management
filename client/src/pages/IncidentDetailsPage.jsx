import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Calendar,
  User as UserIcon,
  Server,
  CheckCircle2,
  Tag,
  Clock,
  ShieldAlert,
} from 'lucide-react';
import { incidentService } from '../services/incidentService';
import { useToast } from '../context/ToastContext';
import { PriorityBadge, StatusBadge, EnvironmentBadge, RoleBadge } from '../components/common/Badges';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { formatDateTime, getApiErrorMessage, getInitials } from '../utils/formatters';
import { STATUSES, STATUS_META } from '../utils/constants';

export const IncidentDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [incident, setIncident] = useState(null);
  const [permissions, setPermissions] = useState({ canEdit: false, canDelete: false });
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadIncident = useCallback(async () => {
    setLoading(true);
    try {
      const res = await incidentService.getIncidentById(id);
      setIncident(res.data.incident);
      setPermissions(res.data.permissions || { canEdit: false, canDelete: false });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Incident not found.'));
      navigate('/incidents', { replace: true });
    } finally {
      setLoading(false);
    }
  }, [id, navigate, toast]);

  useEffect(() => {
    loadIncident();
  }, [loadIncident]);

  const handleQuickStatusChange = async (nextStatus) => {
    if (!incident || nextStatus === incident.status) return;
    setUpdatingStatus(true);
    try {
      const res = await incidentService.updateIncident(incident._id, { status: nextStatus });
      setIncident(res.data.incident);
      toast.success(`Status updated to ${STATUS_META[nextStatus].label}.`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update status.'));
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDelete = async () => {
    if (!incident) return;
    setDeleting(true);
    try {
      await incidentService.deleteIncident(incident._id);
      toast.success(`Incident ${incident.incidentKey} deleted.`);
      navigate('/incidents', { replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete incident.'));
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl space-y-5">
        <div className="card h-40 animate-pulse bg-slate-100" />
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="card h-64 animate-pulse bg-slate-100 lg:col-span-2" />
          <div className="card h-64 animate-pulse bg-slate-100" />
        </div>
      </div>
    );
  }

  if (!incident) return null;

  return (
    <div className="animate-fade-in mx-auto max-w-5xl space-y-6">
      {/* Top navigation & actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/incidents"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Incidents
        </Link>

        <div className="flex items-center gap-2.5">
          {permissions.canEdit && (
            <Link to={`/incidents/${incident._id}/edit`} className="btn-secondary">
              <Pencil className="h-4 w-4" />
              Edit Incident
            </Link>
          )}
          {permissions.canDelete && (
            <button type="button" onClick={() => setConfirmOpen(true)} className="btn-danger">
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          )}
        </div>
      </div>

      {/* Header card */}
      <div className="card p-6 sm:p-7">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-md bg-brand-50 px-2.5 py-1 font-mono text-xs font-bold text-brand-700 ring-1 ring-brand-200/70">
            {incident.incidentKey}
          </span>
          <PriorityBadge priority={incident.priority} />
          <StatusBadge status={incident.status} />
          <EnvironmentBadge environment={incident.environment} />
        </div>

        <h2 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight text-slate-900">
          {incident.title}
        </h2>

        {/* Quick Status Workflow */}
        {permissions.canEdit && (
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-5">
            <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Update Status:
            </span>
            {STATUSES.map((s) => {
              const active = incident.status === s;
              return (
                <button
                  key={s}
                  type="button"
                  disabled={updatingStatus || active}
                  onClick={() => handleQuickStatusChange(s)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-navy-900 text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  } disabled:cursor-default`}
                >
                  {STATUS_META[s].label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="card p-6">
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Description &amp; Impact
            </h3>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {incident.description}
            </p>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-slate-500">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Resolution Notes
              </h3>
              {permissions.canEdit && (
                <Link
                  to={`/incidents/${incident._id}/edit`}
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700"
                >
                  Update notes
                </Link>
              )}
            </div>
            {incident.resolutionNotes ? (
              <div className="mt-3 rounded-xl border border-emerald-200/70 bg-emerald-50/50 p-4">
                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {incident.resolutionNotes}
                </p>
              </div>
            ) : (
              <p className="mt-3 text-sm italic text-slate-400">
                No resolution notes recorded yet. Add root cause findings and remediation steps once available.
              </p>
            )}
          </div>
        </div>

        {/* Metadata Sidebar */}
        <div className="space-y-5">
          <div className="card p-6">
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">Metadata</h3>
            <dl className="mt-4 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Tag className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <dt className="text-xs font-medium text-slate-500">Category</dt>
                  <dd className="font-semibold text-slate-900">{incident.category}</dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Server className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <dt className="text-xs font-medium text-slate-500">Affected Service</dt>
                  <dd className="font-mono text-xs font-semibold text-slate-800">
                    {incident.affectedService || 'Not specified'}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <dt className="text-xs font-medium text-slate-500">Reported At</dt>
                  <dd className="text-xs font-semibold text-slate-800">
                    {formatDateTime(incident.createdAt)}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <dt className="text-xs font-medium text-slate-500">Last Updated</dt>
                  <dd className="text-xs font-semibold text-slate-800">
                    {formatDateTime(incident.updatedAt)}
                  </dd>
                </div>
              </div>

              {incident.resolvedAt && (
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <div>
                    <dt className="text-xs font-medium text-slate-500">Resolved At</dt>
                    <dd className="text-xs font-semibold text-emerald-700">
                      {formatDateTime(incident.resolvedAt)}
                    </dd>
                  </div>
                </div>
              )}
            </dl>
          </div>

          <div className="card p-6">
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">People</h3>

            <div className="mt-4 space-y-4">
              <div>
                <p className="mb-1.5 text-xs font-medium text-slate-500">Assigned Owner</p>
                {incident.assignedTo ? (
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-violet-500 text-xs font-bold text-white">
                      {getInitials(incident.assignedTo.name)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {incident.assignedTo.name}
                      </p>
                      <RoleBadge role={incident.assignedTo.role} />
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <UserIcon className="h-4 w-4" />
                    Unassigned
                  </div>
                )}
              </div>

              <div className="border-t border-slate-100 pt-4">
                <p className="mb-1.5 text-xs font-medium text-slate-500">Reported By</p>
                {incident.createdBy ? (
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-700">
                      {getInitials(incident.createdBy.name)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {incident.createdBy.name}
                      </p>
                      <p className="truncate text-xs text-slate-500">{incident.createdBy.email}</p>
                    </div>
                  </div>
                ) : (
                  <span className="text-xs text-slate-400">Unknown user</span>
                )}
              </div>
            </div>
          </div>

          {!permissions.canEdit && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Read-only access. Only administrators, the reporter, or the assigned owner can edit this incident.
              </span>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete Incident?"
        message={`Permanently delete "${incident.title}" (${incident.incidentKey})? This action cannot be undone.`}
        confirmLabel="Delete Incident"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => !deleting && setConfirmOpen(false)}
      />
    </div>
  );
};
