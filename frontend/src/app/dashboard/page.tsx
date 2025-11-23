'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Fab,
} from '@mui/material';
import { Add as AddIcon, School as SchoolIcon, People as PeopleIcon } from '@mui/icons-material';
import { ProtectedLayout } from '@/components/ProtectedLayout';
import { Loading } from '@/components/Loading';
import { Error } from '@/components/Error';
import { programsApi, normalizeProgramsResponse } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { Program } from '@/types';

/**
 * Dashboard Page Component.
 * 
 * Displays:
 * - Metrics cards: "Mis Programas Activos", "Total Estudiantes Inscritos"
 * - Quick action: FAB button to create new program
 * 
 * Only accessible for ADMIN users. STUDENT users are redirected to /my-learning.
 * Only shows programs where ownerId === currentUser.id for ADMIN users.
 */
function DashboardContent() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const { showError } = useToast();
  const [programs, setPrograms] = useState<Program[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Redirect STUDENT users to /my-learning.
   */
  useEffect(() => {
    if (!authLoading && user && user.role === 'STUDENT') {
      router.replace('/my-learning');
    }
  }, [user, authLoading, router]);

  /**
   * Fetch programs on component mount.
   * Filters by ownership for ADMIN users.
   * Only runs for ADMIN users.
   */
  useEffect(() => {
    // Don't fetch if user is not ADMIN
    if (!user || user.role !== 'ADMIN') {
      return;
    }

    const fetchPrograms = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await programsApi.getAll();
        const allPrograms = normalizeProgramsResponse(response);

        // Backend already filters by ownership for ADMIN users
        setPrograms(allPrograms);
      } catch (err: any) {
        // Check if it's a 403 Forbidden error
        if (err?.response?.status === 403) {
          setError('No tienes permisos para ver programas. Por favor, contacta al administrador.');
          showError('No tienes permisos para acceder a esta sección.');
        } else {
          const errorMessage = err instanceof Error ? err.message : 'Error al cargar los programas';
          setError(errorMessage);
          showError(errorMessage);
        }
        console.error('Error fetching programs:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPrograms();
  }, [user, showError]);

  // Don't render content for STUDENT users (will redirect)
  if (!authLoading && user && user.role === 'STUDENT') {
    return null;
  }

  // Don't render content if not ADMIN
  if (!authLoading && user && user.role !== 'ADMIN') {
    return null;
  }

  /**
   * Calculate metrics.
   */
  const activePrograms = programs.filter((p) => p.status === 'ACTIVE').length;
  // Note: Total students would require fetching users for each program
  // For MVP, we'll show a placeholder or fetch this separately
  const totalStudents = 0; // TODO: Implement when user enrollment data is available

  /**
   * Handle create program FAB click.
   */
  const handleCreateProgram = () => {
    router.push('/programs/create');
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: { xs: 3, sm: 4 } }}>
        <Typography 
          variant="h4" 
          component="h1" 
          gutterBottom 
          sx={{ 
            fontWeight: 600,
            fontSize: { xs: '1.5rem', sm: '2rem' },
          }}
        >
          Dashboard
        </Typography>
        <Typography 
          variant="body1" 
          color="text.secondary"
          sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
        >
          Métricas y resumen de tus programas
        </Typography>
      </Box>

      {/* Loading State */}
      {isLoading && <Loading message="Cargando programas..." />}

      {/* Error State */}
      {!isLoading && error && (
        <Error
          message={error}
          title="Error al cargar el dashboard"
          showHomeButton
          homePath="/dashboard"
        />
      )}

      {/* Metrics Cards */}
      {!isLoading && !error && (
        <Grid container spacing={{ xs: 2, sm: 3 }} sx={{ mb: { xs: 3, sm: 4 } }}>
          {/* Active Programs Card */}
          {/* @ts-ignore - MUI v7 Grid types issue */}
          <Grid item xs={12} sm={6} md={4}>
            <Card
              sx={{
                height: '100%',
                background: 'linear-gradient(135deg, #3d3d3d 0%, #000000 100%)',
                color: '#ffffff',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.2)',
              }}
            >
              <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: { xs: 1.5, sm: 2 } }}>
                  <SchoolIcon sx={{ fontSize: { xs: 32, sm: 40 }, mr: { xs: 1.5, sm: 2 }, color: '#ffffff' }} />
                  <Box>
                    <Typography 
                      variant="h4" 
                      component="div" 
                      sx={{ 
                        fontWeight: 700,
                        color: '#ffffff',
                        textShadow: '0 1px 2px rgba(0, 0, 0, 0.3)',
                        fontSize: { xs: '1.75rem', sm: '2.125rem' },
                      }}
                    >
                      {activePrograms}
                    </Typography>
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        color: '#ffffff',
                        opacity: 0.95,
                        fontWeight: 500,
                        fontSize: { xs: '0.75rem', sm: '0.875rem' },
                      }}
                    >
                      Mis Programas Activos
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Total Students Card */}
          {/* @ts-ignore - MUI v7 Grid types issue */}
          <Grid item xs={12} sm={6} md={4}>
            <Card
              sx={{
                height: '100%',
                background: 'linear-gradient(135deg, #454545 0%, #000000 100%)',
                color: '#ffffff',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.2)',
              }}
            >
              <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: { xs: 1.5, sm: 2 } }}>
                  <PeopleIcon sx={{ fontSize: { xs: 32, sm: 40 }, mr: { xs: 1.5, sm: 2 }, color: '#ffffff' }} />
                  <Box>
                    <Typography 
                      variant="h4" 
                      component="div" 
                      sx={{ 
                        fontWeight: 700,
                        color: '#ffffff',
                        textShadow: '0 1px 2px rgba(0, 0, 0, 0.3)',
                        fontSize: { xs: '1.75rem', sm: '2.125rem' },
                      }}
                    >
                      {totalStudents}
                    </Typography>
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        color: '#ffffff',
                        opacity: 0.95,
                        fontWeight: 500,
                        fontSize: { xs: '0.75rem', sm: '0.875rem' },
                      }}
                    >
                      Total Estudiantes Inscritos
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Create Program FAB */}
      {user?.role === 'ADMIN' && (
        <Fab
          color="primary"
          aria-label="crear programa"
          sx={{
            position: 'fixed',
            bottom: { xs: 16, sm: 24 },
            right: { xs: 16, sm: 24 },
            zIndex: 1000,
          }}
          onClick={handleCreateProgram}
        >
          <AddIcon />
        </Fab>
      )}
    </Box>
  );
}

/**
 * Dashboard Page with Route Protection and Layout.
 */
export default function DashboardPage() {
  return (
    <ProtectedLayout>
      <DashboardContent />
    </ProtectedLayout>
  );
}

