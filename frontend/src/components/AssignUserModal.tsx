'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  CircularProgress,
  Alert,
  MenuItem,
  Typography,
  FormControl,
  InputLabel,
  Select,
} from '@mui/material';
import { usersApi, programsApi } from '@/lib/api';
import { useToast } from '@/contexts/ToastContext';

/**
 * User interface.
 */
interface User {
  id: number;
  email: string;
  fullName: string;
  role: 'ADMIN' | 'STUDENT';
  programId?: number | null;
}

/**
 * AssignUserModal Component.
 * 
 * Modal dialog for assigning a user to a program (course).
 * 
 * Features:
 * - Lists available users
 * - Allows selecting a user from dropdown
 * - Validates user selection
 * - Enrolls user to program via API
 * - Shows loading and error states
 * - Automatic error handling via Toast notifications
 * - Success callback on successful assignment
 * 
 * @param props - Component props
 */
interface AssignUserModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  programId: number | null;
}

export function AssignUserModal({ open, onClose, onSuccess, programId }: AssignUserModalProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<number | ''>('');
  const [searchEmail, setSearchEmail] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { showSuccess, showError } = useToast();

  /**
   * Search users by email when searchEmail changes.
   * Uses debounce to avoid too many API calls.
   */
  useEffect(() => {
    if (!open || !programId) {
      return;
    }

    // Reset when modal closes
    if (!open) {
      setSelectedUserId('');
      setUsers([]);
      setSearchEmail('');
      setError(null);
      return;
    }

    // Debounce search
    const timeoutId = setTimeout(() => {
      if (searchEmail.trim().length >= 2) {
        const searchUsers = async () => {
          try {
            setIsLoading(true);
            setError(null);
            const usersData = await usersApi.searchByEmail(searchEmail.trim());
            setUsers(Array.isArray(usersData) ? usersData : []);
          } catch (err: any) {
            // Check if it's a 403 Forbidden error
            if (err?.response?.status === 403) {
              setError('No tienes permisos para buscar usuarios. Solo puedes asignar usuarios a tus propios programas. El programa debe ser de tu propiedad.');
            } else {
              setError('Error al buscar usuarios. Por favor, verifica tu conexión e intenta nuevamente.');
            }
            console.error('Error searching users:', err);
          } finally {
            setIsLoading(false);
          }
        };

        searchUsers();
      } else if (searchEmail.trim().length === 0) {
        // Clear results when search is empty
        setUsers([]);
      }
    }, 500); // 500ms debounce

    return () => clearTimeout(timeoutId);
  }, [open, programId, searchEmail]);

  /**
   * Handle form submission.
   * Enrolls selected user to the program.
   */
  const handleSubmit = async () => {
    if (!selectedUserId || !programId) {
      setError('Por favor, seleccione un usuario');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      await programsApi.enrollUser(programId, selectedUserId as number);

      // Show success toast
      showSuccess('Usuario asignado exitosamente al programa');
      
      // Call success callback
      onSuccess();
    } catch (err: any) {
      // Check if it's a 403 Forbidden error
      if (err?.response?.status === 403) {
        setError('No tienes permisos para asignar usuarios a este programa. Solo puedes gestionar los programas que has creado.');
        showError('No tienes permisos para asignar usuarios a este programa.');
      } else {
        // Error is already handled by apiClient interceptor (Toast notification)
        setError('Error al asignar el usuario al programa. Por favor, intenta nuevamente.');
      }
      console.error('Error enrolling user:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Handle modal close.
   * Resets form state.
   */
  const handleClose = () => {
    if (!isSubmitting) {
      setSelectedUserId('');
      setSearchEmail('');
      setUsers([]);
      setError(null);
      onClose();
    }
  };

  /**
   * Filter users that are not already enrolled in this program.
   * For simplicity, we show all users - the API will handle conflicts.
   */
  const availableUsers = users.filter((user) => {
    // Optionally filter users already enrolled in this program
    // For now, show all users - API will handle duplicate enrollment
    return true;
  });

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      disableEscapeKeyDown={isSubmitting}
      PaperProps={{
        sx: {
          m: { xs: 2, sm: 3 },
          width: { xs: 'calc(100% - 32px)', sm: 'auto' },
          maxWidth: { xs: 'calc(100% - 32px)', sm: '600px' },
        },
      }}
    >
      <DialogTitle sx={{ fontSize: { xs: '1.125rem', sm: '1.25rem' }, pb: { xs: 1, sm: 2 } }}>
        Asignar Usuario al Curso
      </DialogTitle>
      
      <DialogContent sx={{ px: { xs: 2, sm: 3 } }}>
        <Box sx={{ pt: { xs: 1, sm: 2 } }}>
          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : error && !isSubmitting ? (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          ) : (
            <>
              <Typography 
                variant="body2" 
                color="text.secondary" 
                sx={{ 
                  mb: { xs: 2, sm: 3 },
                  fontSize: { xs: '0.8125rem', sm: '0.875rem' },
                }}
              >
                Busque un usuario por email para asignarlo a este curso.
              </Typography>

              <TextField
                fullWidth
                label="Buscar por email"
                value={searchEmail}
                onChange={(e) => setSearchEmail(e.target.value)}
                placeholder="ejemplo@email.com"
                disabled={isSubmitting}
                sx={{ 
                  mb: 2,
                  '& .MuiInputBase-root': {
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                  },
                }}
                helperText="Ingrese al menos 2 caracteres para buscar"
              />

              {searchEmail.trim().length >= 2 && (
                <FormControl fullWidth sx={{ mb: 2 }}>
                  <InputLabel id="user-select-label">Usuario</InputLabel>
                  <Select
                    labelId="user-select-label"
                    id="user-select"
                    value={selectedUserId}
                    label="Usuario"
                    onChange={(e) => setSelectedUserId(e.target.value as number | '')}
                    disabled={isSubmitting || isLoading}
                  >
                    {availableUsers.length === 0 ? (
                      <MenuItem disabled value="">
                        {isLoading ? 'Buscando...' : 'No se encontraron usuarios'}
                      </MenuItem>
                    ) : (
                      availableUsers.map((user) => (
                        <MenuItem key={user.id} value={user.id}>
                          {user.fullName} ({user.email}) - {user.role}
                        </MenuItem>
                      ))
                    )}
                  </Select>
                </FormControl>
              )}

              {searchEmail.trim().length < 2 && (
                <Alert severity="info">
                  Ingrese al menos 2 caracteres en el campo de búsqueda para encontrar usuarios.
                </Alert>
              )}

              {searchEmail.trim().length >= 2 && availableUsers.length === 0 && !isLoading && (
                <Alert severity="info">
                  No se encontraron usuarios con ese email.
                </Alert>
              )}
            </>
          )}
        </Box>
      </DialogContent>

      <DialogActions sx={{ 
        px: { xs: 2, sm: 3 }, 
        pb: { xs: 2, sm: 3 },
        flexDirection: { xs: 'column-reverse', sm: 'row' },
        gap: { xs: 1, sm: 0 },
      }}>
        <Button
          onClick={handleClose}
          disabled={isSubmitting}
          color="inherit"
          fullWidth={false}
          sx={{ 
            width: { xs: '100%', sm: 'auto' },
            order: { xs: 2, sm: 1 },
          }}
        >
          Cancelar
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={!selectedUserId || isSubmitting || isLoading || searchEmail.trim().length < 2}
          variant="contained"
          startIcon={isSubmitting ? <CircularProgress size={16} /> : null}
          fullWidth={false}
          sx={{ 
            width: { xs: '100%', sm: 'auto' },
            order: { xs: 1, sm: 2 },
          }}
        >
          {isSubmitting ? 'Asignando...' : 'Asignar'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

