/**
 * Password utility functions.
 * Centralized password generation and validation functions.
 */

/**
 * Character sets for password generation.
 */
const PASSWORD_CHARS = {
  UPPERCASE: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  LOWERCASE: 'abcdefghijklmnopqrstuvwxyz',
  NUMBERS: '0123456789',
  SYMBOLS: '!@#$%^&*',
};

/**
 * Default character set for password generation.
 */
const DEFAULT_CHARSET = 
  PASSWORD_CHARS.UPPERCASE + 
  PASSWORD_CHARS.LOWERCASE + 
  PASSWORD_CHARS.NUMBERS + 
  PASSWORD_CHARS.SYMBOLS;

/**
 * Generate a random password.
 * 
 * @param length - Password length (default: 12)
 * @param includeSymbols - Whether to include special symbols (default: true)
 * @returns Generated password string
 * 
 * @example
 * ```typescript
 * generatePassword(12)
 * // Returns: "aB3$kL9mN2pQ"
 * 
 * generatePassword(8, false)
 * // Returns: "aB3kL9mN" (no symbols)
 * ```
 */
export const generatePassword = (length: number = 12, includeSymbols: boolean = true): string => {
  if (length < 4) {
    throw new Error('Password length must be at least 4 characters');
  }
  
  const charset = includeSymbols ? DEFAULT_CHARSET : 
    PASSWORD_CHARS.UPPERCASE + PASSWORD_CHARS.LOWERCASE + PASSWORD_CHARS.NUMBERS;
  
  let password = '';
  
  // Ensure at least one character from each required category
  password += PASSWORD_CHARS.UPPERCASE.charAt(Math.floor(Math.random() * PASSWORD_CHARS.UPPERCASE.length));
  password += PASSWORD_CHARS.LOWERCASE.charAt(Math.floor(Math.random() * PASSWORD_CHARS.LOWERCASE.length));
  password += PASSWORD_CHARS.NUMBERS.charAt(Math.floor(Math.random() * PASSWORD_CHARS.NUMBERS.length));
  
  if (includeSymbols) {
    password += PASSWORD_CHARS.SYMBOLS.charAt(Math.floor(Math.random() * PASSWORD_CHARS.SYMBOLS.length));
  }
  
  // Fill the rest randomly
  for (let i = password.length; i < length; i++) {
    password += charset.charAt(Math.floor(Math.random() * charset.length));
  }
  
  // Shuffle the password to avoid predictable pattern
  return password.split('').sort(() => Math.random() - 0.5).join('');
};

