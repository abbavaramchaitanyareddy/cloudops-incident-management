import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { IncidentForm } from '../components/incidents/IncidentForm';
import { incidentService } from '../services/incidentService';
import { useToast } from '../context/ToastContext';
import { getApiErrorMessage } from '../utils/formatters';

export const EditIncidentPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    incidentService
      .getIncidentById(id)
      .then((res) => {
        if (!active) return;
        if (!res.data.permissions?.canEdit) {
          toast.error('You do not have permission to edit this incident.');
          navigate(`/incidents/${id}`, { replace: true });
          return;
        }
        setIncident(res.data.incident);
      })
      .catch((err) => {
        if (!active) return;
        toast.error(getApiErrorMessage(err, 'Incident not found.'));
        navigate('/incidents', { replace: true });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, navigate, toast]);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      const res = await incidentService.updateIncident(id, payload);
      toast.success(`Incident ${res.data.incident.incidentKey} updated successfully.`);
      navigate(`/incidents/${id}`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update incident.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="card h-96 animate-pulse bg-slate-100" />
      </div>
    );
  }

  if (!incident) return null;

  return (
    <div className="animate-fade-in mx-auto max-w-4xl space-y-5">
      <div>
        <span className="rounded-md bg-brand-50 px-2.5 py-1 font-mono text-xs font-bold text-brand-700 ring-1 ring-brand-200/70">
          {incident.incidentKey}
        </span>
        <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900">
          Edit Incident
        </h2>
        <p className="mt-0.5 text-sm text-slate-500">
          Update status, priority, ownership, or document resolution notes.
        </p>
      </div>

      <IncidentForm
        mode="edit"
        initialValues={incident}
        submitting={submitting}
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/incidents/${id}`)}
      />
    </div>
  );
};
