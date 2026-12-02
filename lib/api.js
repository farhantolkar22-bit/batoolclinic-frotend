import axios from 'axios';

// Environment-based API Base URL configured via NEXT_PUBLIC_API_URL in .env.local / .env
// When served behind a same-domain reverse proxy (Nginx), leave NEXT_PUBLIC_API_URL empty for relative /api calls.
export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');

// Centralized Axios instance
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach Admin JWT if available
apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = sessionStorage.getItem('batool_admin_token') || localStorage.getItem('batool_admin_token');
      if (token && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Standardize error extraction
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const errorMsg =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      'Network communication error. Please check your connection.';
    
    return Promise.reject({
      ok: false,
      status: error.response?.status || 500,
      error: errorMsg,
      data: error.response?.data || null,
    });
  }
);

// =========================================================================
// REUSABLE API SERVICES
// =========================================================================

// Public Clinic Services
export const clinicApi = {
  getConfig: () => apiClient.get('/api/config'),
  getHealth: () => apiClient.get('/api/health'),
  getSlots: (date) => apiClient.get(`/api/slots?date=${encodeURIComponent(date)}`),
  createAppointment: (payload) => apiClient.post('/api/appointments', payload),
  getAppointment: (reference, phone) =>
    apiClient.get(`/api/appointments/${encodeURIComponent(reference)}?phone=${encodeURIComponent(phone)}`),
  cancelAppointment: (reference, phone) =>
    apiClient.post(`/api/appointments/${encodeURIComponent(reference)}/cancel`, { phone }),
};

// Admin Services
export const adminApi = {
  login: (email, password) => apiClient.post('/api/admin/login', { email, password }),
  getProfile: () => apiClient.get('/api/admin/me'),
  getAppointments: (date) => apiClient.get(`/api/admin/appointments?date=${encodeURIComponent(date)}`),
  updateStatus: (id, status, notes = '') =>
    apiClient.patch(`/api/admin/appointments/${encodeURIComponent(id)}`, { status, notes }),
  search: (q) => apiClient.get(`/api/admin/search?q=${encodeURIComponent(q)}`),
  createWalkIn: (payload) => apiClient.post('/api/admin/appointments', payload),
  getPatients: (q = '') =>
    apiClient.get(`/api/admin/patients${q ? `?q=${encodeURIComponent(q)}` : ''}`),
};

export default apiClient;
