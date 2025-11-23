'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Box,
  Typography,
  TextField,
  Button,
  MenuItem,
  Card,
  CardContent,
  Alert,
  CircularProgress,
} from '@mui/material';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { PrivateLayout } from '@/components/PrivateLayout';
import { programsApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';

/**
 * Program update form validation schema.
 */
const updateProgramSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido').min(3, 'El nombre debe tener al menos 3 caracteres'),
  description: z.string().optional(),
  startDate: z.string().min(1, 'La fecha de inicio es requerida').refine(
    (date) => {
      const selectedDate = new Date(date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      selectedDate.setHours(0, 0, 0, 0);
      return selectedDate > today;
    },
    {
      message: 'La fecha de inicio debe ser mayor que la fecha actual',
    }
  ),
  status: z.enum(['ACTIVE', 'INACTIVE', 'ARCHIVED']).optional(),
});

type UpdateProgramFormData = z.infer<typeof updateProgramSchema>;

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
 * Edit Program Page Component.
 * 
 * Features:
 * - Form validation with react-hook-form and Zod
 * - Ownership validation: Shows 403 if ownerId !== currentUser.id
 * - Pre-loads program data
 * - Redirects to program detail after successful update
 */
function EditProgramContent() {
  const router = useRouter();
  const params = useParams();
  const programId = parseInt(params.id as string, 10);
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const [program, setProgram] = useState<Program | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [forbidden, setForbidden] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<UpdateProgramFormData>({
    resolver: zodResolver(updateProgramSchema),
  });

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

        // Validate ownership: If another admin tries to access via direct URL, show 403
        if (user?.role === 'ADMIN' && programData.ownerId !== user.id) {
          setForbidden(true);
          return;
        }

        // Pre-fill form with program data
        const startDate = new Date(programData.startDate).toISOString().split('T')[0];
        reset({
          name: programData.name,
          description: programData.description || '',
          startDate: startDate,
          status: programData.status,
        });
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
  }, [user, programId, reset, showError]);

  /**
   * Handle form submission.
   */
  const onSubmit = async (data: UpdateProgramFormData) => {
    try {
      setIsSubmitting(true);

      // Format date for API
      const programData = {
        name: data.name,
        description: data.description || undefined,
        startDate: new Date(data.startDate).toISOString(),
        status: data.status || 'ACTIVE',
      };

      await programsApi.update(programId, programData);
      showSuccess('Programa actualizado exitosamente');
      
      // Redirect to program detail page
      router.push(`/programs/${programId}/manage`);
    } catch (err: any) {
      // Check if it's a 403 Forbidden error from backend
      if (err?.response?.status === 403) {
        setForbidden(true);
        // Don't show error toast, redirect will handle it
      } else {
        const errorMessage = err instanceof Error ? err.message : 'Error al actualizar el programa';
        showError(errorMessage);
        console.error('Error updating program:', err);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Handle cancel/back.
   */
  const handleCancel = () => {
    router.back();
  };

  // Check if user is ADMIN
  if (user?.role !== 'ADMIN') {
    return (
      <Alert severity="error">
        No tienes permisos para editar programas. Solo los administradores pueden realizar esta acción.
      </Alert>
    );
  }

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

  // Get minimum date (tomorrow)
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: { xs: 3, sm: 4 } }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={handleCancel}
          sx={{ 
            mb: { xs: 1.5, sm: 2 }, 
            textTransform: 'none',
            fontSize: { xs: '0.875rem', sm: '1rem' },
          }}
        >
          Volver
        </Button>
        <Typography 
          variant="h4" 
          component="h1" 
          gutterBottom 
          sx={{ 
            fontWeight: 600,
            fontSize: { xs: '1.5rem', sm: '2rem' },
          }}
        >
          Editar Programa
        </Typography>
        <Typography 
          variant="body1" 
          color="text.secondary"
          sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
        >
          Modifica la información del programa
        </Typography>
      </Box>

      {/* Form Card */}
      <Card>
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>
              {/* Name Field */}
              <TextField
                label="Nombre del Programa"
                {...register('name')}
                error={!!errors.name}
                helperText={errors.name?.message}
                required
                fullWidth
                disabled={isSubmitting}
              />

              {/* Description Field */}
              <TextField
                label="Descripción"
                {...register('description')}
                error={!!errors.description}
                helperText={errors.description?.message}
                multiline
                rows={4}
                fullWidth
                disabled={isSubmitting}
              />

              {/* Start Date Field */}
              <TextField
                label="Fecha de Inicio"
                type="date"
                {...register('startDate')}
                error={!!errors.startDate}
                helperText={errors.startDate?.message || 'La fecha debe ser mayor que la fecha actual'}
                required
                fullWidth
                InputLabelProps={{
                  shrink: true,
                }}
                inputProps={{
                  min: minDate,
                }}
                disabled={isSubmitting}
              />

              {/* Status Field */}
              <TextField
                label="Estado"
                select
                {...register('status')}
                error={!!errors.status}
                helperText={errors.status?.message}
                fullWidth
                disabled={isSubmitting}
              >
                <MenuItem value="ACTIVE">Activo</MenuItem>
                <MenuItem value="INACTIVE">Inactivo</MenuItem>
                <MenuItem value="ARCHIVED">Archivado</MenuItem>
              </TextField>

              {/* Form Actions */}
              <Box sx={{ 
                display: 'flex', 
                gap: { xs: 1.5, sm: 2 }, 
                justifyContent: 'flex-end', 
                mt: { xs: 1.5, sm: 2 },
                flexDirection: { xs: 'column-reverse', sm: 'row' },
              }}>
                <Button
                  variant="outlined"
                  onClick={handleCancel}
                  disabled={isSubmitting}
                  sx={{ 
                    textTransform: 'none',
                    width: { xs: '100%', sm: 'auto' },
                  }}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={isSubmitting}
                  sx={{ 
                    textTransform: 'none',
                    width: { xs: '100%', sm: 'auto' },
                  }}
                >
                  {isSubmitting ? <CircularProgress size={24} /> : 'Guardar Cambios'}
                </Button>
              </Box>
            </Box>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
}

/**
 * Edit Program Page with Route Protection and Layout.
 */
export default function EditProgramPage() {
  return (
    <ProtectedRoute>
      <PrivateLayout>
        <EditProgramContent />
      </PrivateLayout>
    </ProtectedRoute>
  );
}

