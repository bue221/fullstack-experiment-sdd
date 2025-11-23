/**
 * Validation utility functions.
 * Centralized validation functions for forms and inputs.
 */

/**
 * Email validation regex pattern.
 */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validate email format.
 * 
 * @param email - Email string to validate
 * @returns true if email format is valid, false otherwise
 * 
 * @example
 * ```typescript
 * isValidEmail('user@example.com')
 * // Returns: true
 * 
 * isValidEmail('invalid-email')
 * // Returns: false
 * ```
 */
export const isValidEmail = (email: string): boolean => {
  if (!email || typeof email !== 'string') {
    return false;
  }
  
  return EMAIL_REGEX.test(email.trim());
};

/**
 * Validate password strength.
 * 
 * @param password - Password string to validate
 * @param minLength - Minimum password length (default: 6)
 * @returns Object with isValid flag and optional error message
 * 
 * @example
 * ```typescript
 * validatePassword('password123', 6)
 * // Returns: { isValid: true, error: null }
 * 
 * validatePassword('123', 6)
 * // Returns: { isValid: false, error: 'Password must be at least 6 characters long' }
 * ```
 */
export const validatePassword = (
  password: string,
  minLength: number = 6
): { isValid: boolean; error: string | null } => {
  if (!password || password.length < minLength) {
    return {
      isValid: false,
      error: `La contraseña debe tener al menos ${minLength} caracteres`,
    };
  }
  
  return { isValid: true, error: null };
};

/**
 * Validate required field.
 * 
 * @param value - Value to validate
 * @param fieldName - Name of the field for error message
 * @returns Object with isValid flag and optional error message
 * 
 * @example
 * ```typescript
 * validateRequired('', 'Nombre')
 * // Returns: { isValid: false, error: 'El campo Nombre es requerido' }
 * ```
 */
export const validateRequired = (
  value: string | undefined | null,
  fieldName: string = 'Campo'
): { isValid: boolean; error: string | null } => {
  if (!value || (typeof value === 'string' && value.trim().length === 0)) {
    return {
      isValid: false,
      error: `El campo ${fieldName} es requerido`,
    };
  }
  
  return { isValid: true, error: null };
};

/**
 * Validate date is in the future.
 * 
 * @param dateString - Date string to validate
 * @returns Object with isValid flag and optional error message
 * 
 * @example
 * ```typescript
 * validateFutureDate('2025-01-01')
 * // Returns: { isValid: true, error: null }
 * 
 * validateFutureDate('2020-01-01')
 * // Returns: { isValid: false, error: 'La fecha debe ser mayor a la fecha actual' }
 * ```
 */
export const validateFutureDate = (dateString: string): { isValid: boolean; error: string | null } => {
  try {
    const date = new Date(dateString);
    const now = new Date();
    
    // Set time to 00:00:00 for date-only comparison
    date.setHours(0, 0, 0, 0);
    now.setHours(0, 0, 0, 0);
    
    if (date <= now) {
      return {
        isValid: false,
        error: 'La fecha debe ser mayor a la fecha actual',
      };
    }
    
    return { isValid: true, error: null };
  } catch {
    return {
      isValid: false,
      error: 'Fecha inválida',
    };
  }
};

