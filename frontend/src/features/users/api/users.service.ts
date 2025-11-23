/**
 * Users API Service.
 * 
 * Handles all user-related API calls.
 * This service wraps the global usersApi for feature-specific usage.
 */

import { usersApi } from '@/lib/api';
import type { User, CreateUserData } from '../types';

/**
 * Get all users with optional pagination and filtering.
 * 
 * @param params - Optional query parameters
 * @returns Paginated users response
 */
export async function getAllUsers(params?: {
  page?: number;
  limit?: number;
  role?: string;
  search?: string;
  programId?: number;
}) {
  return await usersApi.getAll(params);
}

/**
 * Get user by ID.
 * 
 * @param id - User ID
 * @returns User object
 */
export async function getUserById(id: number): Promise<User> {
  return await usersApi.getById(id);
}

/**
 * Create a new user.
 * 
 * @param data - User data
 * @returns Created user object
 */
export async function createUser(data: CreateUserData): Promise<User> {
  return await usersApi.create(data);
}

/**
 * Search users by email or name.
 * 
 * @param query - Search query
 * @param limit - Maximum number of results
 * @returns Array of user objects
 */
export async function searchUsers(query: string, limit: number = 10): Promise<User[]> {
  return await usersApi.searchUsers(query, limit);
}

