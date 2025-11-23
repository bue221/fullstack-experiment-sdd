'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  Box,
  Typography,
  Grid,
  Paper,
  Button,
  Chip,
  CircularProgress,
  Alert,
  Avatar,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Skeleton,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  PersonAdd as PersonAddIcon,
  Edit as EditIcon,
  CalendarToday as CalendarIcon,
  PersonRemove as PersonRemoveIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { PrivateLayout } from '@/components/PrivateLayout';
import { programsApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { AssignUserModal } from '@/components/AssignUserModal';
import { CreateUserModal } from '@/components/CreateUserModal';
import { Program, User } from '@/types';

/**
 * Extended User interface with createdAt for enrollment date.
 */
interface StudentWithEnrollment extends User {
  createdAt?: string;
}

/**
 * Manage Program Page Component.
 * 
 * Features:
 * - Left side: Program details (read-only) with quick edit button
 * - Right side: Students table with enrollment management
 * - "Matricular Estudiante" button opens enrollment modal
 * - Unenroll functionality with confirmation dialog
 * - Empty state when no students enrolled
 * - Ownership validation for ADMIN users
 */
function ManageProgramContent() {
  const router = useRouter();
  const params = useParams();
  const programId = parseInt(params.id as string, 10);
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const [program, setProgram] = useState<Program | null>(null);
  const [students, setStudents] = useState<StudentWithEnrollment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingStudents, setIsLoadingStudents] = useState(false);
  const [assignUserModalOpen, setAssignUserModalOpen] = useState(false);
  const [createUserModalOpen, setCreateUserModalOpen] = useState(false);
  const [unenrollDialogOpen, setUnenrollDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<StudentWithEnrollment | null>(null);
  const [isUnenrolling, setIsUnenrolling] = useState(false);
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
   * Handle opening the enrollment modal.
   */
  const handleOpenAssignModal = () => {
    setAssignUserModalOpen(true);
  };

  /**
   * Handle closing the enrollment modal.
   */
  const handleCloseAssignModal = () => {
    setAssignUserModalOpen(false);
  };

  /**
   * Handle successful user enrollment.
   */
  const handleEnrollSuccess = () => {
    handleCloseAssignModal();
    showSuccess('Usuario matriculado exitosamente al programa');
    fetchStudents();
  };

  /**
   * Handle opening create user modal.
   */
  const handleOpenCreateUserModal = () => {
    setCreateUserModalOpen(true);
  };

  /**
   * Handle closing create user modal.
   */
  const handleCloseCreateUserModal = () => {
    setCreateUserModalOpen(false);
  };

  /**
   * Handle successful user creation.
   * Reopen enrollment modal after user is created.
   */
  const handleCreateUserSuccess = () => {
    handleCloseCreateUserModal();
    showSuccess('Usuario registrado exitosamente');
    // Optionally reopen enrollment modal
    setAssignUserModalOpen(true);
  };

  /**
   * Handle unenroll button click.
   * Opens confirmation dialog.
   */
  const handleUnenrollClick = (student: StudentWithEnrollment) => {
    setSelectedStudent(student);
    setUnenrollDialogOpen(true);
  };

  /**
   * Handle unenroll confirmation.
   * Unenrolls the student from the program.
   */
  const handleUnenrollConfirm = async () => {
    if (!selectedStudent || !programId) {
      return;
    }

    try {
      setIsUnenrolling(true);
      await programsApi.unenrollUser(programId, selectedStudent.id);

      // Show success message
      showSuccess('Estudiante desvinculado exitosamente del programa');

      // Close dialog and reset state
      setUnenrollDialogOpen(false);
      setSelectedStudent(null);

      // Refresh students list
      fetchStudents();
    } catch (err: any) {
      console.error('Error unenrolling user:', err);
      // Check if it's a 403 Forbidden error from backend
      if (err?.response?.status === 403) {
        showError('No tienes permisos para desvincular usuarios de este programa.');
      } else {
        showError('Error al desvincular el estudiante. Por favor, intenta nuevamente.');
      }
    } finally {
      setIsUnenrolling(false);
    }
  };

  /**
   * Handle unenroll dialog close.
   */
  const handleUnenrollDialogClose = () => {
    if (!isUnenrolling) {
      setUnenrollDialogOpen(false);
      setSelectedStudent(null);
    }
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
  const formatDate = (dateString?: string): string => {
    if (!dateString) return 'N/A';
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
              Editar Información
            </Button>
          )}
        </Box>
      </Box>

      {/* Content Grid */}
      <Grid container spacing={{ xs: 2, sm: 3 }}>
        {/* Left: Program Details */}
        {/* @ts-ignore - MUI v7 Grid types issue */}
        <Grid item xs={12} md={4}>
          <Paper elevation={2} sx={{ p: { xs: 2, sm: 3 }, height: '100%' }}>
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
          </Paper>
        </Grid>

        {/* Right: Enrolled Students */}
        {/* @ts-ignore - MUI v7 Grid types issue */}
        <Grid item xs={12} md={8}>
          <Paper elevation={2} sx={{ p: { xs: 2, sm: 3 } }}>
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
                  startIcon={<PersonAddIcon />}
                  onClick={handleOpenAssignModal}
                  sx={{ 
                    textTransform: 'none',
                    width: { xs: '100%', sm: 'auto' },
                  }}
                >
                  Matricular Estudiante
                </Button>
              )}
            </Box>

            {/* Students Table */}
            {isLoadingStudents ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} variant="rectangular" height={60} />
                ))}
              </Box>
            ) : students.length === 0 ? (
              // Empty State
              <Box
                sx={{
                  textAlign: 'center',
                  py: 6,
                  px: 2,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 2,
                }}
              >
                <PersonAddIcon sx={{ fontSize: 64, color: 'text.secondary', opacity: 0.5 }} />
                <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 500 }}>
                  Aún no hay estudiantes inscritos
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 400 }}>
                  Comience a matricular estudiantes para darles acceso al contenido del curso.
                </Typography>
                {user?.role === 'ADMIN' && (
                  <Button
                    variant="contained"
                    startIcon={<PersonAddIcon />}
                    onClick={handleOpenAssignModal}
                    sx={{ mt: 2, textTransform: 'none' }}
                  >
                    Matricular Primer Estudiante
                  </Button>
                )}
              </Box>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, fontWeight: 600 }}>Estudiante</TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, fontWeight: 600 }}>Email</TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, fontWeight: 600 }}>Fecha de Inscripción</TableCell>
                      {user?.role === 'ADMIN' && (
                        <TableCell align="right" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, fontWeight: 600 }}>Acciones</TableCell>
                      )}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {students.map((student) => (
                      <TableRow key={student.id} hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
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
                            <Typography
                              variant="body2"
                              sx={{
                                fontWeight: 500,
                                fontSize: { xs: '0.875rem', sm: '1rem' },
                              }}
                            >
                              {student.fullName}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem' } }}>
                          {student.email}
                        </TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem' } }}>
                          {formatDate(student.createdAt)}
                        </TableCell>
                        {user?.role === 'ADMIN' && (
                          <TableCell align="right">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleUnenrollClick(student)}
                              title="Desvincular estudiante"
                              sx={{
                                '&:hover': {
                                  bgcolor: 'error.light',
                                  color: 'error.contrastText',
                                },
                              }}
                            >
                              <PersonRemoveIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Enrollment Modal */}
      <AssignUserModal
        open={assignUserModalOpen}
        onClose={handleCloseAssignModal}
        onSuccess={handleEnrollSuccess}
        programId={programId}
        onCreateUser={handleOpenCreateUserModal}
      />

      {/* Create User Modal */}
      <CreateUserModal
        open={createUserModalOpen}
        onClose={handleCloseCreateUserModal}
        onSuccess={handleCreateUserSuccess}
      />

      {/* Unenroll Confirmation Dialog */}
      <Dialog
        open={unenrollDialogOpen}
        onClose={handleUnenrollDialogClose}
        disableEscapeKeyDown={isUnenrolling}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <WarningIcon color="error" />
          Confirmar Desvinculación
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            ¿Está seguro que desea desvincular a <strong>{selectedStudent?.fullName}</strong> (
            {selectedStudent?.email}) de este programa?
            <br />
            <br />
            El usuario perderá el acceso al contenido del curso, pero seguirá existiendo en el sistema.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={handleUnenrollDialogClose}
            disabled={isUnenrolling}
            color="inherit"
            sx={{ textTransform: 'none' }}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleUnenrollConfirm}
            disabled={isUnenrolling}
            color="error"
            variant="contained"
            startIcon={isUnenrolling ? <CircularProgress size={16} /> : <PersonRemoveIcon />}
            sx={{ textTransform: 'none' }}
          >
            {isUnenrolling ? 'Desvinculando...' : 'Desvincular'}
          </Button>
        </DialogActions>
      </Dialog>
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
