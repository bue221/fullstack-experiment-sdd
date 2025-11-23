/**
 * API Module - Main Entry Point.
 * 
 * This module provides a centralized API client for the application.
 * It exports the configured axios instance and all API modules.
 * 
 * Structure:
 * - config/ - Axios configuration and interceptors
 * - modules/ - API endpoint modules (auth, programs, users)
 * - utils/ - Utility functions for error handling
 * 
 * Usage:
 * ```typescript
 * import { api, authApi, programsApi, usersApi, getErrorMessage } from '@/lib/api';
 * ```
 */

import { api } from './config/axios';
import { setupInterceptors } from './config/interceptors';
import { createAuthApi } from './modules/auth.api';
import { createProgramsApi } from './modules/programs.api';
import { createUsersApi } from './modules/users.api';
import { getErrorMessage } from './utils/error-handler';

// Initialize interceptors for the axios instance
setupInterceptors(api);

// Create API modules with the configured axios instance
export const authApi = createAuthApi(api);
export const programsApi = createProgramsApi(api);
export const usersApi = createUsersApi(api);

// Export axios instance for direct use if needed
export { api };

// Export utility functions
export { getErrorMessage };
export { normalizeProgramsResponse } from './utils/response-normalizer';

// Re-export types for convenience
export type { AxiosError, AxiosInstance } from 'axios';

