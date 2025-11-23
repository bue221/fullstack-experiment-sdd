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

