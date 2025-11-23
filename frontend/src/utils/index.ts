/**
 * Utility functions index.
 * Centralized export for all utility functions.
 * 
 * Usage:
 * ```typescript
 * import { formatDate, getStatusColor, isValidEmail } from '@/utils';
 * ```
 */

// Date utilities
export { formatDate, formatDateShort, formatDateTime } from './date.utils';

// Program utilities
export { getStatusColor, getStatusLabel, PROGRAM_STATUS_OPTIONS } from './program.utils';

// Validation utilities
export {
  isValidEmail,
  validatePassword,
  validateRequired,
  validateFutureDate,
} from './validation.utils';

// Password utilities
export { generatePassword } from './password.utils';

