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
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { showSuccess, showError } = useToast();

  /**
   * Fetch users when modal opens.
   * Only ADMIN users can see all users list.
   */
  useEffect(() => {
    if (open && programId) {
      const fetchUsers = async () => {
        try {
          setIsLoading(true);
          setError(null);
          const response = await usersApi.getAll();
          // Handle paginated response
          const usersData = response.items || response.data || response || [];
          setUsers(Array.isArray(usersData) ? usersData : []);
        } catch (err) {
          // Error is already handled by apiClient interceptor (Toast notification)
          setError('Error al cargar los usuarios');
          console.error('Error fetching users:', err);
        } finally {
          setIsLoading(false);
        }
      };

      fetchUsers();
    } else {
      // Reset state when modal closes
      setSelectedUserId('');
      setUsers([]);
      setError(null);
    }
  }, [open, programId]);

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
    } catch (err) {
      // Error is already handled by apiClient interceptor (Toast notification)
      setError('Error al asignar el usuario al programa');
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
    >
      <DialogTitle>
        Asignar Usuario al Curso
      </DialogTitle>
      
      <DialogContent>
        <Box sx={{ pt: 2 }}>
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
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Seleccione un usuario de la lista para asignarlo a este curso.
              </Typography>

              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel id="user-select-label">Usuario</InputLabel>
                <Select
                  labelId="user-select-label"
                  id="user-select"
                  value={selectedUserId}
                  label="Usuario"
                  onChange={(e) => setSelectedUserId(e.target.value as number | '')}
                  disabled={isSubmitting}
                >
                  {availableUsers.length === 0 ? (
                    <MenuItem disabled value="">
                      No hay usuarios disponibles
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

              {availableUsers.length === 0 && !isLoading && (
                <Alert severity="info">
                  No hay usuarios disponibles para asignar.
                </Alert>
              )}
            </>
          )}
        </Box>
      </DialogContent>

      <DialogActions>
        <Button
          onClick={handleClose}
          disabled={isSubmitting}
          color="inherit"
        >
          Cancelar
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={!selectedUserId || isSubmitting || isLoading}
          variant="contained"
          startIcon={isSubmitting ? <CircularProgress size={16} /> : null}
        >
          {isSubmitting ? 'Asignando...' : 'Asignar'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

