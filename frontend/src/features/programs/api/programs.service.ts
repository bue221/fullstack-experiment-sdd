/**
 * Programs API Service.
 * 
 * Handles all program-related API calls.
 * This service wraps the global programsApi for feature-specific usage.
 */

import { programsApi, normalizeProgramsResponse } from '@/lib/api';
import type { Program, CreateProgramData, UpdateProgramData, ProgramStatus } from '../types';
import type { PaginatedResponse } from '@/types';

/**
 * Get all programs with optional pagination and filtering.
 * 
 * @param params - Optional query parameters
 * @returns Programs array (normalized)
 */
export async function getAllPrograms(params?: {
  page?: number;
  limit?: number;
  status?: ProgramStatus | string;
  name?: string;
}): Promise<Program[]> {
  const response = await programsApi.getAll(params);
  return normalizeProgramsResponse(response);
}

/**
 * Get program by ID.
 * 
 * @param id - Program ID
 * @returns Program object
 */
export async function getProgramById(id: number): Promise<Program> {
  return await programsApi.getById(id);
}

/**
 * Create a new program.
 * 
 * @param data - Program data
 * @returns Created program object
 */
export async function createProgram(data: CreateProgramData): Promise<Program> {
  return await programsApi.create(data);
}

/**
 * Update a program by ID.
 * 
 * @param id - Program ID
 * @param data - Program data to update
 * @returns Updated program object
 */
export async function updateProgram(id: number, data: UpdateProgramData): Promise<Program> {
  return await programsApi.update(id, data);
}

/**
 * Delete a program by ID.
 * 
 * @param id - Program ID
 */
export async function deleteProgram(id: number): Promise<void> {
  await programsApi.delete(id);
}

/**
 * Enroll a user to a program.
 * 
 * @param programId - Program ID
 * @param userId - User ID to enroll
 */
export async function enrollUser(programId: number, userId: number): Promise<void> {
  await programsApi.enrollUser(programId, userId);
}

/**
 * Unenroll a user from a program.
 * 
 * @param programId - Program ID
 * @param userId - User ID to unenroll
 */
export async function unenrollUser(programId: number, userId: number): Promise<void> {
  await programsApi.unenrollUser(programId, userId);
}

/**
 * Get all users enrolled in a program.
 * 
 * @param programId - Program ID
 * @returns Array of user objects
 */
export async function getUsersByProgram(programId: number) {
  return await programsApi.getUsersByProgram(programId);
}

