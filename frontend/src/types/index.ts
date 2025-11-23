/**
 * Centralized type definitions for the frontend application.
 * 
 * This module exports all common types used across the application
 * to ensure consistency and avoid duplication.
 * 
 * Usage:
 * ```typescript
 * import { User, Program, UserRole, ProgramStatus } from '@/types';
 * ```
 */

// User types
export type { User, UserWithProgram, UserRole } from './user.types';

// Program types
export type {
  Program,
  ProgramStatus,
  CreateProgramData,
  UpdateProgramData,
} from './program.types';

// API types
export type {
  PaginationMeta,
  PaginatedResponse,
  ApiErrorResponse,
} from './api.types';

