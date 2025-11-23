export type UserRole = 'ADMIN' | 'STUDENT';

export interface User {
  id: number;
  email: string;
  fullName: string;
  role: UserRole;
  programId?: number | null;
}

export interface UserWithProgram extends User {
  program?: {
    id: number;
    name: string;
  } | null;
}
