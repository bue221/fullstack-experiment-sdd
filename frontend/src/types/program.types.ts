export type ProgramStatus = 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';

export interface Program {
  id: number;
  name: string;
  description?: string;
  startDate: string;
  status: ProgramStatus;
  ownerId?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateProgramData {
  name: string;
  description?: string;
  startDate: string;
  status?: ProgramStatus;
}

export interface UpdateProgramData {
  name?: string;
  description?: string;
  startDate?: string;
  status?: ProgramStatus;
}
