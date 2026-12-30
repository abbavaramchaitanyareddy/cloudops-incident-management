import { useEffect, useState } from 'react';
import { Calendar, Mail, Building2, Briefcase, Save, ShieldCheck, CheckCircle2, ClipboardList, AlertCircle } from 'lucide-react';
import { userService } from '../services/userService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import { RoleBadge } from '../components/common/Badges';
import { formatDate, formatDateTime, getApiErrorMessage, getInitials } from '../utils/formatters';

export const ProfilePage = () => {
  const { user: authUser, updateUser } = useAuth();
  const toast = useToast();

  const [profile, setProfile] = useState(authUser);
  const [stats, setStats] = useState({ createdCount: 0, assignedCount: 0, resolvedAssignedCount: 0 });
  const [form, setForm] = useState({
    name: authUser?.name || '',
    email: authUser?.email || '',
    department: authUser?.department || '',
    jobTitle: authUser?.jobTitle || '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    userService
      .getProfile()
      .then((res) => {
        if (!active) return;
        const u = res.data.user;
        setProfile(u);
        setStats(res.data.stats || { createdCount: 0, assignedCount: 0, resolvedAssignedCount: 0 });
        setForm({
          name: u.name || '',
          email: u.email || '',
          department: u.department || '',
          jobTitle: u.jobTitle || '',
        });
      })
      .catch((err) => {
        if (active) toast.error(getApiErrorMessage(err, 'Failed to load profile.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [toast]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      toast.error('Name must be at least 2 characters.');
      return;
    }
    setSaving(true);
    try {
      const res = await userService.updateProfile({
        name: form.name.trim(),
        email: form.email.trim(),
        department: form.department.trim(),
        jobTitle: form.jobTitle.trim(),
      });
      setProfile(res.data.user);
      updateUser(res.data.user);
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="card h-44 animate-pulse bg-slate-100" />
        <div className="card h-72 animate-pulse bg-slate-100" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in mx-auto max-w-4xl space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">User Profile</h2>
        <p className="mt-0.5 text-sm text-slate-500">
          Manage your personal workspace details and review your account role.
        </p>
      </div>

      {/* Overview Header Card */}
      <div className="card overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-navy-900 via-brand-700 to-violet-600" />
        <div className="px-6 pb-6">
          <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white bg-gradient-to-br from-brand-500 to-violet-500 text-2xl font-extrabold text-white shadow-lg">
                {getInitials(profile?.name)}
              </div>
              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xl font-extrabold text-slate-900">{profile?.name}</h3>
                  <RoleBadge role={profile?.role} />
                </div>
                <p className="text-sm text-slate-500">
                  {profile?.jobTitle || 'Cloud Engineer'} · {profile?.department || 'Platform Engineering'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Calendar className="h-3.5 w-3.5" />
              Joined {formatDate(profile?.createdAt)}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                <AlertCircle className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Incidents Reported</p>
                <p className="text-lg font-extrabold text-slate-900">{stats.createdCount}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                <ClipboardList className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Assigned to Me</p>
                <p className="text-lg font-extrabold text-slate-900">{stats.assignedCount}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Resolved by Me</p>
                <p className="text-lg font-extrabold text-slate-900">{stats.resolvedAssignedCount}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile Form */}
      <form onSubmit={handleSubmit} className="card p-6 sm:p-7">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Account Information</h3>
            <p className="text-xs text-slate-500">Update your display name, contact email, and team metadata.</p>
          </div>
          <div className="hidden items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 sm:flex">
            <ShieldCheck className="h-3.5 w-3.5 text-brand-500" />
            Role managed by Admin
          </div>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-name" className="label-text">
              Full Name
            </label>
            <input
              id="profile-name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              className="input-field"
              required
            />
          </div>

          <div>
            <label htmlFor="profile-email" className="label-text">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="profile-email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                className="input-field pl-10"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="profile-department" className="label-text">
              Department
            </label>
            <div className="relative">
              <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="profile-department"
                name="department"
                type="text"
                value={form.department}
                onChange={handleChange}
                className="input-field pl-10"
              />
            </div>
          </div>

          <div>
            <label htmlFor="profile-jobTitle" className="label-text">
              Job Title
            </label>
            <div className="relative">
              <Briefcase className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="profile-jobTitle"
                name="jobTitle"
                type="text"
                value={form.jobTitle}
                onChange={handleChange}
                className="input-field pl-10"
              />
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <p className="text-xs text-slate-500">
            Last login: <span className="font-medium text-slate-700">{formatDateTime(profile?.lastLoginAt)}</span>
          </p>
          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
};
