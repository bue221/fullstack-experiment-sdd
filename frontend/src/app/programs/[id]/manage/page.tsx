'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Chip,
  CircularProgress,
  Alert,
  Divider,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Person as PersonIcon,
  Edit as EditIcon,
  CalendarToday as CalendarIcon,
} from '@mui/icons-material';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { PrivateLayout } from '@/components/PrivateLayout';
import { programsApi, usersApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { AssignUserModal } from '@/components/AssignUserModal';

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
 * User interface.
 */
interface User {
  id: number;
  fullName: string;
  email: string;
  role: 'ADMIN' | 'STUDENT';
  programId?: number | null;
}

/**
 * Manage Program Page Component.
 * 
 * Features:
 * - Left side: Program details (read-only)
 * - Right side: List of enrolled students
 * - "Inscribir Usuario" button opens modal
 * - Ownership validation for ADMIN users
 */
function ManageProgramContent() {
  const router = useRouter();
  const params = useParams();
  const programId = parseInt(params.id as string, 10);
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const [program, setProgram] = useState<Program | null>(null);
  const [students, setStudents] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingStudents, setIsLoadingStudents] = useState(false);
  const [assignUserModalOpen, setAssignUserModalOpen] = useState(false);
  const [forbidden, setForbidden] = useState(false);

  /**
   * Fetch program data and validate ownership.
   */
  useEffect(() => {
    const fetchProgram = async () => {
      try {
        setIsLoading(true);
        setForbidden(false);

        const programData = await programsApi.getById(programId);
        setProgram(programData);

        // Validate ownership for ADMIN users
        if (user?.role === 'ADMIN' && programData.ownerId !== user.id) {
          setForbidden(true);
          return;
        }

        // Fetch enrolled students
        await fetchStudents();
      } catch (err: any) {
        console.error('Error fetching program:', err);
        // Check if it's a 403 Forbidden error from backend
        if (err?.response?.status === 403 || (err instanceof Error && err.message.includes('403'))) {
          setForbidden(true);
        } else {
          showError('Error al cargar el programa');
        }
      } finally {
        setIsLoading(false);
      }
    };

    if (user && programId) {
      fetchProgram();
    }
  }, [user, programId, showError]);

  /**
   * Fetch enrolled students.
   */
  const fetchStudents = async () => {
    try {
      setIsLoadingStudents(true);
      const users = await programsApi.getUsersByProgram(programId);
      setStudents(Array.isArray(users) ? users : []);
    } catch (err: any) {
      console.error('Error fetching students:', err);
      // Check if it's a 403 Forbidden error from backend
      if (err?.response?.status === 403) {
        setForbidden(true);
        // Don't show error toast, redirect will handle it
      } else {
        showError('Error al cargar los estudiantes');
      }
    } finally {
      setIsLoadingStudents(false);
    }
  };

  /**
   * Handle opening the Assign User modal.
   */
  const handleOpenAssignModal = () => {
    setAssignUserModalOpen(true);
  };

  /**
   * Handle closing the Assign User modal.
   */
  const handleCloseAssignModal = () => {
    setAssignUserModalOpen(false);
  };

  /**
   * Handle successful user assignment.
   */
  const handleAssignSuccess = () => {
    handleCloseAssignModal();
    showSuccess('Usuario asignado exitosamente al programa');
    fetchStudents();
  };

  /**
   * Handle edit program.
   */
  const handleEdit = () => {
    router.push(`/programs/${programId}/edit`);
  };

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

  // Redirect to 403 page if ownership validation fails
  useEffect(() => {
    if (forbidden) {
      router.push('/403');
    }
  }, [forbidden, router]);

  // Show 403 Forbidden if ownership validation fails
  if (forbidden) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
        <CircularProgress />
      </Box>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!program) {
    return (
      <Alert severity="error">
        Programa no encontrado
      </Alert>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: { xs: 3, sm: 4 } }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => router.push('/programs')}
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
          alignItems: { xs: 'flex-start', sm: 'flex-start' }, 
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
              }}
            >
              {program.name}
            </Typography>
            <Typography 
              variant="body1" 
              color="text.secondary"
              sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
            >
              Gestión de estudiantes y detalles del programa
            </Typography>
          </Box>
          {user?.role === 'ADMIN' && (
            <Button
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={handleEdit}
              sx={{ 
                textTransform: 'none',
                width: { xs: '100%', sm: 'auto' },
              }}
            >
              Editar Programa
            </Button>
          )}
        </Box>
      </Box>

      {/* Content Grid */}
      <Grid container spacing={{ xs: 2, sm: 3 }}>
        {/* Left: Program Details */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
              <Typography 
                variant="h6" 
                gutterBottom 
                sx={{ 
                  fontWeight: 600, 
                  mb: { xs: 2, sm: 3 },
                  fontSize: { xs: '1rem', sm: '1.25rem' },
                }}
              >
                Detalles del Programa
              </Typography>
              
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 1.5, sm: 2 } }}>
                <Box>
                  <Typography 
                    variant="caption" 
                    color="text.secondary"
                    sx={{ fontSize: { xs: '0.6875rem', sm: '0.75rem' } }}
                  >
                    Nombre
                  </Typography>
                  <Typography 
                    variant="body1" 
                    sx={{ 
                      fontWeight: 500,
                      fontSize: { xs: '0.875rem', sm: '1rem' },
                    }}
                  >
                    {program.name}
                  </Typography>
                </Box>

                {program.description && (
                  <Box>
                    <Typography 
                      variant="caption" 
                      color="text.secondary"
                      sx={{ fontSize: { xs: '0.6875rem', sm: '0.75rem' } }}
                    >
                      Descripción
                    </Typography>
                    <Typography 
                      variant="body1"
                      sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                    >
                      {program.description}
                    </Typography>
                  </Box>
                )}

                <Box>
                  <Typography 
                    variant="caption" 
                    color="text.secondary"
                    sx={{ fontSize: { xs: '0.6875rem', sm: '0.75rem' } }}
                  >
                    Estado
                  </Typography>
                  <Box sx={{ mt: 0.5 }}>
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
                </Box>

                <Box>
                  <Typography 
                    variant="caption" 
                    color="text.secondary"
                    sx={{ fontSize: { xs: '0.6875rem', sm: '0.75rem' } }}
                  >
                    Fecha de Inicio
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                    <CalendarIcon sx={{ 
                      fontSize: { xs: 14, sm: 16 }, 
                      color: 'text.secondary' 
                    }} />
                    <Typography 
                      variant="body1"
                      sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                    >
                      {formatDate(program.startDate)}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Right: Enrolled Students */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
              <Box sx={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: { xs: 'flex-start', sm: 'center' }, 
                mb: { xs: 2, sm: 3 },
                flexWrap: 'wrap',
                gap: 1.5,
              }}>
                <Typography 
                  variant="h6" 
                  sx={{ 
                    fontWeight: 600,
                    fontSize: { xs: '1rem', sm: '1.25rem' },
                  }}
                >
                  Estudiantes Inscritos
                </Typography>
                {user?.role === 'ADMIN' && (
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<PersonIcon />}
                    onClick={handleOpenAssignModal}
                    sx={{ 
                      textTransform: 'none',
                      width: { xs: '100%', sm: 'auto' },
                    }}
                  >
                    Inscribir Usuario
                  </Button>
                )}
              </Box>

              <Divider sx={{ mb: 2 }} />

              {/* Students List */}
              {isLoadingStudents ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                  <CircularProgress size={24} />
                </Box>
              ) : students.length === 0 ? (
                <Alert severity="info">
                  No hay estudiantes inscritos en este programa.
                </Alert>
              ) : (
                <List sx={{ py: 0 }}>
                  {students.map((student, index) => (
                    <React.Fragment key={student.id}>
                      <ListItem sx={{ px: { xs: 1, sm: 2 }, py: { xs: 1, sm: 1.5 } }}>
                        <ListItemAvatar>
                          <Avatar 
                            sx={{ 
                              bgcolor: 'primary.main',
                              width: { xs: 32, sm: 40 },
                              height: { xs: 32, sm: 40 },
                              fontSize: { xs: '0.875rem', sm: '1rem' },
                            }}
                          >
                            {student.fullName.charAt(0).toUpperCase()}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={student.fullName}
                          secondary={student.email}
                          primaryTypographyProps={{
                            sx: {
                              fontSize: { xs: '0.875rem', sm: '1rem' },
                              fontWeight: 500,
                            },
                          }}
                          secondaryTypographyProps={{
                            sx: {
                              fontSize: { xs: '0.75rem', sm: '0.875rem' },
                            },
                          }}
                        />
                      </ListItem>
                      {index < students.length - 1 && <Divider variant="inset" component="li" />}
                    </React.Fragment>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Assign User Modal */}
      <AssignUserModal
        open={assignUserModalOpen}
        onClose={handleCloseAssignModal}
        onSuccess={handleAssignSuccess}
        programId={programId}
      />
    </Box>
  );
}

/**
 * Manage Program Page with Route Protection and Layout.
 */
export default function ManageProgramPage() {
  return (
    <ProtectedRoute>
      <PrivateLayout>
        <ManageProgramContent />
      </PrivateLayout>
    </ProtectedRoute>
  );
}

