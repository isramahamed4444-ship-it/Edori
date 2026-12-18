import axios from 'axios';
import { DashboardStats, Transaction, User, ExchangeRate, AuditEvent, SupportCase } from '../types';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('edori_admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('edori_admin_token');
      localStorage.removeItem('edori_admin_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const adminApi = {
  // Auth
  login: async (credentials: { email?: string; phone?: string; password?: string }) => {
    const res = await api.post('/auth/admin-login', credentials);
    return res.data;
  },

  // Dashboard
  getDashboardStats: async (): Promise<DashboardStats> => {
    const res = await api.get('/admin/dashboard');
    return res.data;
  },

  // Transactions
  getTransactions: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
    corridor?: string;
    search?: string;
  }) => {
    const res = await api.get('/admin/transactions', { params });
    return res.data;
  },

  getTransaction: async (id: string): Promise<Transaction> => {
    const res = await api.get(`/admin/transactions/${id}`);
    return res.data;
  },

  updateTransactionStatus: async (
    id: string,
    data: { status: string; notes?: string; resolutionAction?: string }
  ) => {
    const res = await api.patch(`/admin/transactions/${id}`, data);
    return res.data;
  },

  // Users
  getUsers: async (params?: { page?: number; limit?: number; role?: string; search?: string }) => {
    const res = await api.get('/admin/users', { params });
    return res.data;
  },

  updateUserStatus: async (id: string, data: { status: string; notes?: string }) => {
    const res = await api.patch(`/admin/users/${id}`, data);
    return res.data;
  },

  // Exchange Rates
  getRates: async (): Promise<ExchangeRate[]> => {
    const res = await api.get('/admin/rates');
    return res.data;
  },

  updateRate: async (id: string, data: Partial<ExchangeRate>) => {
    const res = await api.put(`/admin/rates/${id}`, data);
    return res.data;
  },

  // Audit Logs
  getAuditLogs: async (params?: { page?: number; limit?: number; action?: string; entityType?: string }) => {
    const res = await api.get('/admin/audit', { params });
    return res.data;
  },

  // Support
  getSupportCases: async (params?: { page?: number; limit?: number; status?: string }) => {
    const res = await api.get('/admin/support', { params });
    return res.data;
  },

  updateSupportCase: async (id: string, data: { status: string; adminNotes?: string }) => {
    const res = await api.patch(`/admin/support/${id}`, data);
    return res.data;
  },

  // Configuration
  getConfig: async () => {
    const res = await api.get('/admin/config');
    return res.data;
  },

  updateConfig: async (key: string, value: any) => {
    const res = await api.put(`/admin/config/${key}`, { value });
    return res.data;
  },
};

export default api;
