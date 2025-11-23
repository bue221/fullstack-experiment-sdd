import { AxiosInstance } from 'axios';

export const createUsersApi = (apiInstance: AxiosInstance) => ({
  getAll: async (params?: {
    page?: number;
    limit?: number;
    role?: string;
    search?: string;
    programId?: number;
  }) => {
    const response = await apiInstance.get('/users', { params });
    return response.data;
  },

  create: async (data: {
    email: string;
    fullName: string;
    password: string;
    role: 'ADMIN' | 'STUDENT';
  }) => {
    const response = await apiInstance.post('/users', data);
    return response.data;
  },

  getById: async (id: number) => {
    const response = await apiInstance.get(`/users/${id}`);
    return response.data;
  },

  searchByEmail: async (email: string, limit?: number) => {
    const response = await apiInstance.get('/users/search/email', {
      params: { email, limit },
    });
    return response.data;
  },

  searchUsers: async (query: string, limit: number = 10) => {
    const response = await apiInstance.get('/users', {
      params: { search: query, limit },
    });
    const data = response.data;
    return Array.isArray(data) ? data : (data.items || []);
  },

  update: async (id: number, data: {
    email?: string;
    fullName?: string;
    password?: string;
    role?: 'ADMIN' | 'STUDENT';
  }) => {
    const response = await apiInstance.patch(`/users/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await apiInstance.delete(`/users/${id}`);
    return response.data;
  },
});
