/**
 * Users feature type definitions.
 * Centralized types for user entities.
 */

export type { User, UserRole, UserWithProgram } from '@/types';

/**
 * Create user data.
 */
export interface CreateUserData {
  email: string;
  fullName: string;
  password: string;
  role: 'ADMIN' | 'STUDENT';
  programId?: number | null;
}

