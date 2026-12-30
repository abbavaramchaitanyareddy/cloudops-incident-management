import { useEffect, useState } from 'react';
import { Save, ArrowLeft } from 'lucide-react';
import { CATEGORIES, ENVIRONMENTS, PRIORITIES, STATUSES, PRIORITY_META, STATUS_META } from '../../utils/constants';
import { userService } from '../../services/userService';

export const IncidentForm = ({
  initialValues = {},
  onSubmit,
  onCancel,
  submitting = false,
  mode = 'create',
}) => {
  const [form, setForm] = useState({
    title: initialValues.title || '',
    description: initialValues.description || '',
    category: initialValues.category || 'Compute',
    priority: initialValues.priority || 'MEDIUM',
    status: initialValues.status || 'OPEN',
    environment: initialValues.environment || 'Production',
    affectedService: initialValues.affectedService || '',
    assignedTo: initialValues.assignedTo?._id || initialValues.assignedTo || '',
    resolutionNotes: initialValues.resolutionNotes || '',
  });
  const [assignees, setAssignees] = useState([]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    let active = true;
    userService
      .getAssignees()
      .then((res) => {
        if (active) setAssignees(res.data?.users || []);
      })
      .catch(() => {
        if (active) setAssignees([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (form.title.trim().length < 5) {
      nextErrors.title = 'Title must be at least 5 characters.';
    }
    if (form.description.trim().length < 10) {
      nextErrors.description = 'Description must be at least 10 characters.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      affectedService: form.affectedService.trim(),
      resolutionNotes: form.resolutionNotes.trim(),
      assignedTo: form.assignedTo || null,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="card p-6">
        <h2 className="text-base font-bold text-slate-900">Incident Details</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Provide accurate technical context so engineers can triage quickly.
        </p>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label htmlFor="title" className="label-text">
              Incident Title *
            </label>
            <input
              id="title"
              name="title"
              type="text"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g., Primary PostgreSQL cluster experiencing high write latency"
              className={`input-field ${errors.title ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20' : ''}`}
              maxLength={160}
              required
            />
            {errors.title && <p className="mt-1 text-xs font-medium text-rose-600">{errors.title}</p>}
          </div>

          <div className="md:col-span-2">
            <label htmlFor="description" className="label-text">
              Description &amp; Impact *
            </label>
            <textarea
              id="description"
              name="description"
              rows={5}
              value={form.description}
              onChange={handleChange}
              placeholder="Describe observed symptoms, error rates, affected regions, and timeline..."
              className={`input-field resize-y ${errors.description ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20' : ''}`}
              maxLength={4000}
              required
            />
            {errors.description && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.description}</p>
            )}
          </div>

          <div>
            <label htmlFor="category" className="label-text">
              Category
            </label>
            <select
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
              className="input-field"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="environment" className="label-text">
              Environment
            </label>
            <select
              id="environment"
              name="environment"
              value={form.environment}
              onChange={handleChange}
              className="input-field"
            >
              {ENVIRONMENTS.map((env) => (
                <option key={env} value={env}>
                  {env}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="priority" className="label-text">
              Priority
            </label>
            <select
              id="priority"
              name="priority"
              value={form.priority}
              onChange={handleChange}
              className="input-field"
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {PRIORITY_META[p].label} ({p})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="status" className="label-text">
              Status
            </label>
            <select
              id="status"
              name="status"
              value={form.status}
              onChange={handleChange}
              className="input-field"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_META[s].label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="affectedService" className="label-text">
              Affected Service
            </label>
            <input
              id="affectedService"
              name="affectedService"
              type="text"
              value={form.affectedService}
              onChange={handleChange}
              placeholder="e.g., eks-prod-cluster, auth-api"
              className="input-field"
              maxLength={120}
            />
          </div>

          <div>
            <label htmlFor="assignedTo" className="label-text">
              Assign Owner
            </label>
            <select
              id="assignedTo"
              name="assignedTo"
              value={form.assignedTo}
              onChange={handleChange}
              className="input-field"
            >
              <option value="">Unassigned</option>
              {assignees.map((member) => (
                <option key={member._id} value={member._id}>
                  {member.name} — {member.role}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="text-base font-bold text-slate-900">Resolution Notes</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Document root cause analysis, mitigation steps, and follow-up actions.
        </p>
        <div className="mt-4">
          <textarea
            id="resolutionNotes"
            name="resolutionNotes"
            rows={4}
            value={form.resolutionNotes}
            onChange={handleChange}
            placeholder="Record investigation updates or final resolution summary..."
            className="input-field resize-y"
            maxLength={3000}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <button type="button" onClick={onCancel} className="btn-secondary" disabled={submitting}>
          <ArrowLeft className="h-4 w-4" />
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={submitting}>
          <Save className="h-4 w-4" />
          {submitting
            ? mode === 'edit'
              ? 'Saving Changes...'
              : 'Creating Incident...'
            : mode === 'edit'
            ? 'Save Changes'
            : 'Create Incident'}
        </button>
      </div>
    </form>
  );
};
