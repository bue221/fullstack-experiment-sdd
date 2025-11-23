
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isValidEmail = (email: string): boolean => {
  if (!email || typeof email !== 'string') {
    return false;
  }

  return EMAIL_REGEX.test(email.trim());
};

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

