/**
 * API Service - Handles all HTTP requests to the Laravel backend
 */

// Dynamically determine API URL based on window location
// This allows the app to work both locally and over network
const getApiBaseUrl = () => {
  // If REACT_APP_API_URL is set, use it
  if (process.env.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL;
  }

  // Otherwise, use the current hostname with port 8000
  const protocol = window.location.protocol; // http: or https:
  const hostname = window.location.hostname; // localhost or 192.168.x.x
  return `${protocol}//${hostname}:8000/api`;
};

const API_BASE_URL = getApiBaseUrl();

// Get JWT token from localStorage
const getToken = () => localStorage.getItem('jwt_token');

// Set JWT token in localStorage
const setToken = (token) => localStorage.setItem('jwt_token', token);

// Remove JWT token from localStorage
const removeToken = () => localStorage.removeItem('jwt_token');

// Create headers with authorization
const getHeaders = () => {
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };

  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
};

// Handle API response
const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'An error occurred' }));
    throw new Error(error.message || error.error || `HTTP ${response.status}`);
  }

  return response.json();
};

// Generic API request
const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    ...options,
    headers: getHeaders(),
  };

  try {
    const response = await fetch(url, config);
    return await handleResponse(response);
  } catch (error) {
    console.error(`API Error [${endpoint}]:`, error);
    throw error;
  }
};

// API methods
export const api = {
  // Authentication
  auth: {
    login: async (username, password) => {
      const response = await apiRequest('/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });

      if (response.token) {
        setToken(response.token);
      }

      return response;
    },

    register: async (userData) => {
      const response = await apiRequest('/register', {
        method: 'POST',
        body: JSON.stringify(userData),
      });

      if (response.token) {
        setToken(response.token);
      }

      return response;
    },

    logout: async () => {
      try {
        await apiRequest('/logout', { method: 'POST' });
      } finally {
        removeToken();
      }
    },

    getCurrentUser: () => apiRequest('/user'),

    refreshToken: async () => {
      const response = await apiRequest('/refresh', { method: 'POST' });
      if (response.token) {
        setToken(response.token);
      }
      return response;
    },
  },

  // Users
  users: {
    getAll: () => apiRequest('/users'),

    getById: (id) => apiRequest(`/users/${id}`),

    create: (userData) => apiRequest('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),

    update: (id, userData) => apiRequest(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    }),

    delete: (id) => apiRequest(`/users/${id}`, { method: 'DELETE' }),
  },

  // Items (Machines, Employees, Tools, Tippers)
  items: {
    getAll: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return apiRequest(`/items${query ? `?${query}` : ''}`);
    },

    getById: (id) => apiRequest(`/items/${id}`),

    getByNumber: (number) => apiRequest(`/items/number/${number}`),

    getByType: (type) => apiRequest(`/items/type/${type}`),

    create: (itemData) => apiRequest('/items', {
      method: 'POST',
      body: JSON.stringify(itemData),
    }),

    update: (id, itemData) => apiRequest(`/items/${id}`, {
      method: 'PUT',
      body: JSON.stringify(itemData),
    }),

    delete: (id) => apiRequest(`/items/${id}`, { method: 'DELETE' }),

    getStatistics: () => apiRequest('/items/statistics'),
  },

  // Scans
  scans: {
    getAll: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return apiRequest(`/scans${query ? `?${query}` : ''}`);
    },

    create: (scanData) => apiRequest('/scans', {
      method: 'POST',
      body: JSON.stringify(scanData),
    }),

    getToday: () => apiRequest('/scans/today'),

    getByItemNumber: (number) => apiRequest(`/scans/item/${number}`),

    delete: (id) => apiRequest(`/scans/${id}`, { method: 'DELETE' }),
  },

  // Work Hours
  workHours: {
    getAll: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return apiRequest(`/work-hours${query ? `?${query}` : ''}`);
    },

    create: (workHourData) => apiRequest('/work-hours', {
      method: 'POST',
      body: JSON.stringify(workHourData),
    }),

    update: (id, workHourData) => apiRequest(`/work-hours/${id}`, {
      method: 'PUT',
      body: JSON.stringify(workHourData),
    }),

    getToday: () => apiRequest('/work-hours/today'),

    getByItemNumber: (number) => apiRequest(`/work-hours/item/${number}`),

    getStatistics: () => apiRequest('/work-hours/statistics'),

    delete: (id) => apiRequest(`/work-hours/${id}`, { method: 'DELETE' }),
  },

  // Tipper Loads
  tipperLoads: {
    getAll: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return apiRequest(`/tipper-loads${query ? `?${query}` : ''}`);
    },

    create: (loadData) => apiRequest('/tipper-loads', {
      method: 'POST',
      body: JSON.stringify(loadData),
    }),

    update: (id, loadData) => apiRequest(`/tipper-loads/${id}`, {
      method: 'PUT',
      body: JSON.stringify(loadData),
    }),

    getToday: () => apiRequest('/tipper-loads/today'),

    getByTipperNumber: (number) => apiRequest(`/tipper-loads/tipper/${number}`),

    getSummary: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return apiRequest(`/tipper-loads/summary${query ? `?${query}` : ''}`);
    },

    getStatistics: () => apiRequest('/tipper-loads/statistics'),

    delete: (id) => apiRequest(`/tipper-loads/${id}`, { method: 'DELETE' }),
  },
};

export { getToken, setToken, removeToken };
export default api;
