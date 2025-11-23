/**
 * Auth feature type definitions.
 * Centralized types for authentication entities.
 */

export type { User, UserRole, UserWithProgram } from '@/types';

/**
 * Login form data.
 */
export interface LoginFormData {
  email: string;
  password: string;
}

/**
 * Authentication response.
 */
export interface AuthResponse {
  access_token: string;
}

