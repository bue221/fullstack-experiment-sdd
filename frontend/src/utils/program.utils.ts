/**
 * Program utility functions.
 * Centralized program-related utility functions.
 */

import { ProgramStatus } from '@/types';

/**
 * Get status color for Material-UI Chip component.
 * Maps program status to appropriate chip color.
 * 
 * @param status - Program status string
 * @returns Chip color ('success' | 'warning' | 'default')
 * 
 * @example
 * ```typescript
 * getStatusColor('ACTIVE')
 * // Returns: 'success'
 * ```
 */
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

/**
 * Get status label in Spanish.
 * Maps program status to Spanish label.
 * 
 * @param status - Program status string
 * @returns Spanish label for the status
 * 
 * @example
 * ```typescript
 * getStatusLabel('ACTIVE')
 * // Returns: 'Activo'
 * ```
 */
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

/**
 * Program status options for forms.
 * Array of status options with labels and values.
 */
export const PROGRAM_STATUS_OPTIONS: Array<{ value: ProgramStatus; label: string }> = [
  { value: 'ACTIVE', label: 'Activo' },
  { value: 'INACTIVE', label: 'Inactivo' },
  { value: 'ARCHIVED', label: 'Archivado' },
];

