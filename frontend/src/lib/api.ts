/**
 * API Service - Legacy Entry Point.
 * 
 * This file maintains backward compatibility by re-exporting
 * all API modules from the new modular structure.
 * 
 * @deprecated Consider importing directly from '@/lib/api' instead.
 * The new structure is located in '@/lib/api/index.ts' and provides
 * better organization and scalability.
 * 
 * New structure:
 * - @/lib/api/config/ - Axios configuration and interceptors
 * - @/lib/api/modules/ - API endpoint modules (auth, programs, users)
 * - @/lib/api/utils/ - Utility functions for error handling
 * 
 * Usage (both work the same):
 * ```typescript
 * // Legacy import (still works)
 * import { api, authApi, programsApi } from '@/lib/api';
 * 
 * // New import (recommended)
 * import { api, authApi, programsApi } from '@/lib/api';
 * ```
 */

// Re-export everything from the new modular structure
export {
  api,
  authApi,
  getErrorMessage,
  programsApi,
  usersApi,
  normalizeProgramsResponse,
  type AxiosError,
  type AxiosInstance,
} from './api/index';

