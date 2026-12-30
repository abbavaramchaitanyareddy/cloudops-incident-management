import { useCallback, useEffect, useState } from 'react';
import { Shield, Users, Trash2, UserCheck, UserX } from 'lucide-react';
import { userService } from '../services/userService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import { RoleBadge } from '../components/common/Badges';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { TableSkeleton } from '../components/common/LoadingSkeleton';
import { formatDate, getApiErrorMessage, getInitials } from '../utils/formatters';

export const AdminUsersPage = () => {
  const { user: currentUser } = useAuth();
  const toast = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await userService.getUsers();
      setUsers(res.data?.users || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load users.'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleRoleChange = async (target, nextRole) => {
    if (target.role === nextRole) return;
    setBusyId(target._id);
    try {
      await userService.updateUserByAdmin(target._id, { role: nextRole });
      toast.success(`${target.name}'s role updated to ${nextRole}.`);
      loadUsers();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update role.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleActive = async (target) => {
    setBusyId(target._id);
    try {
      await userService.updateUserByAdmin(target._id, { isActive: !target.isActive });
      toast.success(
        `${target.name} has been ${target.isActive ? 'deactivated' : 'reactivated'}.`
      );
      loadUsers();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update account status.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await userService.deleteUserByAdmin(deleteTarget._id);
      toast.success(`User ${deleteTarget.name} removed.`);
      setDeleteTarget(null);
      loadUsers();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete user.'));
    } finally {
      setDeleting(false);
    }
  };

  const adminCount = users.filter((u) => u.role === 'ADMIN').length;
  const activeCount = users.filter((u) => u.isActive).length;

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Admin User Management
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Manage team roles, account status, and incident workload across CloudOps.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-3.5 py-2 text-xs font-semibold text-violet-700">
          <Shield className="h-4 w-4" />
          Administrator Access
        </div>
      </div>

      {/* Mini summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card flex items-center gap-4 p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Total Users</p>
            <p className="text-2xl font-extrabold text-slate-900">{users.length}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600 ring-1 ring-violet-100">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Administrators</p>
            <p className="text-2xl font-extrabold text-slate-900">{adminCount}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Active Accounts</p>
            <p className="text-2xl font-extrabold text-slate-900">{activeCount}</p>
          </div>
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={5} cols={6} />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-4 py-3.5">Department / Title</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-center">Workload</th>
                  <th className="px-4 py-3.5">Joined</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {users.map((u) => {
                  const isSelf = u._id === currentUser?._id;
                  const isBusy = busyId === u._id;
                  return (
                    <tr key={u._id} className="transition hover:bg-slate-50/80">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-violet-500 text-xs font-bold text-white">
                            {getInitials(u.name)}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">
                              {u.name}{' '}
                              {isSelf && (
                                <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                                  You
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-slate-500">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-xs font-semibold text-slate-700">
                          {u.jobTitle || 'Cloud Engineer'}
                        </p>
                        <p className="text-xs text-slate-500">{u.department || '—'}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        {isSelf ? (
                          <RoleBadge role={u.role} />
                        ) : (
                          <select
                            value={u.role}
                            disabled={isBusy}
                            onChange={(e) => handleRoleChange(u, e.target.value)}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 disabled:opacity-60"
                            aria-label={`Change role for ${u.name}`}
                          >
                            <option value="DEVELOPER">DEVELOPER</option>
                            <option value="ADMIN">ADMIN</option>
                          </select>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            u.isActive
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-slate-200 bg-slate-100 text-slate-500'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              u.isActive ? 'bg-emerald-500' : 'bg-slate-400'
                            }`}
                          />
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-center text-xs text-slate-600">
                        <span className="font-semibold text-slate-900">{u.incidentsAssigned ?? 0}</span> assigned
                        <span className="mx-1.5 text-slate-300">|</span>
                        <span className="font-semibold text-slate-900">{u.incidentsCreated ?? 0}</span> created
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">{formatDate(u.createdAt)}</td>
                      <td className="px-5 py-3.5">
                        {isSelf ? (
                          <span className="text-xs italic text-slate-400">Protected</span>
                        ) : (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleToggleActive(u)}
                              className={`rounded-lg p-2 transition ${
                                u.isActive
                                  ? 'text-slate-500 hover:bg-amber-50 hover:text-amber-600'
                                  : 'text-emerald-600 hover:bg-emerald-50'
                              }`}
                              title={u.isActive ? 'Deactivate user' : 'Activate user'}
                              aria-label={u.isActive ? `Deactivate ${u.name}` : `Activate ${u.name}`}
                            >
                              {u.isActive ? (
                                <UserX className="h-4 w-4" />
                              ) : (
                                <UserCheck className="h-4 w-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setDeleteTarget(u)}
                              className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                              title="Delete user"
                              aria-label={`Delete ${u.name}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove User Account?"
        message={`Delete "${deleteTarget?.name}" (${deleteTarget?.email})? Any incidents currently assigned to this user will become unassigned.`}
        confirmLabel="Delete User"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />
    </div>
  );
};
