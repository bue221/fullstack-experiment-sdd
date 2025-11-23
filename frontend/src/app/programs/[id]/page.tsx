'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  Button,
  Grid,
  Divider,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  CalendarToday as CalendarIcon,
  School as SchoolIcon,
  Edit as EditIcon,
  People as PeopleIcon,
} from '@mui/icons-material';
import { ProtectedLayout } from '@/components/ProtectedLayout';
import { Loading } from '@/components/Loading';
import { Error } from '@/components/Error';
import { programsApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { Program } from '@/types';
import { formatDate, getStatusColor, getStatusLabel } from '@/utils';

/**
 * Program Detail Page Component.
 * 
 * Displays:
 * - Program information (read-only view)
 * - Program details: name, description, status, start date
 * - Navigation buttons based on user role
 * 
 * Access:
 * - ADMIN: Can view their own programs
 * - STUDENT: Can view the program they are enrolled in
 */
function ProgramDetailContent() {
  const router = useRouter();
  const params = useParams();
  const programId = parseInt(params.id as string, 10);
  const { user, isLoading: authLoading } = useAuth();
  const { showError } = useToast();
  const [program, setProgram] = useState<Program | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [forbidden, setForbidden] = useState<boolean>(false);

  /**
   * Fetch program data and validate access.
   */
  useEffect(() => {
    const fetchProgram = async () => {
      try {
        setIsLoading(true);
        setError(null);
        setForbidden(false);

        const programData = await programsApi.getById(programId);
        setProgram(programData);

        // Validate access for ADMIN users (must be owner)
        if (user?.role === 'ADMIN' && programData.ownerId !== user.id) {
          setForbidden(true);
          return;
        }

        // For STUDENT users, backend validates enrollment
      } catch (err: unknown) {
        console.error('Error fetching program:', err);
        const error = err as { response?: { status?: number }; message?: string };
        // Check if it's a 403 Forbidden error
        if (error?.response?.status === 403 || (err instanceof Error && (err as Error).message.includes('403'))) {
          setForbidden(true);
        } else if (error?.response?.status === 404) {
          setError('Programa no encontrado');
        } else {
          showError('Error al cargar el programa');
          setError('Error al cargar el programa');
        }
      } finally {
        setIsLoading(false);
      }
    };

    if (user && programId && !isNaN(programId)) {
      fetchProgram();
    }
  }, [user, programId, showError]);

  /**
   * Handle edit program (ADMIN only).
   */
  const handleEdit = () => {
    router.push(`/programs/${programId}/edit`);
  };

  /**
   * Handle manage program (ADMIN only).
   */
  const handleManage = () => {
    router.push(`/programs/${programId}/manage`);
  };

  /**
   * Handle back navigation.
   */
  const handleBack = () => {
    if (user?.role === 'ADMIN') {
      router.push('/programs');
    } else {
      router.push('/my-learning');
    }
  };


  // Redirect to 403 page if access is forbidden
  useEffect(() => {
    if (forbidden) {
      router.push('/403');
    }
  }, [forbidden, router]);

  // Show 403 Forbidden if access is forbidden
  if (forbidden) {
    return <Loading message="Redirigiendo..." />;
  }

  // Loading state
  if (isLoading || authLoading) {
    return <Loading message="Cargando programa..." />;
  }

  // Error state
  if (error && !program) {
    return (
      <Error
        message={error}
        title="Error al cargar el programa"
        showHomeButton
        homePath={user?.role === 'ADMIN' ? '/programs' : '/my-learning'}
      />
    );
  }

  if (!program) {
    return (
      <Error
        message="El programa solicitado no fue encontrado."
        title="Programa no encontrado"
        showHomeButton
        homePath={user?.role === 'ADMIN' ? '/programs' : '/my-learning'}
      />
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: { xs: 3, sm: 4 } }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={handleBack}
          sx={{ 
            mb: { xs: 1.5, sm: 2 }, 
            textTransform: 'none',
            fontSize: { xs: '0.875rem', sm: '1rem' },
          }}
        >
          Volver
        </Button>
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: { xs: 'flex-start', sm: 'center' }, 
          flexWrap: 'wrap', 
          gap: 2 
        }}>
          <Box sx={{ flex: { xs: '1 1 100%', sm: '0 1 auto' } }}>
            <Typography 
              variant="h4" 
              component="h1" 
              gutterBottom 
              sx={{ 
                fontWeight: 600,
                fontSize: { xs: '1.5rem', sm: '2rem' },
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <SchoolIcon sx={{ fontSize: { xs: 28, sm: 32 }, color: 'primary.main' }} />
              {program.name}
            </Typography>
            <Typography 
              variant="body1" 
              color="text.secondary"
              sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
            >
              Detalles del programa
            </Typography>
          </Box>
          {user?.role === 'ADMIN' && (
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', width: { xs: '100%', sm: 'auto' } }}>
              <Button
                variant="outlined"
                startIcon={<EditIcon />}
                onClick={handleEdit}
                sx={{ 
                  textTransform: 'none',
                  width: { xs: '100%', sm: 'auto' },
                }}
              >
                Editar
              </Button>
              <Button
                variant="contained"
                startIcon={<PeopleIcon />}
                onClick={handleManage}
                sx={{ 
                  textTransform: 'none',
                  width: { xs: '100%', sm: 'auto' },
                }}
              >
                Gestionar
              </Button>
            </Box>
          )}
        </Box>
      </Box>

      {/* Program Details Card */}
      <Grid container spacing={{ xs: 2, sm: 3 }}>
        {/* @ts-ignore - MUI v7 Grid types issue */}
        <Grid item xs={12}>
          <Card>
            <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>
                {/* Status */}
                <Box>
                  <Typography 
                    variant="caption" 
                    color="text.secondary"
                    sx={{ 
                      fontSize: { xs: '0.6875rem', sm: '0.75rem' },
                      textTransform: 'uppercase',
                      fontWeight: 600,
                      letterSpacing: 0.5,
                    }}
                  >
                    Estado
                  </Typography>
                  <Box sx={{ mt: 1 }}>
                    <Chip
                      label={getStatusLabel(program.status)}
                      color={getStatusColor(program.status)}
                      size="medium"
                      sx={{ 
                        fontSize: { xs: '0.875rem', sm: '1rem' },
                        height: { xs: 28, sm: 32 },
                        fontWeight: 500,
                      }}
                    />
                  </Box>
                </Box>

                <Divider />

                {/* Description */}
                {program.description && (
                  <>
                    <Box>
                      <Typography 
                        variant="caption" 
                        color="text.secondary"
                        sx={{ 
                          fontSize: { xs: '0.6875rem', sm: '0.75rem' },
                          textTransform: 'uppercase',
                          fontWeight: 600,
                          letterSpacing: 0.5,
                        }}
                      >
                        Descripción
                      </Typography>
                      <Typography 
                        variant="body1"
                        sx={{ 
                          mt: 1,
                          fontSize: { xs: '0.875rem', sm: '1rem' },
                          lineHeight: 1.6,
                          whiteSpace: 'pre-wrap',
                        }}
                      >
                        {program.description}
                      </Typography>
                    </Box>
                    <Divider />
                  </>
                )}

                {/* Start Date */}
                <Box>
                  <Typography 
                    variant="caption" 
                    color="text.secondary"
                    sx={{ 
                      fontSize: { xs: '0.6875rem', sm: '0.75rem' },
                      textTransform: 'uppercase',
                      fontWeight: 600,
                      letterSpacing: 0.5,
                    }}
                  >
                    Fecha de Inicio
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                    <CalendarIcon sx={{ 
                      fontSize: { xs: 18, sm: 20 }, 
                      color: 'text.secondary' 
                    }} />
                    <Typography 
                      variant="body1"
                      sx={{ 
                        fontSize: { xs: '0.875rem', sm: '1rem' },
                        fontWeight: 500,
                      }}
                    >
                      {formatDate(program.startDate)}
                    </Typography>
                  </Box>
                </Box>

                {/* Created Date (if available) */}
                {program.createdAt && (
                  <>
                    <Divider />
                    <Box>
                      <Typography 
                        variant="caption" 
                        color="text.secondary"
                        sx={{ 
                          fontSize: { xs: '0.6875rem', sm: '0.75rem' },
                          textTransform: 'uppercase',
                          fontWeight: 600,
                          letterSpacing: 0.5,
                        }}
                      >
                        Fecha de Creación
                      </Typography>
                      <Typography 
                        variant="body2"
                        sx={{ 
                          mt: 1,
                          fontSize: { xs: '0.8125rem', sm: '0.875rem' },
                          color: 'text.secondary',
                        }}
                      >
                        {formatDate(program.createdAt)}
                      </Typography>
                    </Box>
                  </>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

/**
 * Program Detail Page with Route Protection and Layout.
 */
export default function ProgramDetailPage() {
  return (
    <ProtectedLayout>
      <ProgramDetailContent />
    </ProtectedLayout>
  );
}

