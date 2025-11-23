import { authApi } from '@/lib/api/index';
import type { AuthResponse } from '../types';

export async function login(email: string, password: string): Promise<AuthResponse> {
  return await authApi.login(email, password);
}

export async function getCurrentUser() {
  return await authApi.getCurrentUser();
}
