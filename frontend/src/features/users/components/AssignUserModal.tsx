"use client";

import { useToast } from "@/contexts/ToastContext";
import { searchUsers } from "../api/users.service";
import { enrollUser } from "@/features/programs/api/programs.service";
import { User } from "@/types";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useState, useCallback } from "react";

/**
 * AssignUserModal Component Props.
 */
interface AssignUserModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  programId: number | null;
  onCreateUser?: () => void;
}

/**
 * AssignUserModal Component.
 *
 * Modal dialog for enrolling a user to a program (course).
 *
 * Features:
 * - Async search using Autocomplete with debounce (300ms)
 * - Searches users by email or name
 * - Validates user selection
 * - Enrolls user to program via API
 * - Shows loading and error states
 * - Automatic error handling via Toast notifications
 * - Success callback on successful enrollment
 * - Option to create new user if not found
 */
export function AssignUserModal({
  open,
  onClose,
  onSuccess,
  programId,
  onCreateUser,
}: AssignUserModalProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [searchInput, setSearchInput] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { showSuccess, showError } = useToast();

  /**
   * Search users with debounce (300ms).
   * Uses searchUsers API which searches both email and name.
   */
  const searchUsersDebounced = useCallback(async (query: string) => {
    if (!query || query.trim().length < 2) {
      setUsers([]);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const usersData = await searchUsers(query.trim(), 10);
      setUsers(Array.isArray(usersData) ? usersData : []);
    } catch (err: any) {
      // Check if it's a 403 Forbidden error
      if (err?.response?.status === 403) {
        setError(
          "No tienes permisos para buscar usuarios. Solo puedes asignar usuarios a tus propios programas."
        );
      } else {
        setError(
          "Error al buscar usuarios. Por favor, verifica tu conexión e intenta nuevamente."
        );
      }
      console.error("Error searching users:", err);
      setUsers([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Debounced search effect (300ms).
   */
  useEffect(() => {
    if (!open || !programId) {
      return;
    }

    // Reset when modal closes
    if (!open) {
      setSelectedUser(null);
      setUsers([]);
      setSearchInput("");
      setError(null);
      return;
    }

    // Debounce search with 300ms delay
    const timeoutId = setTimeout(() => {
      if (searchInput.trim().length >= 2) {
        searchUsersDebounced(searchInput);
      } else {
        setUsers([]);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [open, programId, searchInput, searchUsersDebounced]);

  /**
   * Handle form submission.
   * Enrolls selected user to the program.
   */
  const handleSubmit = async () => {
    if (!selectedUser || !programId) {
      setError("Por favor, seleccione un usuario");
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      await enrollUser(programId, selectedUser.id);

      // Show success toast
      showSuccess("Usuario matriculado exitosamente al programa");

      // Reset form
      setSelectedUser(null);
      setSearchInput("");
      setUsers([]);

      // Call success callback
      onSuccess();
    } catch (err: any) {
      // Check if it's a 403 Forbidden error
      if (err?.response?.status === 403) {
        setError(
          "No tienes permisos para asignar usuarios a este programa. Solo puedes gestionar los programas que has creado."
        );
        showError("No tienes permisos para asignar usuarios a este programa.");
      } else if (err?.response?.status === 409) {
        setError("El usuario ya está matriculado en este programa.");
        showError("El usuario ya está matriculado en este programa.");
      } else {
        setError(
          "Error al matricular el usuario al programa. Por favor, intenta nuevamente."
        );
      }
      console.error("Error enrolling user:", err);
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
      setSelectedUser(null);
      setSearchInput("");
      setUsers([]);
      setError(null);
      onClose();
    }
  };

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
          width: { xs: "calc(100% - 32px)", sm: "auto" },
          maxWidth: { xs: "calc(100% - 32px)", sm: "600px" },
        },
      }}
    >
      <DialogTitle
        sx={{
          fontSize: { xs: "1.125rem", sm: "1.25rem" },
          pb: { xs: 1, sm: 2 },
        }}
      >
        Matricular Estudiante
      </DialogTitle>

      <DialogContent sx={{ px: { xs: 2, sm: 3 } }}>
        <Box sx={{ pt: { xs: 1, sm: 2 } }}>
          {error && !isSubmitting && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mb: { xs: 2, sm: 3 },
              fontSize: { xs: "0.8125rem", sm: "0.875rem" },
            }}
          >
            Busque un usuario por email o nombre para matricularlo en este curso.
          </Typography>

          <Autocomplete
            fullWidth
            options={users}
            getOptionLabel={(option) =>
              typeof option === "string"
                ? option
                : `${option.fullName} (${option.email})`
            }
            isOptionEqualToValue={(option, value) => option.id === value.id}
            value={selectedUser}
            onChange={(_, newValue) => {
              setSelectedUser(newValue);
              setError(null);
            }}
            inputValue={searchInput}
            onInputChange={(_, newInputValue) => {
              setSearchInput(newInputValue);
            }}
            loading={isLoading}
            disabled={isSubmitting}
            filterOptions={(x) => x} // Disable client-side filtering, we use server-side
            noOptionsText={
              searchInput.trim().length < 2
                ? "Ingrese al menos 2 caracteres para buscar"
                : isLoading
                ? "Buscando..."
                : "No se encontraron usuarios"
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label="Buscar usuario"
                placeholder="email o nombre"
                helperText={
                  searchInput.trim().length < 2
                    ? "Ingrese al menos 2 caracteres para buscar"
                    : undefined
                }
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {isLoading ? (
                        <CircularProgress color="inherit" size={20} />
                      ) : null}
                      {params.InputProps.endAdornment}
                    </>
                  ),
                }}
                sx={{
                  "& .MuiInputBase-root": {
                    fontSize: { xs: "0.875rem", sm: "1rem" },
                  },
                }}
              />
            )}
            renderOption={(props, option) => (
              <Box component="li" {...props} key={option.id}>
                <Box>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {option.fullName}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ fontSize: "0.8125rem" }}
                  >
                    {option.email} - {option.role}
                  </Typography>
                </Box>
              </Box>
            )}
            sx={{ mb: 2 }}
          />

          {searchInput.trim().length >= 2 &&
            users.length === 0 &&
            !isLoading &&
            !error && (
              <Alert severity="info" sx={{ mb: 2 }}>
                No se encontraron usuarios con ese criterio de búsqueda.{" "}
                {onCreateUser && (
                  <>
                    ¿No existe?{" "}
                    <Button
                      size="small"
                      onClick={() => {
                        handleClose();
                        onCreateUser();
                      }}
                      sx={{ textTransform: "none", p: 0, minWidth: "auto" }}
                    >
                      Crear nuevo usuario
                    </Button>
                  </>
                )}
              </Alert>
            )}
        </Box>
      </DialogContent>

      <DialogActions
        sx={{
          px: { xs: 2, sm: 3 },
          pb: { xs: 2, sm: 3 },
          flexDirection: { xs: "column-reverse", sm: "row" },
          gap: { xs: 1, sm: 0 },
        }}
      >
        <Button
          onClick={handleClose}
          disabled={isSubmitting}
          color="inherit"
          fullWidth={false}
          sx={{
            width: { xs: "100%", sm: "auto" },
            order: { xs: 2, sm: 1 },
            textTransform: "none",
          }}
        >
          Cancelar
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={
            !selectedUser ||
            isSubmitting ||
            isLoading ||
            searchInput.trim().length < 2
          }
          variant="contained"
          startIcon={isSubmitting ? <CircularProgress size={16} /> : null}
          fullWidth={false}
          sx={{
            width: { xs: "100%", sm: "auto" },
            order: { xs: 1, sm: 2 },
            textTransform: "none",
          }}
        >
          {isSubmitting ? "Matriculando..." : "Matricular"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

