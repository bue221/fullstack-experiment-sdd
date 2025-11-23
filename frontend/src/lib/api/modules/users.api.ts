import { AxiosInstance } from 'axios';

/**
 * Users API Module.
 * 
 * Handles all user-related API endpoints:
 * - List users with pagination and filtering (ADMIN only)
 * - Get user by ID
 * - Search users by email (ADMIN only)
 * 
 * Most endpoints require ADMIN role.
 * All endpoints require valid JWT token in Authorization header.
 */

/**
 * Users API endpoints.
 * 
 * @param apiInstance - Configured axios instance
 * @returns Object with users API methods
 */
export const createUsersApi = (apiInstance: AxiosInstance) => ({
  /**
   * Get all users with optional pagination and filtering.
   * Requires valid JWT token and ADMIN role.
   * 
   * @param params - Optional query parameters
   * @param params.page - Page number (default: 1)
   * @param params.limit - Items per page (default: 10)
   * @param params.role - Filter by user role
   * @param params.search - Search term (searches in name and email)
   * @param params.programId - Filter users by program ID
   * @returns Paginated users response with items and meta
   * @throws AxiosError if token is invalid or user is not ADMIN
   * 
   * @example
   * ```typescript
   * const users = await usersApi.getAll({ page: 1, limit: 10, role: 'STUDENT' });
   * ```
   */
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

  /**
   * Create a new user.
   * Requires valid JWT token and ADMIN role.
   * 
   * @param data - User data (email, fullName, password, role, programId?)
   * @returns Created user object without password
   * @throws AxiosError if token is invalid, user is not ADMIN, or validation fails
   * 
   * @example
   * ```typescript
   * const user = await usersApi.create({
   *   email: 'student@example.com',
   *   fullName: 'John Student',
   *   password: 'password123',
   *   role: 'STUDENT'
   * });
   * ```
   */
  create: async (data: {
    email: string;
    fullName: string;
    password: string;
    role: 'ADMIN' | 'STUDENT';
    programId?: number | null;
  }) => {
    const response = await apiInstance.post('/users', data);
    return response.data;
  },

  /**
   * Get user by ID.
   * Requires valid JWT token. Users can only access their own profile unless ADMIN.
   * 
   * @param id - User ID
   * @returns User object
   * @throws AxiosError if token is invalid or user not found
   * 
   * @example
   * ```typescript
   * const user = await usersApi.getById(1);
   * ```
   */
  getById: async (id: number) => {
    const response = await apiInstance.get(`/users/${id}`);
    return response.data;
  },

  /**
   * Search users by email.
   * Requires valid JWT token and ADMIN role.
   * Useful for finding users to assign to programs.
   * 
   * @param email - Email to search for (partial match)
   * @param limit - Maximum number of results (default: 10)
   * @returns Array of user objects
   * @throws AxiosError if token is invalid or user is not ADMIN
   * 
   * @example
   * ```typescript
   * const users = await usersApi.searchByEmail('john@example.com', 5);
   * ```
   */
  searchByEmail: async (email: string, limit?: number) => {
    const response = await apiInstance.get('/users/search/email', {
      params: { email, limit },
    });
    return response.data;
  },

  /**
   * Search users by name or email using the search parameter.
   * Requires valid JWT token and ADMIN role.
   * Searches in both fullName and email fields.
   * 
   * @param query - Search query (searches in name and email)
   * @param limit - Maximum number of results (default: 10)
   * @returns Array of user objects from the items array of paginated response
   * @throws AxiosError if token is invalid or user is not ADMIN
   * 
   * @example
   * ```typescript
   * const users = await usersApi.searchUsers('john', 10);
   * ```
   */
  searchUsers: async (query: string, limit: number = 10) => {
    const response = await apiInstance.get('/users', {
      params: { search: query, limit },
    });
    // Extract items from paginated response if it exists, otherwise return array directly
    const data = response.data;
    return Array.isArray(data) ? data : (data.items || []);
  },
});

