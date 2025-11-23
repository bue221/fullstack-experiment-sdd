import axios, { AxiosInstance, AxiosError } from 'axios';

/**
 * API Service Configuration.
 * Centralized axios instance for backend communication.
 * 
 * Handles:
 * - Base URL configuration
 * - Request/Response interceptors for authentication
 * - Error handling
 */

// Get API base URL from environment or default to localhost
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

/**
 * Create axios instance with default configuration.
 */
export const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: false, // CORS credentials not needed for JWT
});

/**
 * Request interceptor: Add JWT token to Authorization header.
 * Reads token from localStorage and attaches it to every request.
 */
api.interceptors.request.use(
  (config) => {
    // Get token from localStorage (only on client side)
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('access_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

/**
 * Response interceptor: Handle authentication errors.
 * Redirects to login if token is invalid or expired.
 */
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: AxiosError) => {
    // Handle 401 Unauthorized errors
    if (error.response?.status === 401) {
      // Clear token and redirect to login (only on client side)
      if (typeof window !== 'undefined') {
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
        // Redirect to login page
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

/**
 * Authentication API endpoints.
 */
export const authApi = {
  /**
   * Login user with email and password.
   * 
   * @param email - User email
   * @param password - User password
   * @returns Access token
   * @throws AxiosError if credentials are invalid
   */
  login: async (email: string, password: string) => {
    const response = await api.post<{ access_token: string }>('/auth/login', {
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
   */
  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

/**
 * Programs API endpoints.
 */
export const programsApi = {
  /**
   * Get all programs.
   * Requires valid JWT token in Authorization header.
   * 
   * @returns Array of programs
   * @throws AxiosError if token is invalid
   */
  getAll: async () => {
    const response = await api.get('/programs');
    return response.data;
  },
};

/**
 * Utility function to handle API errors.
 * Extracts error message from Axios error response.
 * 
 * @param error - AxiosError object
 * @returns Error message string
 */
export const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    if (error.response?.data?.message) {
      return error.response.data.message;
    }
    if (error.response?.data?.error) {
      return error.response.data.error;
    }
    if (error.message) {
      return error.message;
    }
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'An unexpected error occurred';
};

