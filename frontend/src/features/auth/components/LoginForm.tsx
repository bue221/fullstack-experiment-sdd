"use client";

import { Loading } from "@/components";
import { useAuth } from "@/contexts/AuthContext";
import { getErrorMessage } from "@/lib/api/index";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email("Por favor ingrese un email válido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
});

type LoginFormSchema = z.infer<typeof loginSchema>;

export function LoginForm() {
  const router = useRouter();
  const { login, isAuthenticated, isLoading: authLoading } = useAuth();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormSchema>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      router.push("/dashboard");
    }
  }, [isAuthenticated, authLoading, router]);

  const onSubmit = async (data: LoginFormSchema) => {
    try {
      setSubmitError(null);
      setIsSubmitting(true);

      await login(data.email, data.password);

      router.push("/dashboard");
    } catch (error) {
      const errorMessage = getErrorMessage(error);
      setSubmitError(
        errorMessage ||
          "Error al iniciar sesión. Por favor, verifica tus credenciales."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading) {
    return <Loading message="Verificando autenticación..." fullScreen />;
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #6d6d6d 0%, #000000 100%)",
        px: { xs: 1.5, sm: 2 },
        py: { xs: 3, sm: 4 },
      }}
    >
      <Container maxWidth="sm" sx={{ width: "100%" }}>
        <Paper
          elevation={8}
          sx={{
            p: { xs: 2.5, sm: 4 },
            borderRadius: 2,
            maxWidth: { xs: "100%", sm: 400 },
            mx: "auto",
            width: "100%",
          }}
        >
          <Typography
            variant="h4"
            component="h1"
            gutterBottom
            sx={{
              fontWeight: 700,
              mb: { xs: 2, sm: 3 },
              textAlign: "center",
              color: "text.primary",
              fontSize: { xs: "1.5rem", sm: "2rem" },
            }}
          >
            Iniciar Sesión
          </Typography>

          <form onSubmit={handleSubmit(onSubmit)}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: { xs: 2, sm: 3 },
              }}
            >
              <TextField
                label="Email"
                type="email"
                {...register("email")}
                error={!!errors.email}
                helperText={errors.email?.message}
                fullWidth
                required
                disabled={isSubmitting}
                autoComplete="email"
                sx={{
                  "& .MuiInputBase-root": {
                    fontSize: { xs: "0.875rem", sm: "1rem" },
                  },
                }}
              />

              <TextField
                label="Contraseña"
                type="password"
                {...register("password")}
                error={!!errors.password}
                helperText={errors.password?.message}
                fullWidth
                required
                disabled={isSubmitting}
                autoComplete="current-password"
                sx={{
                  "& .MuiInputBase-root": {
                    fontSize: { xs: "0.875rem", sm: "1rem" },
                  },
                }}
              />

              {submitError && (
                <Alert severity="error" sx={{ mt: 1 }}>
                  {submitError}
                </Alert>
              )}

              <Button
                type="submit"
                variant="contained"
                fullWidth
                size="large"
                disabled={isSubmitting}
                sx={{
                  mt: { xs: 1.5, sm: 2 },
                  textTransform: "none",
                  py: { xs: 1.25, sm: 1.5 },
                  fontSize: { xs: "0.875rem", sm: "1rem" },
                }}
              >
                {isSubmitting ? (
                  <CircularProgress size={24} />
                ) : (
                  "Iniciar Sesión"
                )}
              </Button>
            </Box>
          </form>

          <Box
            sx={{
              mt: { xs: 3, sm: 4 },
              p: { xs: 1.5, sm: 2 },
              bgcolor: "grey.100",
              borderRadius: 1,
            }}
          >
            <Typography
              variant="caption"
              component="p"
              sx={{ fontWeight: 600, display: "block", mb: 1 }}
            >
              Credenciales de Prueba:
            </Typography>
            <Typography variant="caption" component="p" color="text.secondary">
              Admin: admin@example.com / password123
            </Typography>
            <Typography variant="caption" component="p" color="text.secondary">
              Estudiante: student@example.com / password123
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
