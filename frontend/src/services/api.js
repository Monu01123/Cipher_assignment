import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('css_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('css_token');
      localStorage.removeItem('css_user');
    }
    return Promise.reject(err);
  }
);

// ── Assignments ──────────────────────────────────────────────
export const getAssignments = () => api.get('/assignments').then((r) => r.data.data);
export const getAssignment = (id) => api.get(`/assignments/${id}`).then((r) => r.data.data);

// ── Execute ──────────────────────────────────────────────────
export const executeQuery = (payload) => api.post('/execute', payload).then((r) => r.data);

// ── Hints ────────────────────────────────────────────────────
export const getHint = (payload) => api.post('/hint', payload).then((r) => r.data);

// ── Auth ─────────────────────────────────────────────────────
export const register = (data) => api.post('/auth/register', data).then((r) => r.data);
export const login = (data) => api.post('/auth/login', data).then((r) => r.data);
export const getMe = () => api.get('/auth/me').then((r) => r.data.user);

export default api;
