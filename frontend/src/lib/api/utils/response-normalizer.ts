import { Program } from '@/types';
import { PaginatedResponse } from '@/types';

export function normalizeProgramsResponse(
  response: Program[] | PaginatedResponse<Program> | undefined | null,
): Program[] {
  if (!response) {
    return [];
  }

  if (Array.isArray(response)) {
    return response;
  }

  if ('data' in response && Array.isArray(response.data)) {
    return response.data;
  }

  if ('items' in response && Array.isArray(response.items)) {
    return response.items;
  }

  return [];
}
