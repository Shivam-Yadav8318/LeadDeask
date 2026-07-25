import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

export const submitLead = (payload) => api.post('/leads', payload);

export const fetchLeads = (params = {}) => api.get('/leads', { params });

export const updateLeadStatus = (id, status) => api.patch(`/leads/${id}/status`, { status });

export const deleteLead = (id) => api.delete(`/leads/${id}`);

export default api;
