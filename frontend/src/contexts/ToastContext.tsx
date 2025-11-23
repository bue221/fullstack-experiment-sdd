'use client';

import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { Snackbar, Alert, AlertColor } from '@mui/material';

/**
 * Toast notification context interface.
 * Provides methods to show success, error, warning, and info notifications.
 */
interface ToastContextType {
  showToast: (message: string, severity?: AlertColor) => void;
  showSuccess: (message: string) => void;
  showError: (message: string) => void;
  showWarning: (message: string) => void;
  showInfo: (message: string) => void;
}

/**
 * Create toast context.
 */
const ToastContext = createContext<ToastContextType | undefined>(undefined);

/**
 * ToastProvider component.
 * Manages toast notification state and provides methods to display notifications.
 * 
 * Features:
 * - Centralized toast notification management
 * - Auto-dismiss after 6 seconds
 * - Support for success, error, warning, and info severities
 * - Non-blocking UI notifications
 * 
 * @param children - React children components
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState<string>('');
  const [severity, setSeverity] = useState<AlertColor>('info');

  /**
   * Show toast notification with custom severity.
   * 
   * @param message - Notification message to display
   * @param severity - Alert severity (success, error, warning, info)
   */
  const showToast = useCallback((message: string, severity: AlertColor = 'info') => {
    setMessage(message);
    setSeverity(severity);
    setOpen(true);
  }, []);

  /**
   * Show success notification.
   * 
   * @param message - Success message to display
   */
  const showSuccess = useCallback((message: string) => {
    showToast(message, 'success');
  }, [showToast]);

  /**
   * Show error notification.
   * 
   * @param message - Error message to display
   */
  const showError = useCallback((message: string) => {
    showToast(message, 'error');
  }, [showToast]);

  /**
   * Show warning notification.
   * 
   * @param message - Warning message to display
   */
  const showWarning = useCallback((message: string) => {
    showToast(message, 'warning');
  }, [showToast]);

  /**
   * Show info notification.
   * 
   * @param message - Info message to display
   */
  const showInfo = useCallback((message: string) => {
    showToast(message, 'info');
  }, [showToast]);

  /**
   * Listen for API errors from apiClient interceptor.
   * Shows Toast notifications when API requests fail with 4xx or 5xx errors.
   * This allows the apiClient to dispatch errors without circular dependencies.
   */
  useEffect(() => {
    const handleApiError = (event: Event) => {
      const customEvent = event as CustomEvent<{ message: string; status: number }>;
      const { message, status } = customEvent.detail;
      
      // Show error toast with user-friendly message
      if (status >= 500) {
        showError(`Error del servidor: ${message}. Por favor, intente más tarde.`);
      } else if (status >= 400) {
        showError(message || 'Ha ocurrido un error. Por favor, verifique los datos e intente nuevamente.');
      }
    };

    window.addEventListener('api-error', handleApiError);

    return () => {
      window.removeEventListener('api-error', handleApiError);
    };
  }, [showError]);

  /**
   * Handle snackbar close event.
   */
  const handleClose = useCallback((event?: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') {
      return;
    }
    setOpen(false);
  }, []);

  const value: ToastContextType = {
    showToast,
    showSuccess,
    showError,
    showWarning,
    showInfo,
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Snackbar
        open={open}
        autoHideDuration={6000}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert onClose={handleClose} severity={severity} sx={{ width: '100%' }}>
          {message}
        </Alert>
      </Snackbar>
    </ToastContext.Provider>
  );
}

/**
 * Custom hook to access toast context.
 * 
 * @returns ToastContextType
 * @throws Error if used outside ToastProvider
 */
export function useToast(): ToastContextType {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

