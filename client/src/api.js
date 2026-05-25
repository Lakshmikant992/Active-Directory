import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api'
});

// Add token to requests
API.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle response errors
API.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (username, password) => API.post('/auth/login', { username, password }),
  logout: () => API.post('/auth/logout'),
  verify: () => API.post('/auth/verify')
};

export const usersAPI = {
  getAll: () => API.get('/users'),
  getById: (userId) => API.get(`/users/${userId}`),
  search: (query) => API.get('/users/search', { params: { query } }),
  create: (data) => API.post('/users', data),
  update: (userId, data) => API.put(`/users/${userId}`, data),
  delete: (userId) => API.delete(`/users/${userId}`),
  resetPassword: (userId) => API.post(`/users/${userId}/reset-password`)
};

export const groupsAPI = {
  getAll: () => API.get('/groups'),
  getById: (groupName) => API.get(`/groups/${groupName}`),
  create: (data) => API.post('/groups', data),
  addMember: (groupName, userId) => API.post(`/groups/${groupName}/members`, { userId }),
  removeMember: (groupName, userId) => API.delete(`/groups/${groupName}/members/${userId}`)
};

export const ousAPI = {
  getAll: () => API.get('/ous'),
  getUsersInOU: (ouName) => API.get(`/ous/${ouName}/users`)
};

export const auditAPI = {
  getLogs: (page = 1, limit = 50, filters = {}) => 
    API.get('/audit', { params: { page, limit, ...filters } }),
  getById: (logId) => API.get(`/audit/${logId}`),
  exportCSV: () => API.get('/audit/export/csv', { responseType: 'blob' })
};

export default API;
