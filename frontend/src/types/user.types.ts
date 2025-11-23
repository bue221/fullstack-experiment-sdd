export type UserRole = 'ADMIN' | 'STUDENT';

export interface Program {
  id: number;
  name: string;
  description?: string | null;
  startDate: string;
  status: string;
}

export interface Enrollment {
  id: number;
  userId: number;
  programId: number;
  createdAt: string;
  updatedAt: string;
  program?: Program;
}

export interface User {
  id: number;
  email: string;
  fullName: string;
  role: UserRole;
  enrollments?: Enrollment[];
}

export interface UserWithProgram extends User {
  programs?: Program[];
}
