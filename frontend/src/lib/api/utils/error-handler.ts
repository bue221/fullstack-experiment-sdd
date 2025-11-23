import axios from 'axios';

/**
 * Error handling utilities for API requests.
 * 
 * Provides functions to extract and format error messages
 * from various error types (Axios errors, standard errors, etc.)
 */

/**
 * Extracts a user-friendly error message from an error object.
 * 
 * Handles different error formats:
 * - Axios errors with response data
 * - Standard Error objects
 * - Unknown error types
 * 
 * @param error - Error object of any type
 * @returns User-friendly error message string
 * 
 * @example
 * ```typescript
 * try {
 *   await api.get('/endpoint');
 * } catch (error) {
 *   const message = getErrorMessage(error);
 *   console.error(message);
 * }
 * ```
 */
export const getErrorMessage = (error: unknown): string => {
  // Handle Axios errors (most common in API calls)
  if (axios.isAxiosError(error)) {
    // Try to extract message from response data
    if (error.response?.data?.message) {
      return error.response.data.message;
    }
    // Fallback to error field in response data
    if (error.response?.data?.error) {
      return error.response.data.error;
    }
    // Use Axios error message if available
    if (error.message) {
      return error.message;
    }
  }
  
  // Handle standard Error objects
  if (error instanceof Error) {
    return error.message;
  }
  
  // Fallback for unknown error types
  return 'An unexpected error occurred';
};

