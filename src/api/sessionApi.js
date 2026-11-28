import api from './axiosConfig';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

export const sessionApi = {
  generateInterview: async (data) => {
    const res = await api.post('/sessions/generate', data);
    return res.data;
  },

  getSession: async (sessionId) => {
    const res = await api.get(`/sessions/${sessionId}`);
    return res.data;
  },

  getSessionProgress: async (sessionId) => {
    const res = await api.get(`/sessions/${sessionId}/progress`);
    return res.data;
  },

  getUserHistory: async (page = 0, size = 10) => {
    const res = await api.get(`/sessions?page=${page}&size=${size}`);
    return res.data;
  },

  getUserStats: async () => {
    const res = await api.get('/user/stats');
    return res.data;
  },

  toggleBookmark: async (sessionId, questionIndex) => {
    const res = await api.post(`/bookmarks/toggle/${sessionId}/${questionIndex}`);
    return res.data;
  },

  getBookmarks: async (sessionId) => {
    const res = await api.get(`/bookmarks/${sessionId}`);
    return res.data;
  },

  createEventSource: (sessionId) => {
    const token = localStorage.getItem('access_token');
    return new EventSource(`${API_BASE_URL}/api/v1/sessions/stream/${sessionId}?token=${token}`);
  },
};
