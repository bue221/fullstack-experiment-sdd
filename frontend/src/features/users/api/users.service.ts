import { usersApi } from '@/lib/api/index';
import type { User, CreateUserData } from '../types';

export async function getAllUsers(params?: {
  page?: number;
  limit?: number;
  role?: string;
  search?: string;
  programId?: number;
}) {
  return await usersApi.getAll(params);
}

export async function getUserById(id: number): Promise<User> {
  return await usersApi.getById(id);
}

export async function createUser(data: CreateUserData): Promise<User> {
  return await usersApi.create(data);
}

export async function searchUsers(query: string, limit: number = 10): Promise<User[]> {
  return await usersApi.searchUsers(query, limit);
}

export async function updateUser(id: number, data: {
  email?: string;
  fullName?: string;
  password?: string;
  role?: 'ADMIN' | 'STUDENT';
}): Promise<User> {
  return await usersApi.update(id, data);
}

export async function deleteUser(id: number): Promise<{ message: string }> {
  return await usersApi.delete(id);
}
