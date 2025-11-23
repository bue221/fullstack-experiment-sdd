/**
 * Date utility functions.
 * Centralized date formatting and manipulation functions.
 */

/**
 * Format date to readable string in Spanish locale.
 * 
 * @param dateString - Date string or Date object to format
 * @returns Formatted date string or original string if invalid
 * 
 * @example
 * ```typescript
 * formatDate('2024-01-15T00:00:00.000Z')
 * // Returns: "15 de enero de 2024"
 * ```
 */
export const formatDate = (dateString: string | Date | undefined | null): string => {
  if (!dateString) return 'N/A';
  
  try {
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    
    // Check if date is valid
    if (isNaN(date.getTime())) {
      return typeof dateString === 'string' ? dateString : 'Fecha inválida';
    }
    
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return typeof dateString === 'string' ? dateString : 'Fecha inválida';
  }
};

/**
 * Format date to short format (DD/MM/YYYY).
 * 
 * @param dateString - Date string or Date object to format
 * @returns Formatted date string in short format
 * 
 * @example
 * ```typescript
 * formatDateShort('2024-01-15T00:00:00.000Z')
 * // Returns: "15/01/2024"
 * ```
 */
export const formatDateShort = (dateString: string | Date | undefined | null): string => {
  if (!dateString) return 'N/A';
  
  try {
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    
    if (isNaN(date.getTime())) {
      return typeof dateString === 'string' ? dateString : 'Fecha inválida';
    }
    
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  } catch {
    return typeof dateString === 'string' ? dateString : 'Fecha inválida';
  }
};

/**
 * Format date and time to readable string.
 * 
 * @param dateString - Date string or Date object to format
 * @returns Formatted date and time string
 * 
 * @example
 * ```typescript
 * formatDateTime('2024-01-15T14:30:00.000Z')
 * // Returns: "15 de enero de 2024, 14:30"
 * ```
 */
export const formatDateTime = (dateString: string | Date | undefined | null): string => {
  if (!dateString) return 'N/A';
  
  try {
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    
    if (isNaN(date.getTime())) {
      return typeof dateString === 'string' ? dateString : 'Fecha inválida';
    }
    
    return date.toLocaleString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return typeof dateString === 'string' ? dateString : 'Fecha inválida';
  }
};

