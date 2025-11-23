'use client';

import { Box, AppBar, Toolbar, Typography, Button, Container } from '@mui/material';
import { Logout } from '@mui/icons-material';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Dashboard } from '@/components/Dashboard';
import { useAuth } from '@/contexts/AuthContext';

/**
 * Home Page Component (Protected Route).
 * 
 * Main dashboard page displaying:
 * - User information in header
 * - Dashboard with list of programs (courses)
 * - "Asignar Usuario" functionality via modal
 * - Automatic error handling with Toast notifications
 * 
 * Requires authentication to access.
 */
function HomeContent() {
  const { user, logout } = useAuth();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Header */}
      <AppBar position="static" elevation={1} sx={{ bgcolor: 'background.paper', color: 'text.primary' }}>
        <Toolbar>
          <Typography variant="h6" component="h1" sx={{ flexGrow: 1, fontWeight: 600 }}>
            Sistema de Gestión de Cursos
          </Typography>
          {user && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mr: 2 }}>
              <Typography variant="body2" color="text.secondary">
                {user.email}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                {user.role.toLowerCase()}
              </Typography>
            </Box>
          )}
          <Button
            color="inherit"
            onClick={logout}
            startIcon={<Logout />}
            sx={{ textTransform: 'none' }}
          >
            Cerrar Sesión
          </Button>
        </Toolbar>
      </AppBar>

      {/* Main Content */}
      <Container maxWidth="xl" sx={{ flex: 1, py: 4 }}>
        <Dashboard />
      </Container>
    </Box>
  );
}

/**
 * Home Page with Route Protection.
 * Wraps HomeContent with ProtectedRoute to require authentication.
 */
export default function Home() {
  return (
    <ProtectedRoute>
      <HomeContent />
    </ProtectedRoute>
  );
}
