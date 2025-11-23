"use client";

import { useToast } from "@/contexts/ToastContext";
import { usersApi } from "@/lib/api";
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

/**
 * CreateUserModal Component.
 *
 * Modal dialog for creating a new user (global registration).
 *
 * Features:
 * - Full name input (required)
 * - Email input with format validation (required)
 * - Password input (temporary, can be generated or manual)
 * - Role selector (STUDENT by default)
 * - Form validation
 * - Email uniqueness validation before submit
 * - Success callback on successful creation
 *
 * @param props - Component props
 */
interface CreateUserModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void; // Optional callback after successful creation
}

/**
 * Generate a random password.
 * @param length - Password length (default: 12)
 * @returns Generated password string
 */
const generatePassword = (length: number = 12): string => {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
  let password = "";
  for (let i = 0; i < length; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
};

/**
 * Validate email format.
 * @param email - Email string to validate
 * @returns true if valid, false otherwise
 */
const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export function CreateUserModal({
  open,
  onClose,
  onSuccess,
}: CreateUserModalProps) {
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

  /**
   * Generate a random password and set it.
   */
  const handleGeneratePassword = () => {
    const generated = generatePassword(12);
    setPassword(generated);
    setErrors((prev) => ({ ...prev, password: undefined }));
  };

  /**
   * Validate form fields.
   * @returns true if valid, false otherwise
   */
  const validateForm = (): boolean => {
    const newErrors: typeof errors = {};

    if (!fullName.trim()) {
      newErrors.fullName = "El nombre completo es requerido";
    }

    if (!email.trim()) {
      newErrors.email = "El email es requerido";
    } else if (!isValidEmail(email)) {
      newErrors.email = "El formato del email no es válido";
    }

    if (!password.trim()) {
      newErrors.password = "La contraseña es requerida";
    } else if (password.length < 6) {
      newErrors.password = "La contraseña debe tener al menos 6 caracteres";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Handle form submission.
   * Creates a new user.
   */
  const handleSubmit = async () => {
    setSubmitError(null);

    if (!validateForm()) {
      return;
    }

    try {
      setIsSubmitting(true);

      // Create user
      await usersApi.create({
        email: email.trim(),
        fullName: fullName.trim(),
        password,
        role,
      });

      // Show success toast
      showSuccess("Usuario registrado exitosamente");

      // Reset form
      setFullName("");
      setEmail("");
      setPassword("");
      setRole("STUDENT");
      setErrors({});
      setSubmitError(null);

      // Call success callback
      if (onSuccess) {
        onSuccess();
      }

      // Close modal
      onClose();
    } catch (err: any) {
      console.error("Error creating user:", err);

      // Handle specific error cases
      if (err?.response?.status === 409) {
        setErrors((prev) => ({
          ...prev,
          email: "Este email ya está registrado",
        }));
        setSubmitError("Este email ya está registrado en el sistema.");
        showError("Este email ya está registrado");
      } else if (err?.response?.status === 403) {
        setSubmitError(
          "No tienes permisos para crear usuarios. Solo los administradores pueden crear usuarios."
        );
        showError("No tienes permisos para crear usuarios");
      } else {
        const errorMessage =
          err?.response?.data?.message ||
          "Error al registrar el usuario. Por favor, intenta nuevamente.";
        setSubmitError(errorMessage);
        showError(errorMessage);
      }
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
      setFullName("");
      setEmail("");
      setPassword("");
      setRole("STUDENT");
      setErrors({});
      setSubmitError(null);
      setShowPassword(false);
      onClose();
    }
  };

  /**
   * Reset form when modal opens.
   */
  useEffect(() => {
    if (open) {
      // Optionally generate a password when modal opens
      // handleGeneratePassword();
    }
  }, [open]);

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
        Registrar Nuevo Usuario
      </DialogTitle>

      <DialogContent sx={{ px: { xs: 2, sm: 3 } }}>
        <Box sx={{ pt: { xs: 1, sm: 2 }, display: "flex", flexDirection: "column", gap: 2 }}>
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
            Complete el formulario para registrar un nuevo usuario en la plataforma.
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
              label="Contraseña Temporal"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrors((prev) => ({ ...prev, password: undefined }));
              }}
              error={!!errors.password}
              helperText={
                errors.password ||
                "La contraseña debe tener al menos 6 caracteres"
              }
              disabled={isSubmitting}
              required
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
              onChange={(e) =>
                setRole(e.target.value as "ADMIN" | "STUDENT")
              }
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
          {isSubmitting ? "Registrando..." : "Registrar Usuario"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

