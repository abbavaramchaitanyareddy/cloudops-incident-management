import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IncidentForm } from '../components/incidents/IncidentForm';
import { incidentService } from '../services/incidentService';
import { useToast } from '../context/ToastContext';
import { getApiErrorMessage } from '../utils/formatters';

export const CreateIncidentPage = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      const res = await incidentService.createIncident(payload);
      const created = res.data.incident;
      toast.success(`Incident ${created.incidentKey} created successfully.`);
      navigate(`/incidents/${created._id}`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to create incident.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="animate-fade-in mx-auto max-w-4xl space-y-5">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">Report New Incident</h2>
        <p className="mt-0.5 text-sm text-slate-500">
          Log an infrastructure disruption, security alert, or deployment failure for triage.
        </p>
      </div>

      <IncidentForm
        mode="create"
        submitting={submitting}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/incidents')}
      />
    </div>
  );
};
