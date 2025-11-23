import { ProgramStatus } from '@/types';

export const getStatusColor = (status: string | ProgramStatus): 'success' | 'warning' | 'default' => {
  switch (status) {
    case 'ACTIVE':
      return 'success';
    case 'INACTIVE':
      return 'warning';
    case 'ARCHIVED':
      return 'default';
    default:
      return 'default';
  }
};

export const getStatusLabel = (status: string | ProgramStatus): string => {
  switch (status) {
    case 'ACTIVE':
      return 'Activo';
    case 'INACTIVE':
      return 'Inactivo';
    case 'ARCHIVED':
      return 'Archivado';
    default:
      return status;
  }
};

export const PROGRAM_STATUS_OPTIONS: Array<{ value: ProgramStatus; label: string }> = [
  { value: 'ACTIVE', label: 'Activo' },
  { value: 'INACTIVE', label: 'Inactivo' },
  { value: 'ARCHIVED', label: 'Archivado' },
];

