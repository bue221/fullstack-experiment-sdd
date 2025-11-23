'use client';

import React from 'react';
import { Box, Alert, AlertTitle, Button, Typography } from '@mui/material';
import { Refresh as RefreshIcon, Home as HomeIcon } from '@mui/icons-material';
import { useRouter } from 'next/navigation';

/**
 * Error Component.
 * 
 * Reusable error component with customizable message and actions.
 * 
 * @param message - Error message to display
 * @param title - Optional error title
 * @param onRetry - Optional retry callback function
 * @param showHomeButton - Whether to show home button (default: false)
 * @param homePath - Path for home button (default: '/dashboard')
 * @param severity - Alert severity (default: 'error')
 */
interface ErrorProps {
  message: string;
  title?: string;
  onRetry?: () => void;
  showHomeButton?: boolean;
  homePath?: string;
  severity?: 'error' | 'warning' | 'info';
}

export function Error({
  message,
  title,
  onRetry,
  showHomeButton = false,
  homePath = '/dashboard',
  severity = 'error',
}: ErrorProps) {
  const router = useRouter();

  const handleHomeClick = () => {
    router.push(homePath);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        p: { xs: 2, sm: 3 },
      }}
    >
      <Alert severity={severity}>
        {title && <AlertTitle sx={{ fontWeight: 600 }}>{title}</AlertTitle>}
        <Typography
          variant="body1"
          sx={{
            fontSize: { xs: '0.875rem', sm: '1rem' },
          }}
        >
          {message}
        </Typography>
      </Alert>

      {(onRetry || showHomeButton) && (
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            flexWrap: 'wrap',
          }}
        >
          {onRetry && (
            <Button
              variant="contained"
              startIcon={<RefreshIcon />}
              onClick={onRetry}
              sx={{
                textTransform: 'none',
              }}
            >
              Reintentar
            </Button>
          )}
          {showHomeButton && (
            <Button
              variant="outlined"
              startIcon={<HomeIcon />}
              onClick={handleHomeClick}
              sx={{
                textTransform: 'none',
              }}
            >
              Ir al Inicio
            </Button>
          )}
        </Box>
      )}
    </Box>
  );
}

