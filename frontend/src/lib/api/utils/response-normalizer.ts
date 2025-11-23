import { Program } from '@/types';
import { PaginatedResponse } from '@/types';

/**
 * Response normalization utilities.
 * 
 * Provides helper functions to normalize API responses
 * that may come in different formats (array, paginated, etc.)
 */

/**
 * Normalizes a programs API response to always return an array of programs.
 * 
 * Handles different response formats:
 * - Direct array: Program[]
 * - Paginated response: { data: Program[], meta?: ... }
 * - Paginated response: { items: Program[], meta?: ... }
 * 
 * @param response - API response (can be array or paginated object)
 * @returns Array of programs
 * 
 * @example
 * ```typescript
 * const response = await programsApi.getAll();
 * const programs = normalizeProgramsResponse(response);
 * ```
 */
export function normalizeProgramsResponse(
  response: Program[] | PaginatedResponse<Program> | undefined | null,
): Program[] {
  // Handle null or undefined
  if (!response) {
    return [];
  }

  // If it's already an array, return it
  if (Array.isArray(response)) {
    return response;
  }

  // If it's a paginated response with 'data' property
  if ('data' in response && Array.isArray(response.data)) {
    return response.data;
  }

  // If it's a paginated response with 'items' property
  if ('items' in response && Array.isArray(response.items)) {
    return response.items;
  }

  // Fallback: return empty array
  return [];
}

