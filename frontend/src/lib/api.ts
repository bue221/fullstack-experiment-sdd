import axios, { AxiosError, AxiosInstance } from 'axios';

/**
 * API Service Configuration.
 * Centralized axios instance for backend communication.
 * 
 * Handles:
 * - Base URL configuration
 * - Request/Response interceptors for authentication
 * - Automatic error handling with Toast notifications
 * 
 * Toast notifications are shown for 4xx and 5xx errors via the ToastContext.
 * The context must be available in the component tree to display notifications.
 */

// Get API base URL from environment or default to localhost
const API_BASE_URL = 'http://localhost:4001';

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
 * Response interceptor: Handle authentication errors and show Toast notifications.
 * - Redirects to login if token is invalid or expired (401)
 * - Shows Toast notifications for 4xx and 5xx errors
 * 
 * Toast notifications are shown via the window object to avoid circular dependencies.
 * The ToastContext must be available in the component tree.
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
      return Promise.reject(error);
    }

    // Handle 403 Forbidden errors (ownership validation)
    if (error.response?.status === 403) {
      // For 403 errors, we'll let the component handle the redirect
      // This allows for custom 403 pages
      return Promise.reject(error);
    }

    // Handle 4xx and 5xx errors with Toast notifications
    if (error.response && (error.response.status >= 400)) {
      // Show Toast notification via window event (to avoid circular dependencies)
      if (typeof window !== 'undefined') {
        const errorMessage = getErrorMessage(error);
        // Dispatch custom event for Toast context to handle
        window.dispatchEvent(new CustomEvent('api-error', {
          detail: { message: errorMessage, status: error.response.status }
        }));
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
   * Get all programs with optional pagination and filtering.
   * Requires valid JWT token in Authorization header.
   * 
   * @param params - Optional query parameters (page, limit, status, name)
   * @returns Paginated programs response with data and meta
   * @throws AxiosError if token is invalid
   */
  getAll: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
    name?: string;
  }) => {
    const response = await api.get('/programs', { params });
    return response.data;
  },

  /**
   * Get program by ID.
   * Requires valid JWT token in Authorization header.
   * 
   * @param id - Program ID
   * @returns Program object
   * @throws AxiosError if token is invalid or program not found
   */
  getById: async (id: number) => {
    const response = await api.get(`/programs/${id}`);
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
   */
  enrollUser: async (programId: number, userId: number) => {
    const response = await api.post(`/programs/${programId}/enroll`, { userId });
    return response.data;
  },

  /**
   * Get all users enrolled in a program.
   * Requires valid JWT token in Authorization header.
   * 
   * @param programId - Program ID
   * @returns Array of user objects
   * @throws AxiosError if token is invalid or program not found
   */
  getUsersByProgram: async (programId: number) => {
    const response = await api.get(`/programs/${programId}/users`);
    return response.data;
  },

  /**
   * Create a new program.
   * Requires valid JWT token in Authorization header.
   * 
   * @param data - Program data (name, description, startDate, status)
   * @returns Created program object
   * @throws AxiosError if token is invalid or validation fails
   */
  create: async (data: {
    name: string;
    description?: string;
    startDate: string;
    status?: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
  }) => {
    const response = await api.post('/programs', data);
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
   */
  update: async (
    id: number,
    data: {
      name?: string;
      description?: string;
      startDate?: string;
      status?: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
    },
  ) => {
    const response = await api.patch(`/programs/${id}`, data);
    return response.data;
  },

  /**
   * Delete a program by ID.
   * Requires valid JWT token in Authorization header.
   * 
   * @param id - Program ID
   * @returns Success message
   * @throws AxiosError if token is invalid or program not found
   */
  delete: async (id: number) => {
    const response = await api.delete(`/programs/${id}`);
    return response.data;
  },
};

/**
 * Users API endpoints.
 */
export const usersApi = {
  /**
   * Get all users with optional pagination and filtering.
   * Requires valid JWT token and ADMIN role.
   * 
   * @param params - Optional query parameters (page, limit, role, search, programId)
   * @returns Paginated users response with items and meta
   * @throws AxiosError if token is invalid or user is not ADMIN
   */
  getAll: async (params?: {
    page?: number;
    limit?: number;
    role?: string;
    search?: string;
    programId?: number;
  }) => {
    const response = await api.get('/users', { params });
    return response.data;
  },

  /**
   * Get user by ID.
   * Requires valid JWT token. Users can only access their own profile unless ADMIN.
   * 
   * @param id - User ID
   * @returns User object
   * @throws AxiosError if token is invalid or user not found
   */
  getById: async (id: number) => {
    const response = await api.get(`/users/${id}`);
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
   */
  searchByEmail: async (email: string, limit?: number) => {
    const response = await api.get('/users/search/email', {
      params: { email, limit },
    });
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

