/**
 * User-related type definitions.
 * Centralized types for user entities across the application.
 */

/**
 * User role enumeration.
 * Defines the possible roles a user can have in the system.
 */
export type UserRole = 'ADMIN' | 'STUDENT';

/**
 * Base user interface.
 * Core user properties shared across the application.
 */
export interface User {
  id: number;
  email: string;
  fullName: string;
  role: UserRole;
  programId?: number | null;
}

/**
 * User with program information.
 * Extended user interface that includes associated program details.
 * Used in authentication context and user profile views.
 */
export interface UserWithProgram extends User {
  program?: {
    id: number;
    name: string;
  } | null;
}

