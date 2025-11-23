/**
 * Program-related type definitions.
 * Centralized types for program entities across the application.
 */

/**
 * Program status enumeration.
 * Defines the possible states a program can have.
 */
export type ProgramStatus = 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';

/**
 * Program interface.
 * Represents a course/program in the system.
 */
export interface Program {
  id: number;
  name: string;
  description?: string;
  startDate: string;
  status: ProgramStatus;
  ownerId?: number;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Program creation data.
 * Data structure for creating a new program.
 */
export interface CreateProgramData {
  name: string;
  description?: string;
  startDate: string;
  status?: ProgramStatus;
}

/**
 * Program update data.
 * Partial data structure for updating an existing program.
 */
export interface UpdateProgramData {
  name?: string;
  description?: string;
  startDate?: string;
  status?: ProgramStatus;
}

