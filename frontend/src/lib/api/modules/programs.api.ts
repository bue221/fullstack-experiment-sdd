import { AxiosInstance } from 'axios';
import { Program, ProgramStatus, CreateProgramData, UpdateProgramData, PaginatedResponse } from '@/types';

/**
 * Programs API Module.
 * 
 * Handles all program-related API endpoints:
 * - List programs with pagination and filtering
 * - Get program by ID
 * - Create, update, and delete programs
 * - User enrollment management
 * 
 * All endpoints require valid JWT token in Authorization header.
 */

/**
 * Programs API endpoints.
 * 
 * @param apiInstance - Configured axios instance
 * @returns Object with programs API methods
 */
export const createProgramsApi = (apiInstance: AxiosInstance) => ({
  /**
   * Get all programs with optional pagination and filtering.
   * Requires valid JWT token in Authorization header.
   * 
   * @param params - Optional query parameters
   * @param params.page - Page number (default: 1)
   * @param params.limit - Items per page (default: 10)
   * @param params.status - Filter by program status
   * @param params.name - Filter by program name (partial match)
   * @returns Programs array or paginated response (normalized to array)
   * @throws AxiosError if token is invalid
   * 
   * @example
   * ```typescript
   * const programs = await programsApi.getAll({ page: 1, limit: 10, status: 'active' });
   * ```
   */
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

  /**
   * Get program by ID.
   * Requires valid JWT token in Authorization header.
   * 
   * @param id - Program ID
   * @returns Program object
   * @throws AxiosError if token is invalid or program not found
   * 
   * @example
   * ```typescript
   * const program = await programsApi.getById(1);
   * ```
   */
  getById: async (id: number) => {
    const response = await apiInstance.get<Program>(`/programs/${id}`);
    return response.data;
  },

  /**
   * Enroll a user to a program.
   * Requires valid JWT token in Authorization header.
   * 
   * @param programId - Program ID
   * @param userId - User ID to enroll
   * @returns Updated user object with program assignment
   * @throws AxiosError if token is invalid, program/user not found, or user already enrolled
   * 
   * @example
   * ```typescript
   * await programsApi.enrollUser(1, 5);
   * ```
   */
  enrollUser: async (programId: number, userId: number) => {
    const response = await apiInstance.post(`/programs/${programId}/enroll`, { userId });
    return response.data;
  },

  /**
   * Get all users enrolled in a program.
   * Requires valid JWT token in Authorization header.
   * 
   * @param programId - Program ID
   * @returns Array of user objects
   * @throws AxiosError if token is invalid or program not found
   * 
   * @example
   * ```typescript
   * const users = await programsApi.getUsersByProgram(1);
   * ```
   */
  getUsersByProgram: async (programId: number) => {
    const response = await apiInstance.get(`/programs/${programId}/users`);
    return response.data;
  },

  /**
   * Unenroll a user from a program.
   * Requires valid JWT token in Authorization header.
   * 
   * @param programId - Program ID
   * @param userId - User ID to unenroll
   * @returns Success message
   * @throws AxiosError if token is invalid, program/user not found, or user is not enrolled
   * 
   * @example
   * ```typescript
   * await programsApi.unenrollUser(1, 5);
   * ```
   */
  unenrollUser: async (programId: number, userId: number) => {
    const response = await apiInstance.delete(`/programs/${programId}/enroll/${userId}`);
    return response.data;
  },

  /**
   * Create a new program.
   * Requires valid JWT token in Authorization header.
   * 
   * @param data - Program data (name, description, startDate, status)
   * @returns Created program object
   * @throws AxiosError if token is invalid or validation fails
   * 
   * @example
   * ```typescript
   * const program = await programsApi.create({
   *   name: 'New Program',
   *   description: 'Program description',
   *   startDate: '2024-01-01',
   *   status: 'active'
   * });
   * ```
   */
  create: async (data: CreateProgramData) => {
    const response = await apiInstance.post<Program>('/programs', data);
    return response.data;
  },

  /**
   * Update a program by ID.
   * Requires valid JWT token in Authorization header.
   * 
   * @param id - Program ID
   * @param data - Program data to update (partial)
   * @returns Updated program object
   * @throws AxiosError if token is invalid, program not found, or validation fails
   * 
   * @example
   * ```typescript
   * const updated = await programsApi.update(1, { name: 'Updated Name' });
   * ```
   */
  update: async (id: number, data: UpdateProgramData) => {
    const response = await apiInstance.patch<Program>(`/programs/${id}`, data);
    return response.data;
  },

  /**
   * Delete a program by ID.
   * Requires valid JWT token in Authorization header.
   * 
   * @param id - Program ID
   * @returns Success message
   * @throws AxiosError if token is invalid or program not found
   * 
   * @example
   * ```typescript
   * await programsApi.delete(1);
   * ```
   */
  delete: async (id: number) => {
    const response = await apiInstance.delete(`/programs/${id}`);
    return response.data;
  },
});

