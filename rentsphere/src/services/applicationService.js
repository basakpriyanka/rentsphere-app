import { api } from '../lib/api.js';

export const submitApplication = (row) => api.insert('rental_applications', row);
export const setApplicationStatus = (id, status) => api.update('rental_applications', id, { status });
export const withdrawApplication = (id) => api.remove('rental_applications', id);
