import { api } from '../lib/api.js';

export const fetchNotifications = () => api.list('notifications', { order: ['created_at', false] });
export const markRead = (list) => Promise.all(list.filter((n) => !n.is_read).map((n) => api.update('notifications', n.id, { is_read: true })));
