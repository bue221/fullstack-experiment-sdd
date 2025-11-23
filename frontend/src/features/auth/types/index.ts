export type { User, UserRole, UserWithProgram } from '@/types';

export interface LoginFormData {
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
}
