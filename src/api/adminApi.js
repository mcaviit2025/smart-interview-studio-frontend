import api from './axiosConfig';

export const adminApi = {
  getStats: async () => {
    const res = await api.get('/admin/stats');
    return res.data;
  },

  getUsers: async (page = 0, size = 20) => {
    const res = await api.get(`/admin/users?page=${page}&size=${size}`);
    return res.data;
  },

  toggleUserStatus: async (userId) => {
    const res = await api.patch(`/admin/users/${userId}/toggle-status`);
    return res.data;
  },

  updateUserRole: async (userId, role) => {
    const res = await api.patch(`/admin/users/${userId}/role?role=${role}`);
    return res.data;
  },

  getSettings: async () => {
    const res = await api.get('/admin/settings');
    return res.data;
  },

  updateSetting: async (key, value, description) => {
    const res = await api.put(`/admin/settings/${key}`, { value, description });
    return res.data;
  },
};
