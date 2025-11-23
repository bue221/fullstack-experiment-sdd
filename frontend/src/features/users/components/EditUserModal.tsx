"use client";

import { useToast } from "@/contexts/ToastContext";
import { updateUser } from "../api/users.service";
import { isValidEmail, validatePassword, validateRequired, generatePassword } from "@/utils";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormHelperText,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import {
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  Refresh as RefreshIcon,
} from "@mui/icons-material";
import { useState, useEffect } from "react";
import type { User, UpdateUserData } from "../types";

interface EditUserModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  user: User | null;
}

export function EditUserModal({
  open,
  onClose,
  onSuccess,
  user,
}: EditUserModalProps) {
  const [fullName, setFullName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [role, setRole] = useState<"ADMIN" | "STUDENT">("STUDENT");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errors, setErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
  }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const { showSuccess, showError } = useToast();

  useEffect(() => {
    if (user && open) {
      setFullName(user.fullName || "");
      setEmail(user.email || "");
      setPassword("");
      setRole(user.role || "STUDENT");
      setErrors({});
      setSubmitError(null);
      setShowPassword(false);
    }
  }, [user, open]);

  const handleGeneratePassword = () => {
    const generated = generatePassword(12);
    setPassword(generated);
    setErrors((prev) => ({ ...prev, password: undefined }));
  };

  const validateForm = (): boolean => {
    const newErrors: typeof errors = {};

    const fullNameValidation = validateRequired(fullName, "Nombre completo");
    if (!fullNameValidation.isValid) {
      newErrors.fullName =
        fullNameValidation.error || "El nombre completo es requerido";
    }

    if (!email.trim()) {
      newErrors.email = "El email es requerido";
    } else if (!isValidEmail(email)) {
      newErrors.email = "El formato del email no es válido";
    }

    if (password && password.length > 0) {
      const passwordValidation = validatePassword(password, 6);
      if (!passwordValidation.isValid) {
        newErrors.password =
          passwordValidation.error ||
          "La contraseña debe tener al menos 6 caracteres";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    setSubmitError(null);

    if (!validateForm() || !user) {
      return;
    }

    try {
      setIsSubmitting(true);

      const updateData: UpdateUserData = {
        email: email.trim(),
        fullName: fullName.trim(),
        role,
      };

      if (password && password.length > 0) {
        updateData.password = password;
      }

      await updateUser(user.id, updateData);

      showSuccess("Usuario actualizado exitosamente");

      setPassword("");
      setErrors({});
      setSubmitError(null);

      if (onSuccess) {
        onSuccess();
      }

      onClose();
    } catch (err: any) {
      console.error("Error updating user:", err);

      if (err?.response?.status === 409) {
        setErrors((prev) => ({
          ...prev,
          email: "Este email ya está registrado",
        }));
        setSubmitError("Este email ya está registrado en el sistema.");
        showError("Este email ya está registrado");
      } else if (err?.response?.status === 403) {
        setSubmitError(
          "No tienes permisos para actualizar usuarios. Solo los administradores pueden actualizar usuarios."
        );
        showError("No tienes permisos para actualizar usuarios");
      } else {
        const errorMessage =
          err?.response?.data?.message ||
          "Error al actualizar el usuario. Por favor, intenta nuevamente.";
        setSubmitError(errorMessage);
        showError(errorMessage);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setPassword("");
      setErrors({});
      setSubmitError(null);
      setShowPassword(false);
      onClose();
    }
  };

  if (!user) {
    return null;
  }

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
        Editar Usuario
      </DialogTitle>

      <DialogContent sx={{ px: { xs: 2, sm: 3 } }}>
        <Box
          sx={{
            pt: { xs: 1, sm: 2 },
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          {submitError && (
            <Alert severity="error" sx={{ mb: 1 }}>
              {submitError}
            </Alert>
          )}

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              fontSize: { xs: "0.8125rem", sm: "0.875rem" },
            }}
          >
            Actualice la información del usuario. Deje la contraseña en blanco si no desea cambiarla.
          </Typography>

          <TextField
            fullWidth
            label="Nombre Completo"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              setErrors((prev) => ({ ...prev, fullName: undefined }));
            }}
            error={!!errors.fullName}
            helperText={errors.fullName}
            disabled={isSubmitting}
            required
            sx={{
              "& .MuiInputBase-root": {
                fontSize: { xs: "0.875rem", sm: "1rem" },
              },
            }}
          />

          <TextField
            fullWidth
            label="Email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            error={!!errors.email}
            helperText={errors.email || "Ingrese un email válido"}
            disabled={isSubmitting}
            required
            sx={{
              "& .MuiInputBase-root": {
                fontSize: { xs: "0.875rem", sm: "1rem" },
              },
            }}
          />

          <Box>
            <TextField
              fullWidth
              label="Nueva Contraseña (opcional)"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrors((prev) => ({ ...prev, password: undefined }));
              }}
              error={!!errors.password}
              helperText={
                errors.password ||
                "Deje en blanco si no desea cambiar la contraseña"
              }
              disabled={isSubmitting}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      disabled={isSubmitting}
                      size="small"
                    >
                      {showPassword ? (
                        <VisibilityOffIcon fontSize="small" />
                      ) : (
                        <VisibilityIcon fontSize="small" />
                      )}
                    </IconButton>
                    <IconButton
                      onClick={handleGeneratePassword}
                      edge="end"
                      disabled={isSubmitting}
                      size="small"
                      title="Generar contraseña aleatoria"
                    >
                      <RefreshIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{
                "& .MuiInputBase-root": {
                  fontSize: { xs: "0.875rem", sm: "1rem" },
                },
              }}
            />
            <FormHelperText sx={{ mt: 0.5, fontSize: "0.75rem" }}>
              Use el botón de refrescar para generar una contraseña aleatoria
            </FormHelperText>
          </Box>

          <FormControl fullWidth required>
            <InputLabel id="role-select-label">Rol</InputLabel>
            <Select
              labelId="role-select-label"
              id="role-select"
              value={role}
              label="Rol"
              onChange={(e) => setRole(e.target.value as "ADMIN" | "STUDENT")}
              disabled={isSubmitting}
              sx={{
                fontSize: { xs: "0.875rem", sm: "1rem" },
              }}
            >
              <MenuItem value="STUDENT">Estudiante</MenuItem>
              <MenuItem value="ADMIN">Administrador</MenuItem>
            </Select>
          </FormControl>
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
          disabled={isSubmitting}
          variant="contained"
          startIcon={isSubmitting ? <CircularProgress size={16} /> : null}
          fullWidth={false}
          sx={{
            width: { xs: "100%", sm: "auto" },
            order: { xs: 1, sm: 2 },
            textTransform: "none",
          }}
        >
          {isSubmitting ? "Actualizando..." : "Actualizar Usuario"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

