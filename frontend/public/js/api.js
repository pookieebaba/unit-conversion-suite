/**
 * js/api.js
 * API client — all HTTP calls to the backend.
 * Uses fetch() with automatic JWT header injection.
 */

const API_BASE = 'http://localhost:5000/api';

// ── Token Management ──────────────────────────────────────────
const Auth = {
  getToken  : ()  => localStorage.getItem('ucs_token'),
  setToken  : (t) => localStorage.setItem('ucs_token', t),
  removeToken: () => localStorage.removeItem('ucs_token'),
  getUser   : ()  => { try { return JSON.parse(localStorage.getItem('ucs_user')); } catch { return null; } },
  setUser   : (u) => localStorage.setItem('ucs_user', JSON.stringify(u)),
  removeUser: () => localStorage.removeItem('ucs_user'),
  isLoggedIn: ()  => !!localStorage.getItem('ucs_token'),
};

// ── HTTP Helper ───────────────────────────────────────────────
async function apiRequest(method, path, body = null) {
  const headers = { 'Content-Type': 'application/json' };
  const token   = Auth.getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const options = { method, headers };
  if (body) options.body = JSON.stringify(body);

  const response = await fetch(`${API_BASE}${path}`, options);
  const data     = await response.json();

  if (!response.ok) {
    throw new Error(data.message || `HTTP Error ${response.status}`);
  }
  return data;
}

// ── Auth API ──────────────────────────────────────────────────
const AuthAPI = {
  register: (name, email, password) =>
    apiRequest('POST', '/auth/register', { name, email, password }),

  login: (email, password) =>
    apiRequest('POST', '/auth/login', { email, password }),

  getMe: () => apiRequest('GET', '/auth/me'),
};

// ── Conversion API ────────────────────────────────────────────
const ConversionAPI = {
  convert: (category, fromUnit, toUnit, value) =>
    apiRequest('POST', '/convert', { category, fromUnit, toUnit, value }),

  getCategories: () => apiRequest('GET', '/convert/categories'),

  getUnits: (category) => apiRequest('GET', `/convert/units/${category}`),
};

// ── History API ───────────────────────────────────────────────
const HistoryAPI = {
  get        : (page = 1, category = '') => apiRequest('GET', `/history?page=${page}&limit=20${category ? `&category=${category}` : ''}`),
  deleteOne  : (id) => apiRequest('DELETE', `/history/${id}`),
  clearAll   : ()   => apiRequest('DELETE', '/history'),
};

// ── Favorites API ─────────────────────────────────────────────
const FavoritesAPI = {
  get   : ()                              => apiRequest('GET',    '/favorites'),
  add   : (category, fromUnit, toUnit, label) => apiRequest('POST', '/favorites', { category, fromUnit, toUnit, label }),
  remove: (id)                            => apiRequest('DELETE', `/favorites/${id}`),
};

// ── User API ──────────────────────────────────────────────────
const UserAPI = {
  getProfile    : ()           => apiRequest('GET',  '/users/profile'),
  updateProfile : (data)       => apiRequest('PUT',  '/users/profile', data),
  changePassword: (cur, next_) => apiRequest('PUT',  '/users/change-password', { currentPassword: cur, newPassword: next_ }),
};

// ── Admin API ─────────────────────────────────────────────────
const AdminAPI = {
  getUsers      : (page = 1) => apiRequest('GET', `/admin/users?page=${page}`),
  getStats      : ()         => apiRequest('GET', '/admin/stats'),
  toggleUser    : (id)       => apiRequest('PUT', `/admin/users/${id}/toggle`),
};
