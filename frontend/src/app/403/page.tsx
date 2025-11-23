'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Box, Typography, Button, Container, Alert } from '@mui/material';
import { Lock as LockIcon, Home as HomeIcon, ArrowBack as ArrowBackIcon } from '@mui/icons-material';

/**
 * 403 Forbidden Page Component.
 * 
 * Custom 403 error page for access denied scenarios.
 * Critical for ownership logic where admins can only access their own resources.
 */
export default function ForbiddenPage() {
  const router = useRouter();

  return (
    <Container maxWidth="sm" sx={{ px: { xs: 2, sm: 3 } }}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          textAlign: 'center',
          gap: { xs: 2, sm: 3 },
          py: { xs: 4, sm: 0 },
        }}
      >
        <LockIcon sx={{ fontSize: { xs: 60, sm: 80 }, color: 'error.main' }} />
        <Typography 
          variant="h1" 
          component="h1" 
          sx={{ 
            fontSize: { xs: '2.5rem', sm: '4rem' }, 
            fontWeight: 700, 
            color: 'error.main' 
          }}
        >
          403
        </Typography>
        <Typography 
          variant="h4" 
          component="h2" 
          gutterBottom 
          sx={{ 
            fontWeight: 600,
            fontSize: { xs: '1.25rem', sm: '2rem' },
          }}
        >
          Acceso Prohibido
        </Typography>
        <Alert 
          severity="error" 
          sx={{ 
            width: '100%', 
            textAlign: 'left',
            '& .MuiAlert-message': {
              width: '100%',
            },
          }}
        >
          <Typography 
            variant="body1" 
            gutterBottom 
            sx={{ 
              fontWeight: 600,
              fontSize: { xs: '0.875rem', sm: '1rem' },
            }}
          >
            No tienes permisos para acceder a este recurso.
          </Typography>
          <Typography 
            variant="body2"
            sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem' } }}
          >
            Solo puedes acceder a los programas que has creado. Si intentaste acceder a un programa de otro administrador, no podrás verlo, editarlo ni gestionar sus estudiantes.
          </Typography>
        </Alert>
        <Box sx={{ 
          display: 'flex', 
          gap: { xs: 1.5, sm: 2 }, 
          flexWrap: 'wrap', 
          justifyContent: 'center',
          width: '100%',
        }}>
          <Button
            variant="contained"
            startIcon={<HomeIcon />}
            onClick={() => router.push('/programs')}
            sx={{ 
              textTransform: 'none',
              width: { xs: '100%', sm: 'auto' },
            }}
          >
            Mis Programas
          </Button>
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={() => router.back()}
            sx={{ 
              textTransform: 'none',
              width: { xs: '100%', sm: 'auto' },
            }}
          >
            Volver
          </Button>
        </Box>
      </Box>
    </Container>
  );
}

