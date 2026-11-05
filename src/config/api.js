// If VITE_API_URL is defined (e.g. on Vercel), use it.
// Otherwise default to empty string so requests are relative (e.g. in local Vite dev proxy).
export const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

