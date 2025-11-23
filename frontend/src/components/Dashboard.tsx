'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Grid,
  Chip,
} from '@mui/material';
import { CalendarToday, Person } from '@mui/icons-material';
import { programsApi } from '@/lib/api';
import { useToast } from '@/contexts/ToastContext';
import { AssignUserModal } from './AssignUserModal';

/**
 * Program interface.
 */
interface Program {
  id: number;
  name: string;
  description?: string;
  startDate: string;
  status: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Dashboard Component.
 * 
 * Displays a list of programs (courses) with the following features:
 * - List of all programs with their details
 * - Status indicators (ACTIVE, INACTIVE, ARCHIVED)
 * - "Asignar Usuario" (Assign User) button for each program
 * - Modal for assigning users to programs
 * - Loading and error states
 * - Automatic error handling via Toast notifications
 * 
 * @param props - Component props (none currently)
 */
export function Dashboard() {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [assignUserModalOpen, setAssignUserModalOpen] = useState<boolean>(false);
  const [selectedProgramId, setSelectedProgramId] = useState<number | null>(null);
  const { showSuccess } = useToast();

  /**
   * Fetch programs on component mount.
   * Handles errors gracefully with Toast notifications.
   */
  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await programsApi.getAll();
        // Handle paginated response
        const programsData = response.data || response.items || response || [];
        setPrograms(Array.isArray(programsData) ? programsData : []);
      } catch (err: any) {
        // Check if it's a 403 Forbidden error
        if (err?.response?.status === 403) {
          setError('No tienes permisos para ver programas. Por favor, contacta al administrador.');
        } else {
          // Error is already handled by apiClient interceptor (Toast notification)
          setError('Error al cargar los programas');
        }
        console.error('Error fetching programs:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPrograms();
  }, []);

  /**
   * Handle opening the Assign User modal.
   * 
   * @param programId - ID of the program to assign user to
   */
  const handleOpenAssignModal = (programId: number) => {
    setSelectedProgramId(programId);
    setAssignUserModalOpen(true);
  };

  /**
   * Handle closing the Assign User modal.
   */
  const handleCloseAssignModal = () => {
    setAssignUserModalOpen(false);
    setSelectedProgramId(null);
  };

  /**
   * Handle successful user assignment.
   * Refreshes the programs list and shows success notification.
   */
  const handleAssignSuccess = () => {
    handleCloseAssignModal();
    showSuccess('Usuario asignado exitosamente al programa');
    // Optionally refresh programs list
    // fetchPrograms();
  };

  /**
   * Get status color for chip.
   * 
   * @param status - Program status
   * @returns Chip color variant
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
   * 
   * @param dateString - ISO date string
   * @returns Formatted date string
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
    <Box sx={{ width: '100%', py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 600 }}>
          Gestión de Cursos
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Administre los cursos y asigne usuarios a cada programa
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
              No hay programas disponibles. Cree un nuevo programa para comenzar.
            </Alert>
          ) : (
            <Grid container spacing={3}>
              {programs.map((program) => (
                <Grid item xs={12} md={6} lg={4} key={program.id}>
                  <Card
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      transition: 'transform 0.2s, box-shadow 0.2s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: 4,
                      },
                    }}
                  >
                    <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                      {/* Program Header */}
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                        <Typography variant="h6" component="h2" sx={{ fontWeight: 600, flex: 1 }}>
                          {program.name}
                        </Typography>
                        <Chip
                          label={program.status}
                          color={getStatusColor(program.status)}
                          size="small"
                          sx={{ ml: 1 }}
                        />
                      </Box>

                      {/* Program Description */}
                      {program.description && (
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, flex: 1 }}>
                          {program.description}
                        </Typography>
                      )}

                      {/* Program Details */}
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <CalendarToday sx={{ fontSize: 16, color: 'text.secondary' }} />
                          <Typography variant="caption" color="text.secondary">
                            {formatDate(program.startDate)}
                          </Typography>
                        </Box>
                      </Box>

                      {/* Assign User Button */}
                      <Button
                        variant="contained"
                        startIcon={<Person />}
                        onClick={() => handleOpenAssignModal(program.id)}
                        fullWidth
                        sx={{ mt: 'auto' }}
                      >
                        Asignar Usuario
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </>
      )}

      {/* Assign User Modal */}
      <AssignUserModal
        open={assignUserModalOpen}
        onClose={handleCloseAssignModal}
        onSuccess={handleAssignSuccess}
        programId={selectedProgramId}
      />
    </Box>
  );
}

