export const USER_ROLES = {
  ADMIN: 'ADMIN',
  STUDENT: 'STUDENT',
} as const;

export const USER_ROLE_LABELS: Record<string, string> = {
  [USER_ROLES.ADMIN]: 'Administrador',
  [USER_ROLES.STUDENT]: 'Estudiante',
};

export const PROGRAM_STATUSES = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  ARCHIVED: 'ARCHIVED',
} as const;

export const ITEMS_PER_PAGE = {
  SMALL: 6,
  MEDIUM: 12,
  LARGE: 24,
  DEFAULT: 12,
} as const;

export const DEBOUNCE_DELAY = {
  SEARCH: 300,
  INPUT: 500,
  DEFAULT: 300,
} as const;

export const PASSWORD_MIN_LENGTH = 6;
export const PASSWORD_DEFAULT_LENGTH = 12;

export const DATE_LOCALE = 'es-ES';
export const DATE_FORMAT_OPTIONS = {
  full: {
    year: 'numeric' as const,
    month: 'long' as const,
    day: 'numeric' as const,
  },
  short: {
    year: 'numeric' as const,
    month: '2-digit' as const,
    day: '2-digit' as const,
  },
  dateTime: {
    year: 'numeric' as const,
    month: 'long' as const,
    day: 'numeric' as const,
    hour: '2-digit' as const,
    minute: '2-digit' as const,
  },
};
