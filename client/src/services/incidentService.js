import api from './api';

export const incidentService = {
  async getIncidents(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined)
    );
    const { data } = await api.get('/incidents', { params: cleanParams });
    return data;
  },
  async getIncidentById(id) {
    const { data } = await api.get(`/incidents/${id}`);
    return data;
  },
  async createIncident(payload) {
    const { data } = await api.post('/incidents', payload);
    return data;
  },
  async updateIncident(id, payload) {
    const { data } = await api.put(`/incidents/${id}`, payload);
    return data;
  },
  async deleteIncident(id) {
    const { data } = await api.delete(`/incidents/${id}`);
    return data;
  },
};
