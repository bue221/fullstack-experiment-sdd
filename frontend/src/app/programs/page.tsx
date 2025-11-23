'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Typography,
  TextField,
  MenuItem,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  IconButton,
  CircularProgress,
  Alert,
  InputAdornment,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  Search as SearchIcon,
  Add as AddIcon,
} from '@mui/icons-material';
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
 * Programs Catalog Page Component.
 * 
 * Features:
 * - Shows only programs where ownerId === currentUser.id (for ADMIN)
 * - Search filter by name
 * - Status filter (ACTIVE/INACTIVE)
 * - Actions: Edit, Delete, View Detail, Manage Students
 */
function ProgramsContent() {
  const router = useRouter();
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const [programs, setPrograms] = useState<Program[]>([]);
  const [filteredPrograms, setFilteredPrograms] = useState<Program[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');

  /**
   * Fetch programs on component mount.
   * Backend automatically filters by ownership, so we just display what we receive.
   */
  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await programsApi.getAll();
        const programsData = response.data || response.items || response || [];
        const allPrograms = Array.isArray(programsData) ? programsData : [];

        // Backend already filters by ownership, so we just use what we receive
        setPrograms(allPrograms);
        setFilteredPrograms(allPrograms);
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

    if (user) {
      fetchPrograms();
    }
  }, [user, showError]);

  /**
   * Apply filters when search query or status filter changes.
   */
  useEffect(() => {
    let filtered = [...programs];

    // Apply search filter
    if (searchQuery.trim()) {
      filtered = filtered.filter((p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter) {
      filtered = filtered.filter((p) => p.status === statusFilter);
    }

    setFilteredPrograms(filtered);
  }, [searchQuery, statusFilter, programs]);

  /**
   * Handle edit program.
   */
  const handleEdit = (id: number) => {
    router.push(`/programs/${id}/edit`);
  };

  /**
   * Handle delete program.
   */
  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`¿Estás seguro de que deseas eliminar el programa "${name}"?`)) {
      return;
    }

    try {
      await programsApi.delete(id);
      showSuccess('Programa eliminado exitosamente');
      // Refresh programs list
      const response = await programsApi.getAll();
      const programsData = response.data || response.items || response || [];
      const allPrograms = Array.isArray(programsData) ? programsData : [];
      // Backend already filters by ownership
      setPrograms(allPrograms);
      setFilteredPrograms(allPrograms);
    } catch (err: any) {
      // Check if it's a 403 Forbidden error
      if (err?.response?.status === 403) {
        showError('No tienes permisos para eliminar este programa. Solo puedes eliminar los programas que has creado.');
        // Refresh programs list to remove the unauthorized program from view
        const response = await programsApi.getAll();
        const programsData = response.data || response.items || response || [];
        const allPrograms = Array.isArray(programsData) ? programsData : [];
        setPrograms(allPrograms);
        setFilteredPrograms(allPrograms);
      } else {
        const errorMessage = err instanceof Error ? err.message : 'Error al eliminar el programa';
        showError(errorMessage);
        console.error('Error deleting program:', err);
      }
    }
  };

  /**
   * Handle view detail.
   */
  const handleViewDetail = (id: number) => {
    router.push(`/programs/${id}/manage`);
  };

  /**
   * Handle create program.
   */
  const handleCreate = () => {
    router.push('/programs/create');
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

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: { xs: 3, sm: 4 }, display: 'flex', justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, flexWrap: 'wrap', gap: 2 }}>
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
            Mis Programas
          </Typography>
          <Typography 
            variant="body1" 
            color="text.secondary"
            sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
          >
            Administra tus programas y cursos
          </Typography>
        </Box>
        {user?.role === 'ADMIN' && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreate}
            sx={{ 
              textTransform: 'none',
              width: { xs: '100%', sm: 'auto' },
            }}
          >
            Crear Programa
          </Button>
        )}
      </Box>

      {/* Filters */}
      <Box sx={{ mb: { xs: 2, sm: 3 }, display: 'flex', gap: { xs: 1.5, sm: 2 }, flexWrap: 'wrap' }}>
        <TextField
          placeholder="Buscar por nombre..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
          sx={{ 
            minWidth: { xs: '100%', sm: 250 }, 
            flexGrow: { xs: 1, sm: 1 },
            '& .MuiInputBase-root': {
              fontSize: { xs: '0.875rem', sm: '1rem' },
            },
          }}
        />
        <TextField
          select
          label="Estado"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          sx={{ 
            minWidth: { xs: '100%', sm: 150 },
            '& .MuiInputBase-root': {
              fontSize: { xs: '0.875rem', sm: '1rem' },
            },
          }}
        >
          <MenuItem value="">Todos</MenuItem>
          <MenuItem value="ACTIVE">Activo</MenuItem>
          <MenuItem value="INACTIVE">Inactivo</MenuItem>
          <MenuItem value="ARCHIVED">Archivado</MenuItem>
        </TextField>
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

      {/* Programs Grid */}
      {!isLoading && !error && (
        <>
          {filteredPrograms.length === 0 ? (
            <Alert severity="info">
              {programs.length === 0
                ? 'No tienes programas creados. Crea tu primer programa para comenzar.'
                : 'No se encontraron programas con los filtros aplicados.'}
            </Alert>
          ) : (
            <Grid container spacing={{ xs: 2, sm: 3 }}>
              {filteredPrograms.map((program) => (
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
                        <Typography 
                          variant="h6" 
                          component="h2" 
                          sx={{ 
                            fontWeight: 600, 
                            flex: 1,
                            color: 'text.primary',
                            fontSize: { xs: '1rem', sm: '1.25rem' },
                            minWidth: 0,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {program.name}
                        </Typography>
                        <Chip
                          label={program.status}
                          color={getStatusColor(program.status)}
                          size="small"
                          sx={{ 
                            ml: { xs: 0.5, sm: 1 },
                            fontWeight: 600,
                            fontSize: { xs: '0.6875rem', sm: '0.75rem' },
                            height: { xs: 20, sm: 24 },
                            '& .MuiChip-label': {
                              fontWeight: 600,
                            },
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
                            lineHeight: 1.6,
                            fontSize: { xs: '0.8125rem', sm: '0.875rem' },
                          }}
                        >
                          {program.description}
                        </Typography>
                      )}
                      <Typography 
                        variant="caption" 
                        sx={{ 
                          color: 'text.primary',
                          opacity: 0.7,
                          fontWeight: 500,
                          fontSize: { xs: '0.6875rem', sm: '0.75rem' },
                        }}
                      >
                        Inicio: {formatDate(program.startDate)}
                      </Typography>
                    </CardContent>
                    <CardActions sx={{ 
                      justifyContent: 'flex-end', 
                      gap: { xs: 0.5, sm: 1 }, 
                      p: { xs: 1.5, sm: 2 }, 
                      pt: 0,
                      flexWrap: 'wrap',
                    }}>
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleViewDetail(program.id)}
                        title="Ver detalle"
                        sx={{ 
                          fontSize: { xs: '1.125rem', sm: '1.25rem' },
                        }}
                      >
                        <VisibilityIcon fontSize="inherit" />
                      </IconButton>
                      {user?.role === 'ADMIN' && (
                        <>
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => handleEdit(program.id)}
                            title="Editar"
                            sx={{ 
                              fontSize: { xs: '1.125rem', sm: '1.25rem' },
                            }}
                          >
                            <EditIcon fontSize="inherit" />
                          </IconButton>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDelete(program.id, program.name)}
                            title="Eliminar"
                            sx={{ 
                              fontSize: { xs: '1.125rem', sm: '1.25rem' },
                            }}
                          >
                            <DeleteIcon fontSize="inherit" />
                          </IconButton>
                        </>
                      )}
                    </CardActions>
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
 * Programs Page with Route Protection and Layout.
 */
export default function ProgramsPage() {
  return (
    <ProtectedRoute>
      <PrivateLayout>
        <ProgramsContent />
      </PrivateLayout>
    </ProtectedRoute>
  );
}

