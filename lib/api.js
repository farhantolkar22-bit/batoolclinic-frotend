import axios from 'axios';

// Environment-based API Base URL configured via NEXT_PUBLIC_API_URL in .env.local / .env
// When served behind a reverse proxy or accessed from a LAN device (phone/tablet) when NEXT_PUBLIC_API_URL
// points to localhost, automatically use relative /api requests proxied via next.config.js rewrites().
const CONFIGURED_API_URL = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');

export function resolveApiBaseUrl() {
  if (typeof window !== 'undefined' && CONFIGURED_API_URL) {
    const isLocalTarget = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(CONFIGURED_API_URL);
    const browserHost = window.location.hostname;
    const isLocalBrowser = browserHost === 'localhost' || browserHost === '127.0.0.1';
    if (isLocalTarget && !isLocalBrowser) {
      return '';
    }
  }
  return CONFIGURED_API_URL;
}

export const API_BASE_URL = CONFIGURED_API_URL;

// Centralized Axios instance
export const apiClient = axios.create({
  baseURL: resolveApiBaseUrl(),
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let memoryToken = '';
let memoryPatientToken = '';

export function setAuthToken(token) {
  memoryToken = token || '';
  if (memoryToken) {
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.setItem('batool_admin_token', memoryToken);
      } catch {}
    }
  }
}

export function clearAuthToken() {
  memoryToken = '';
  delete apiClient.defaults.headers.common.Authorization;
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem('batool_admin_token');
      sessionStorage.removeItem('batool_admin_token');
    } catch {}
  }
}

export function getPatientToken() {
  if (memoryPatientToken) return memoryPatientToken;
  if (typeof window !== 'undefined') {
    try {
      return localStorage.getItem('batool_patient_token') || '';
    } catch {}
  }
  return '';
}

export function setPatientToken(token) {
  memoryPatientToken = token || '';
  if (typeof window !== 'undefined') {
    try {
      if (memoryPatientToken) {
        localStorage.setItem('batool_patient_token', memoryPatientToken);
      } else {
        localStorage.removeItem('batool_patient_token');
      }
    } catch {}
  }
}

export function clearPatientToken() {
  memoryPatientToken = '';
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem('batool_patient_token');
    } catch {}
  }
}

// Request Interceptor: Resolve dynamic LAN/proxy baseURL + Attach role-appropriate JWT cleanly
apiClient.interceptors.request.use(
  (config) => {
    config.baseURL = resolveApiBaseUrl();
    const requestUrl = String(config.url || '');
    const isAdminRoute = requestUrl.startsWith('/api/admin');
    const isPatientProtectedRoute =
      requestUrl.startsWith('/api/patient') || requestUrl.startsWith('/api/appointments');

    let token = '';
    if (isAdminRoute) {
      token = memoryToken;
      if (!token && typeof window !== 'undefined') {
        try {
          token = sessionStorage.getItem('batool_admin_token') || '';
        } catch {}
      }
    } else if (isPatientProtectedRoute) {
      token = getPatientToken();
    }

    if (token) {
      if (typeof config.headers?.set === 'function') {
        if (!config.headers.get('Authorization')) {
          config.headers.set('Authorization', `Bearer ${token}`);
        }
      } else {
        config.headers = config.headers || {};
        if (!config.headers.Authorization) {
          config.headers.Authorization = `Bearer ${token}`;
        }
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

// Patient Auth & Personal Bookings Services
export const patientApi = {
  register: (payload) => apiClient.post('/api/patient/register', payload),
  login: (email, password) => apiClient.post('/api/patient/login', { email, password }),
  requestOtp: (payload) => apiClient.post('/api/patient/otp/request', payload),
  verifyOtp: (email, otp) => apiClient.post('/api/patient/otp/verify', { email, otp }),
  getProfile: () => apiClient.get('/api/patient/me'),
  getMyAppointments: () => apiClient.get('/api/patient/appointments'),
};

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
  getAppointments: (date, { page = 1, limit = 10, status = 'all' } = {}) =>
    apiClient.get(
      `/api/admin/appointments?date=${encodeURIComponent(date)}&page=${page}&limit=${limit}&status=${encodeURIComponent(status)}`
    ),
  updateStatus: (id, status, notes = '') =>
    apiClient.patch(`/api/admin/appointments/${encodeURIComponent(id)}`, { status, notes }),
  search: (q) => apiClient.get(`/api/admin/search?q=${encodeURIComponent(q)}`),
  createWalkIn: (payload) => apiClient.post('/api/admin/appointments', payload),
  getPatients: (q = '', { page = 1, limit = 10 } = {}) =>
    apiClient.get(
      `/api/admin/patients?page=${page}&limit=${limit}${q ? `&q=${encodeURIComponent(q)}` : ''}`
    ),
};

export default apiClient;
