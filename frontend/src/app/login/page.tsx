'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  Container,
} from '@mui/material';
import { useAuth } from '@/contexts/AuthContext';
import { getErrorMessage } from '@/lib/api';

/**
 * Login form validation schema using Zod.
 */
const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

/**
 * Login Page Component.
 * Handles user authentication and redirects to dashboard on success.
 * 
 * Features:
 * - Form validation with react-hook-form and Zod
 * - Error handling and display
 * - Loading states
 * - Redirect after successful login
 */
export default function LoginPage() {
  const router = useRouter();
  const { login, isAuthenticated, isLoading: authLoading } = useAuth();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  // Redirect if already authenticated
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, authLoading, router]);

  /**
   * Handle form submission.
   * Attempts to login user with provided credentials.
   * 
   * @param data - Form data (email and password)
   */
  const onSubmit = async (data: LoginFormData) => {
    try {
      setSubmitError(null);
      setIsSubmitting(true);

      await login(data.email, data.password);

      // Redirect to dashboard after successful login
      router.push('/dashboard');
    } catch (error) {
      const errorMessage = getErrorMessage(error);
      setSubmitError(errorMessage || 'Login failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Show loading state while checking authentication
  if (authLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          minHeight: '100vh',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #6d6d6d 0%, #000000 100%)',
        px: { xs: 1.5, sm: 2 },
        py: { xs: 3, sm: 4 },
      }}
    >
      <Container maxWidth="sm" sx={{ width: '100%' }}>
        <Paper
          elevation={8}
          sx={{
            p: { xs: 2.5, sm: 4 },
            borderRadius: 2,
            maxWidth: { xs: '100%', sm: 400 },
            mx: 'auto',
            width: '100%',
          }}
        >
          <Typography 
            variant="h4" 
            component="h1" 
            gutterBottom 
            sx={{ 
              fontWeight: 700, 
              mb: { xs: 2, sm: 3 }, 
              textAlign: 'center',
              color: 'text.primary',
              fontSize: { xs: '1.5rem', sm: '2rem' },
            }}
          >
            Iniciar Sesión
          </Typography>

          <form onSubmit={handleSubmit(onSubmit)}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>
              {/* Email Field */}
              <TextField
                label="Email"
                type="email"
                {...register('email')}
                error={!!errors.email}
                helperText={errors.email?.message}
                fullWidth
                required
                disabled={isSubmitting}
                autoComplete="email"
              />

              {/* Password Field */}
              <TextField
                label="Contraseña"
                type="password"
                {...register('password')}
                error={!!errors.password}
                helperText={errors.password?.message}
                fullWidth
                required
                disabled={isSubmitting}
                autoComplete="current-password"
              />

              {/* Submit Error */}
              {submitError && (
                <Alert severity="error" sx={{ mt: 1 }}>
                  {submitError}
                </Alert>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                variant="contained"
                fullWidth
                size="large"
                disabled={isSubmitting}
                sx={{ 
                  mt: { xs: 1.5, sm: 2 }, 
                  textTransform: 'none', 
                  py: { xs: 1.25, sm: 1.5 },
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                }}
              >
                {isSubmitting ? <CircularProgress size={24} /> : 'Iniciar Sesión'}
              </Button>
            </Box>
          </form>

          {/* Test Credentials Info */}
          <Box
            sx={{
              mt: { xs: 3, sm: 4 },
              p: { xs: 1.5, sm: 2 },
              bgcolor: 'grey.100',
              borderRadius: 1,
            }}
          >
            <Typography variant="caption" component="p" sx={{ fontWeight: 600, display: 'block', mb: 1 }}>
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

