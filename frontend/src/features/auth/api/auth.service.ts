/**
 * Auth API Service.
 * 
 * Handles all authentication-related API calls.
 * This service wraps the global authApi for feature-specific usage.
 */

import { authApi } from '@/lib/api';
import type { AuthResponse } from '../types';

/**
 * Login user with email and password.
 * 
 * @param email - User email
 * @param password - User password
 * @returns Access token response
 * @throws Error if login fails
 */
export async function login(email: string, password: string): Promise<AuthResponse> {
  return await authApi.login(email, password);
}

/**
 * Get current authenticated user profile.
 * 
 * @returns User object with program information
 * @throws Error if token is invalid
 */
export async function getCurrentUser() {
  return await authApi.getCurrentUser();
}

