import { AxiosInstance } from 'axios';
import { Program, ProgramStatus, CreateProgramData, UpdateProgramData, PaginatedResponse } from '@/types';

export const createProgramsApi = (apiInstance: AxiosInstance) => ({
  getAll: async (params?: {
    page?: number;
    limit?: number;
    status?: ProgramStatus | string;
    name?: string;
  }): Promise<Program[] | PaginatedResponse<Program>> => {
    const response = await apiInstance.get<Program[] | PaginatedResponse<Program>>(
      '/programs',
      { params },
    );
    return response.data;
  },

  getById: async (id: number) => {
    const response = await apiInstance.get<Program>(`/programs/${id}`);
    return response.data;
  },

  enrollUser: async (programId: number, userId: number) => {
    const response = await apiInstance.post(`/programs/${programId}/enroll`, { userId });
    return response.data;
  },

  getUsersByProgram: async (programId: number) => {
    const response = await apiInstance.get(`/programs/${programId}/users`);
    return response.data;
  },

  unenrollUser: async (programId: number, userId: number) => {
    const response = await apiInstance.delete(`/programs/${programId}/enroll/${userId}`);
    return response.data;
  },

  create: async (data: CreateProgramData) => {
    const response = await apiInstance.post<Program>('/programs', data);
    return response.data;
  },

  update: async (id: number, data: UpdateProgramData) => {
    const response = await apiInstance.patch<Program>(`/programs/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await apiInstance.delete(`/programs/${id}`);
    return response.data;
  },
});
