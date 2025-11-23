import { AxiosError, AxiosInstance } from 'axios';
import { getErrorMessage } from '../utils/error-handler';

/**
 * Request and Response Interceptors Configuration.
 * 
 * This module configures interceptors for the axios instance:
 * - Request interceptor: Adds JWT token to Authorization header
 * - Response interceptor: Handles authentication errors and shows notifications
 * 
 * Toast notifications are shown via custom events to avoid circular dependencies.
 * The ToastContext must be available in the component tree to display notifications.
 */

/**
 * Configure request interceptor to add JWT token to Authorization header.
 * 
 * Reads token from localStorage and attaches it to every request.
 * Only works on client side (browser environment).
 * 
 * @param apiInstance - Axios instance to configure
 */
export const setupRequestInterceptor = (apiInstance: AxiosInstance): void => {
  apiInstance.interceptors.request.use(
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
};

/**
 * Configure response interceptor to handle errors and authentication.
 * 
 * Handles:
 * - 401 Unauthorized: Clears token and redirects to login
 * - 403 Forbidden: Allows component-level handling
 * - 4xx/5xx errors: Shows Toast notifications via custom events
 * 
 * @param apiInstance - Axios instance to configure
 */
export const setupResponseInterceptor = (apiInstance: AxiosInstance): void => {
  apiInstance.interceptors.response.use(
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
      if (error.response && error.response.status >= 400) {
        // Show Toast notification via window event (to avoid circular dependencies)
        if (typeof window !== 'undefined') {
          const errorMessage = getErrorMessage(error);
          // Dispatch custom event for Toast context to handle
          window.dispatchEvent(
            new CustomEvent('api-error', {
              detail: {
                message: errorMessage,
                status: error.response.status,
              },
            }),
          );
        }
      }

      return Promise.reject(error);
    },
  );
};

/**
 * Initialize all interceptors for the axios instance.
 * 
 * This is a convenience function that sets up both request
 * and response interceptors in one call.
 * 
 * @param apiInstance - Axios instance to configure
 */
export const setupInterceptors = (apiInstance: AxiosInstance): void => {
  setupRequestInterceptor(apiInstance);
  setupResponseInterceptor(apiInstance);
};

