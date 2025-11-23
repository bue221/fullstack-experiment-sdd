'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Alert,
} from '@mui/material';
import { CalendarToday as CalendarIcon, School as SchoolIcon } from '@mui/icons-material';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { PrivateLayout } from '@/components/PrivateLayout';
import { programsApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';

/**
 * Program interface.
 */
interface Program {
  id: number;
  name: string;
  description?: string;
  startDate: string;
  status: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
  ownerId?: number;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * My Learning Page Component.
 * 
 * Displays:
 * - List of courses/programs the user has been assigned to
 * - Program details and status
 */
function MyLearningContent() {
  const router = useRouter();
  const { user } = useAuth();
  const { showError } = useToast();
  const [programs, setPrograms] = useState<Program[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Fetch programs assigned to the current user.
   */
  useEffect(() => {
    const fetchMyPrograms = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // If user has a programId, fetch that specific program
        if (user?.programId) {
          try {
            const program = await programsApi.getById(user.programId);
            setPrograms([program]);
          } catch (err: any) {
            console.error('Error fetching assigned program:', err);
            // Check if it's a 403 Forbidden error
            if (err?.response?.status === 403) {
              setError('No tienes permisos para ver este programa. Por favor, contacta al administrador.');
            } else {
              setError('Error al cargar tu programa asignado');
            }
          }
        } else {
          // If no programId, show empty state
          setPrograms([]);
        }
      } catch (err: any) {
        const errorMessage = err instanceof Error ? err.message : 'Error al cargar los programas';
        setError(errorMessage);
        showError(errorMessage);
        console.error('Error fetching programs:', err);
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchMyPrograms();
    }
  }, [user, showError]);

  /**
   * Get status color for chip.
   */
  const getStatusColor = (status: string): 'success' | 'warning' | 'default' => {
    switch (status) {
      case 'ACTIVE':
        return 'success';
      case 'INACTIVE':
        return 'warning';
      case 'ARCHIVED':
        return 'default';
      default:
        return 'default';
    }
  };

  /**
   * Format date to readable string.
   */
  const formatDate = (dateString: string): string => {
    try {
      return new Date(dateString).toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return dateString;
    }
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
          Mi Aprendizaje
        </Typography>
        <Typography 
          variant="body1" 
          color="text.secondary"
          sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
        >
          Cursos a los que has sido asignado
        </Typography>
      </Box>

      {/* Loading State */}
      {isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
          <CircularProgress />
        </Box>
      )}

      {/* Error State */}
      {!isLoading && error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Programs List */}
      {!isLoading && !error && (
        <>
          {programs.length === 0 ? (
            <Alert severity="info">
              No tienes cursos asignados actualmente. Contacta a un administrador para ser asignado a un programa.
            </Alert>
          ) : (
            <Grid container spacing={{ xs: 2, sm: 3 }}>
              {programs.map((program) => (
                <Grid item xs={12} sm={6} md={6} lg={4} key={program.id}>
                  <Card
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      transition: 'transform 0.2s, box-shadow 0.2s',
                      '@media (hover: hover)': {
                        '&:hover': {
                          transform: 'translateY(-4px)',
                          boxShadow: 4,
                        },
                      },
                      '@media (hover: none)': {
                        '&:active': {
                          transform: 'scale(0.98)',
                        },
                      },
                    }}
                  >
                    <CardContent sx={{ flexGrow: 1, p: { xs: 2, sm: 3 } }}>
                      <Box sx={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'flex-start', 
                        mb: { xs: 1.5, sm: 2 },
                        flexWrap: 'wrap',
                        gap: 1,
                      }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, minWidth: 0 }}>
                          <SchoolIcon sx={{ 
                            color: 'primary.main',
                            fontSize: { xs: 20, sm: 24 },
                            flexShrink: 0,
                          }} />
                          <Typography 
                            variant="h6" 
                            component="h2" 
                            sx={{ 
                              fontWeight: 600,
                              fontSize: { xs: '1rem', sm: '1.25rem' },
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {program.name}
                          </Typography>
                        </Box>
                        <Chip
                          label={program.status}
                          color={getStatusColor(program.status)}
                          size="small"
                          sx={{ 
                            fontSize: { xs: '0.6875rem', sm: '0.75rem' },
                            height: { xs: 20, sm: 24 },
                          }}
                        />
                      </Box>
                      {program.description && (
                        <Typography 
                          variant="body2" 
                          sx={{ 
                            mb: { xs: 1.5, sm: 2 },
                            color: 'text.primary',
                            opacity: 0.85,
                            fontSize: { xs: '0.8125rem', sm: '0.875rem' },
                          }}
                        >
                          {program.description}
                        </Typography>
                      )}
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CalendarIcon sx={{ 
                          fontSize: { xs: 14, sm: 16 }, 
                          color: 'text.secondary' 
                        }} />
                        <Typography 
                          variant="caption" 
                          sx={{ 
                            color: 'text.secondary',
                            fontSize: { xs: '0.6875rem', sm: '0.75rem' },
                          }}
                        >
                          Inicio: {formatDate(program.startDate)}
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </>
      )}
    </Box>
  );
}

/**
 * My Learning Page with Route Protection and Layout.
 */
export default function MyLearningPage() {
  return (
    <ProtectedRoute>
      <PrivateLayout>
        <MyLearningContent />
      </PrivateLayout>
    </ProtectedRoute>
  );
}

