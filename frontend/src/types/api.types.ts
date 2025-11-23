/**
 * API-related type definitions.
 * Types for API requests, responses, and pagination.
 */

/**
 * Paginated response metadata.
 * Contains pagination information for list endpoints.
 */
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/**
 * Paginated response wrapper.
 * Generic type for paginated API responses.
 */
export interface PaginatedResponse<T> {
  data?: T[];
  items?: T[];
  meta?: PaginationMeta;
}

/**
 * API error response.
 * Standard error response structure from the backend.
 */
export interface ApiErrorResponse {
  message?: string;
  error?: string;
  statusCode?: number;
}

