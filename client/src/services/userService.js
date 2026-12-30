import api from './api';

export const userService = {
  async getUsers() {
    const { data } = await api.get('/users');
    return data;
  },
  async getAssignees() {
    const { data } = await api.get('/users/assignees');
    return data;
  },
  async getProfile() {
    const { data } = await api.get('/users/profile');
    return data;
  },
  async updateProfile(payload) {
    const { data } = await api.put('/users/profile', payload);
    return data;
  },
  async updateUserByAdmin(id, payload) {
    const { data } = await api.patch(`/users/${id}`, payload);
    return data;
  },
  async deleteUserByAdmin(id) {
    const { data } = await api.delete(`/users/${id}`);
    return data;
  },
};
