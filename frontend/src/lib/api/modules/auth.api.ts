import { AxiosInstance } from 'axios';

export const createAuthApi = (apiInstance: AxiosInstance) => ({
  login: async (email: string, password: string) => {
    const response = await apiInstance.post<{ access_token: string }>('/auth/login', {
      email,
      password,
    });
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await apiInstance.get('/auth/me');
    return response.data;
  },
});
