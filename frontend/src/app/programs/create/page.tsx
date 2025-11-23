'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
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
  CircularProgress,
} from '@mui/material';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import { ProtectedLayout } from '@/components/ProtectedLayout';
import { Error } from '@/components/Error';
import { programsApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { ProgramStatus } from '@/types';

/**
 * Program creation form validation schema.
 */
const createProgramSchema = z.object({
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
  status: z.enum(['ACTIVE', 'INACTIVE', 'ARCHIVED'] as [ProgramStatus, ...ProgramStatus[]]).optional(),
});

type CreateProgramFormData = z.infer<typeof createProgramSchema>;

/**
 * Create Program Page Component.
 * 
 * Features:
 * - Form validation with react-hook-form and Zod
 * - Date validation (must be in the future)
 * - Redirects to program detail after successful creation
 */
function CreateProgramContent() {
  const router = useRouter();
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateProgramFormData>({
    resolver: zodResolver(createProgramSchema),
    defaultValues: {
      status: 'ACTIVE',
    },
  });

  /**
   * Handle form submission.
   */
  const onSubmit = async (data: CreateProgramFormData) => {
    try {
      setIsSubmitting(true);

      // Format date for API
      const programData = {
        name: data.name,
        description: data.description || undefined,
        startDate: new Date(data.startDate).toISOString(),
        status: data.status || 'ACTIVE',
      };

      const createdProgram = await programsApi.create(programData);
      showSuccess('Programa creado exitosamente');
      
      // Redirect to program detail page
      router.push(`/programs/${createdProgram.id}/manage`);
    } catch (err: any) {
      // Check if it's a 403 Forbidden error from backend
      if (err?.response?.status === 403) {
        showError('No tienes permisos para crear programas. Solo puedes crear programas como administrador.');
        router.push('/403');
      } else {
        const errorMessage = err instanceof Error ? err.message : 'Error al crear el programa';
        showError(errorMessage);
        console.error('Error creating program:', err);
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
      <Error
        message="No tienes permisos para crear programas. Solo los administradores pueden realizar esta acción."
        title="Acceso Denegado"
        showHomeButton
        homePath="/programs"
        severity="warning"
      />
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
          Crear Nuevo Programa
        </Typography>
        <Typography 
          variant="body1" 
          color="text.secondary"
          sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
        >
          Completa el formulario para crear un nuevo programa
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
                  {isSubmitting ? <CircularProgress size={24} /> : 'Crear Programa'}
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
 * Create Program Page with Route Protection and Layout.
 */
export default function CreateProgramPage() {
  return (
    <ProtectedLayout>
      <CreateProgramContent />
    </ProtectedLayout>
  );
}

