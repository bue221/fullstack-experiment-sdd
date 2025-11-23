import { programsApi, normalizeProgramsResponse } from '@/lib/api/index';
import type { Program, CreateProgramData, UpdateProgramData, ProgramStatus } from '../types';
import type { PaginatedResponse } from '@/types';

export async function getAllPrograms(params?: {
  page?: number;
  limit?: number;
  status?: ProgramStatus | string;
  name?: string;
}): Promise<Program[]> {
  const response = await programsApi.getAll(params);
  return normalizeProgramsResponse(response);
}

export async function getProgramById(id: number): Promise<Program> {
  return await programsApi.getById(id);
}

export async function createProgram(data: CreateProgramData): Promise<Program> {
  return await programsApi.create(data);
}

export async function updateProgram(id: number, data: UpdateProgramData): Promise<Program> {
  return await programsApi.update(id, data);
}

export async function deleteProgram(id: number): Promise<void> {
  await programsApi.delete(id);
}

export async function enrollUser(programId: number, userId: number): Promise<void> {
  await programsApi.enrollUser(programId, userId);
}

export async function unenrollUser(programId: number, userId: number): Promise<void> {
  await programsApi.unenrollUser(programId, userId);
}

export async function getUsersByProgram(programId: number) {
  return await programsApi.getUsersByProgram(programId);
}
