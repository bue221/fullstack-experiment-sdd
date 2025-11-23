const PASSWORD_CHARS = {
  UPPERCASE: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  LOWERCASE: 'abcdefghijklmnopqrstuvwxyz',
  NUMBERS: '0123456789',
  SYMBOLS: '!@#$%^&*',
};

const DEFAULT_CHARSET =
  PASSWORD_CHARS.UPPERCASE +
  PASSWORD_CHARS.LOWERCASE +
  PASSWORD_CHARS.NUMBERS +
  PASSWORD_CHARS.SYMBOLS;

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

