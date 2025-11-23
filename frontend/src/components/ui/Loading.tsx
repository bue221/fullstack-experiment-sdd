'use client';

import React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';

/**
 * Loading Component.
 * 
 * Reusable loading component with customizable message.
 * 
 * @param message - Optional loading message to display
 * @param fullScreen - Whether to display full screen loading (default: false)
 */
interface LoadingProps {
  message?: string;
  fullScreen?: boolean;
}

export function Loading({ message, fullScreen = false }: LoadingProps) {
  const content = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        ...(fullScreen && {
          minHeight: '100vh',
        }),
        ...(!fullScreen && {
          minHeight: '200px',
        }),
      }}
    >
      <CircularProgress size={fullScreen ? 48 : 40} />
      {message && (
        <Typography
          variant="body1"
          color="text.secondary"
          sx={{
            fontSize: { xs: '0.875rem', sm: '1rem' },
          }}
        >
          {message}
        </Typography>
      )}
    </Box>
  );

  return content;
}

