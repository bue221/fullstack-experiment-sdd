import { AxiosInstance } from 'axios';

/**
 * Authentication API Module.
 * 
 * Handles all authentication-related API endpoints:
 * - User login
 * - Current user profile retrieval
 * 
 * All endpoints require proper error handling at the call site.
 */

/**
 * Authentication API endpoints.
 * 
 * @param apiInstance - Configured axios instance
 * @returns Object with authentication API methods
 */
export const createAuthApi = (apiInstance: AxiosInstance) => ({
  /**
   * Login user with email and password.
   * 
   * @param email - User email
   * @param password - User password
   * @returns Access token
   * @throws AxiosError if credentials are invalid
   * 
   * @example
   * ```typescript
   * const { access_token } = await authApi.login('user@example.com', 'password');
   * localStorage.setItem('access_token', access_token);
   * ```
   */
  login: async (email: string, password: string) => {
    const response = await apiInstance.post<{ access_token: string }>('/auth/login', {
      email,
      password,
    });
    return response.data;
  },

  /**
   * Get current user profile.
   * Requires valid JWT token in Authorization header.
   * 
   * @returns User object
   * @throws AxiosError if token is invalid
   * 
   * @example
   * ```typescript
   * const user = await authApi.getCurrentUser();
   * console.log(user.email, user.role);
   * ```
   */
  getCurrentUser: async () => {
    const response = await apiInstance.get('/auth/me');
    return response.data;
  },
});

