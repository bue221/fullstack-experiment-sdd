export type { User, UserRole, UserWithProgram } from '@/types';

export interface CreateUserData {
  email: string;
  fullName: string;
  password: string;
  role: 'ADMIN' | 'STUDENT';
}

export interface UpdateUserData {
  email?: string;
  fullName?: string;
  password?: string;
  role?: 'ADMIN' | 'STUDENT';
}
