'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Typography,
  TextField,
  MenuItem,
  Grid,
  Card,
  CardContent,
  Chip,
  InputAdornment,
  Pagination,
  Paper,
} from '@mui/material';
import {
  CalendarToday as CalendarIcon,
  School as SchoolIcon,
  Search as SearchIcon,
  FilterList as FilterListIcon,
} from '@mui/icons-material';
import { ProtectedLayout } from '@/components/ProtectedLayout';
import { Loading } from '@/components/Loading';
import { Error } from '@/components/Error';
import { programsApi, normalizeProgramsResponse } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { Program, PaginatedResponse } from '@/types';
import { formatDate, getStatusColor, getStatusLabel } from '@/utils';

/**
 * My Learning Page Component.
 * 
 * Features:
 * - Vista general de cursos disponibles
 * - Buscador con debounce
 * - Paginación
 * - Filtros por estado
 * - Vista de cards mejorada
 */
function MyLearningContent() {
  const router = useRouter();
  const { user } = useAuth();
  const { showError } = useToast();
  
  // State
  const [programs, setPrograms] = useState<Program[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  // Filters and pagination
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalItems, setTotalItems] = useState<number>(0);
  const itemsPerPage = 12;

  // Debounced search query
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState<string>('');

  /**
   * Debounce search query (300ms).
   */
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
      setCurrentPage(1); // Reset to first page when search changes
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  /**
   * Fetch programs when filters or page change.
   * For STUDENT users: fetch their enrolled program using programId.
   * For ADMIN users: fetch all programs they own with filters and pagination.
   */
  const fetchPrograms = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      // For STUDENT users: get their enrolled program
      if (user?.role === 'STUDENT' && user.programId) {
        try {
          const program = await programsApi.getById(user.programId);
          // Filter locally if needed
          let shouldShow = true;
          
          // Apply search filter
          if (debouncedSearchQuery.trim()) {
            const searchLower = debouncedSearchQuery.toLowerCase();
            shouldShow = program.name.toLowerCase().includes(searchLower) ||
                        (program.description?.toLowerCase().includes(searchLower) ?? false);
          }
          
          // Apply status filter
          if (statusFilter && program.status !== statusFilter) {
            shouldShow = false;
          }
          
          if (shouldShow) {
            setPrograms([program]);
            setTotalPages(1);
            setTotalItems(1);
          } else {
            setPrograms([]);
            setTotalPages(1);
            setTotalItems(0);
          }
        } catch (err: unknown) {
          console.error('Error fetching enrolled program:', err);
          const error = err as { response?: { status?: number }; message?: string };
          if (error?.response?.status === 403 || error?.response?.status === 404) {
            setError('No tienes un curso asignado actualmente. Contacta a un administrador para ser asignado a un programa.');
            setPrograms([]);
            setTotalPages(1);
            setTotalItems(0);
          } else {
            let errorMessage = 'Error al cargar tu curso asignado';
            if (err instanceof Error) {
              errorMessage = (err as Error).message;
            } else if (error?.message) {
              errorMessage = error.message;
            }
            setError(errorMessage);
            showError(errorMessage);
          }
        }
        return;
      }

      // For STUDENT users without programId
      if (user?.role === 'STUDENT' && !user.programId) {
        setPrograms([]);
        setTotalPages(1);
        setTotalItems(0);
        setError(null); // Not an error, just no program assigned
        return;
      }

      // For ADMIN users: fetch all programs with filters and pagination
      // Build query parameters
      const params: {
        page?: number;
        limit?: number;
        status?: string;
        name?: string;
      } = {
        page: currentPage,
        limit: itemsPerPage,
      };

      // Add search query if exists
      if (debouncedSearchQuery.trim()) {
        params.name = debouncedSearchQuery.trim();
      }

      // Add status filter if exists
      if (statusFilter) {
        params.status = statusFilter;
      }

      // Fetch programs
      const response = await programsApi.getAll(params);
      
      // Handle paginated or array response
      if (Array.isArray(response)) {
        // Simple array response
        setPrograms(response);
        setTotalPages(1);
        setTotalItems(response.length);
      } else {
        // Paginated response
        const paginatedResponse = response as PaginatedResponse<Program>;
        const programsList = paginatedResponse.data || paginatedResponse.items || [];
        setPrograms(programsList);
        
        if (paginatedResponse.meta) {
          setTotalPages(paginatedResponse.meta.totalPages || 1);
          setTotalItems(paginatedResponse.meta.total || 0);
        } else {
          setTotalPages(1);
          setTotalItems(programsList.length);
        }
      }
    } catch (err: unknown) {
      console.error('Error fetching programs:', err);
      const error = err as { response?: { status?: number }; message?: string };
      // Check if it's a 403 Forbidden error
      if (error?.response?.status === 403) {
        setError('No tienes permisos para ver cursos. Por favor, contacta al administrador.');
      } else {
        let errorMessage = 'Error al cargar los cursos';
        if (err instanceof Error) {
          errorMessage = (err as Error).message;
        } else if (error?.message) {
          errorMessage = error.message;
        }
        setError(errorMessage);
        showError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, debouncedSearchQuery, statusFilter, showError, user]);

  /**
   * Fetch programs when dependencies change.
   */
  useEffect(() => {
    if (user) {
      fetchPrograms();
    }
  }, [user, fetchPrograms]);

  /**
   * Reset to first page when status filter changes.
   */
  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter]);

  /**
   * Handle page change.
   */
  const handlePageChange = (_event: React.ChangeEvent<unknown>, page: number) => {
    setCurrentPage(page);
    // Scroll to top when page changes
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /**
   * Handle program card click.
   */
  const handleProgramClick = (programId: number) => {
    // Navigate to program detail or enrolled program view
    router.push(`/programs/${programId}`);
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
          Cursos Disponibles
        </Typography>
        <Typography 
          variant="body1" 
          color="text.secondary"
          sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
        >
          Explora y encuentra cursos que te interesen
        </Typography>
      </Box>

      {/* Filters Section - Only show for ADMIN users */}
      {user?.role === 'ADMIN' && (
        <Paper 
          elevation={1} 
          sx={{ 
            p: { xs: 2, sm: 3 }, 
            mb: { xs: 2, sm: 3 },
            borderRadius: 2,
          }}
        >
          <Box 
            sx={{ 
              display: 'flex', 
              gap: { xs: 1.5, sm: 2 }, 
              flexWrap: 'wrap',
              alignItems: 'center',
            }}
          >
            {/* Search Input */}
            <TextField
              placeholder="Buscar cursos por nombre..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                ),
              }}
              sx={{ 
                flex: { xs: '1 1 100%', sm: '1 1 auto' },
                minWidth: { xs: '100%', sm: 300 },
                maxWidth: { xs: '100%', sm: 400 },
                '& .MuiInputBase-root': {
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                },
              }}
              size="small"
            />

            {/* Status Filter */}
            <TextField
              select
              label="Estado"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <FilterListIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
              sx={{ 
                minWidth: { xs: '100%', sm: 180 },
                '& .MuiInputBase-root': {
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                },
              }}
              size="small"
            >
              <MenuItem value="">Todos los estados</MenuItem>
              <MenuItem value="ACTIVE">Activo</MenuItem>
              <MenuItem value="INACTIVE">Inactivo</MenuItem>
              <MenuItem value="ARCHIVED">Archivado</MenuItem>
            </TextField>

            {/* Results Count */}
            {!isLoading && (
              <Box sx={{ ml: 'auto', display: { xs: 'none', sm: 'block' } }}>
                <Typography 
                  variant="body2" 
                  color="text.secondary"
                  sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                >
                  {totalItems > 0 ? `${totalItems} curso${totalItems !== 1 ? 's' : ''} encontrado${totalItems !== 1 ? 's' : ''}` : 'Sin resultados'}
                </Typography>
              </Box>
            )}
          </Box>
        </Paper>
      )}

      {/* Loading State */}
      {isLoading && <Loading message="Cargando cursos..." />}

      {/* Error State */}
      {!isLoading && error && (
        <Error
          message={error}
          title="Error al cargar los cursos"
          onRetry={fetchPrograms}
          showHomeButton
          homePath="/my-learning"
        />
      )}

      {/* Programs Grid */}
      {!isLoading && !error && (
        <>
          {programs.length === 0 ? (
            <Paper 
              elevation={1} 
              sx={{ 
                p: { xs: 4, sm: 6 }, 
                textAlign: 'center',
                borderRadius: 2,
              }}
            >
              <SchoolIcon 
                sx={{ 
                  fontSize: 64, 
                  color: 'text.secondary', 
                  opacity: 0.5,
                  mb: 2,
                }} 
              />
              <Typography 
                variant="h6" 
                color="text.secondary" 
                sx={{ fontWeight: 500, mb: 1 }}
              >
                {user?.role === 'STUDENT' && !user.programId
                  ? 'No tienes cursos asignados'
                  : searchQuery || statusFilter
                  ? 'No se encontraron cursos'
                  : 'No hay cursos disponibles'}
              </Typography>
              <Typography 
                variant="body2" 
                color="text.secondary"
                sx={{ maxWidth: 400, mx: 'auto' }}
              >
                {user?.role === 'STUDENT' && !user.programId
                  ? 'Contacta a un administrador para ser asignado a un programa.'
                  : searchQuery || statusFilter
                  ? 'Intenta ajustar los filtros de búsqueda para encontrar más resultados.'
                  : user?.role === 'STUDENT'
                  ? 'Aún no tienes un curso asignado. Contacta a un administrador para ser asignado a un programa.'
                  : 'No hay cursos disponibles en este momento. Vuelve más tarde.'}
              </Typography>
            </Paper>
          ) : (
            <>
              <Grid container spacing={{ xs: 2, sm: 3 }}>
                {programs.map((program) => (
                  // @ts-ignore - MUI v7 Grid types issue
                  <Grid item xs={12} sm={6} md={4} key={program.id}>
                    <Card
                      onClick={() => handleProgramClick(program.id)}
                      sx={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        cursor: 'pointer',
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
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                              }}
                            >
                              {program.name}
                            </Typography>
                          </Box>
                          <Chip
                            label={getStatusLabel(program.status)}
                            color={getStatusColor(program.status)}
                            size="small"
                            sx={{ 
                              fontSize: { xs: '0.6875rem', sm: '0.75rem' },
                              height: { xs: 20, sm: 24 },
                              fontWeight: 500,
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
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              display: '-webkit-box',
                              WebkitLineClamp: 3,
                              WebkitBoxOrient: 'vertical',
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

              {/* Pagination - Only show for ADMIN users with multiple pages */}
              {user?.role === 'ADMIN' && totalPages > 1 && (
                <Box 
                  sx={{ 
                    display: 'flex', 
                    justifyContent: 'center', 
                    mt: { xs: 3, sm: 4 },
                  }}
                >
                  <Pagination
                    count={totalPages}
                    page={currentPage}
                    onChange={handlePageChange}
                    color="primary"
                    size="large"
                    showFirstButton
                    showLastButton
                    sx={{
                      '& .MuiPaginationItem-root': {
                        fontSize: { xs: '0.875rem', sm: '1rem' },
                      },
                    }}
                  />
                </Box>
              )}
            </>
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
    <ProtectedLayout>
      <MyLearningContent />
    </ProtectedLayout>
  );
}
