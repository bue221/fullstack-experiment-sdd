"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Box,
  Typography,
  TextField,
  MenuItem,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  IconButton,
  InputAdornment,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Pagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
} from "@mui/material";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Add as AddIcon,
  Person as PersonIcon,
} from "@mui/icons-material";
import { Loading, Error } from "@/components";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { getAllUsers, deleteUser } from "../api/users.service";
import { CreateUserModal, EditUserModal } from "..";
import type { User } from "../types";

interface UsersResponse {
  items: User[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function UserList() {
  const { user: currentUser } = useAuth();
  const { showSuccess, showError } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [roleFilter, setRoleFilter] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [limit] = useState<number>(10);
  const [total, setTotal] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [createModalOpen, setCreateModalOpen] = useState<boolean>(false);
  const [editModalOpen, setEditModalOpen] = useState<boolean>(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const fetchUsers = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const params: {
        page?: number;
        limit?: number;
        role?: string;
        search?: string;
      } = {
        page,
        limit,
      };

      if (roleFilter) {
        params.role = roleFilter;
      }

      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }

      const response: UsersResponse = await getAllUsers(params);
      setUsers(response.items || []);
      setTotal(response.total || 0);
      setTotalPages(response.totalPages || 0);
    } catch (err: any) {
      console.error("Error fetching users:", err);
      if (err?.response?.status === 403) {
        setError("No tienes permisos para ver la lista de usuarios. Solo los administradores pueden acceder.");
      } else {
        setError(
          err?.response?.data?.message ||
          "Error al cargar los usuarios. Por favor, intenta nuevamente."
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, [page, limit, roleFilter, searchQuery]);

  useEffect(() => {
    if (currentUser?.role === "ADMIN") {
      fetchUsers();
    }
  }, [currentUser, fetchUsers]);

  const handleCreateClick = () => {
    setCreateModalOpen(true);
  };

  const handleCreateSuccess = () => {
    fetchUsers();
  };

  const handleEditClick = (user: User) => {
    setSelectedUser(user);
    setEditModalOpen(true);
  };

  const handleEditSuccess = () => {
    fetchUsers();
  };

  const handleDeleteClick = (user: User) => {
    setUserToDelete(user);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!userToDelete) return;

    try {
      setIsDeleting(true);
      await deleteUser(userToDelete.id);
      showSuccess(`Usuario ${userToDelete.fullName} eliminado exitosamente`);
      setDeleteDialogOpen(false);
      setUserToDelete(null);
      fetchUsers();
    } catch (err: any) {
      console.error("Error deleting user:", err);
      if (err?.response?.status === 403) {
        showError("No tienes permisos para eliminar usuarios");
      } else if (err?.response?.status === 400) {
        showError(err?.response?.data?.message || "No puedes eliminar tu propia cuenta");
      } else {
        showError(
          err?.response?.data?.message ||
          "Error al eliminar el usuario. Por favor, intenta nuevamente."
        );
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteDialogClose = () => {
    if (!isDeleting) {
      setDeleteDialogOpen(false);
      setUserToDelete(null);
    }
  };

  const handlePageChange = (_event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value);
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
    setPage(1);
  };

  const handleRoleFilterChange = (event: any) => {
    setRoleFilter(event.target.value);
    setPage(1);
  };

  if (currentUser?.role !== "ADMIN") {
    return (
      <Box>
        <Alert severity="error">
          No tienes permisos para acceder a esta página. Solo los administradores pueden gestionar usuarios.
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ mb: { xs: 3, sm: 4 } }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
          <Box>
            <Typography
              variant="h4"
              component="h1"
              gutterBottom
              sx={{
                fontWeight: 600,
                fontSize: { xs: "1.5rem", sm: "2rem" },
              }}
            >
              Gestión de Usuarios
            </Typography>
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ fontSize: { xs: "0.875rem", sm: "1rem" } }}
            >
              Administra los usuarios del sistema
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreateClick}
            sx={{
              textTransform: "none",
            }}
          >
            Crear Usuario
          </Button>
        </Box>

        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              placeholder="Buscar por nombre o email..."
              value={searchQuery}
              onChange={handleSearchChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              sx={{
                "& .MuiInputBase-root": {
                  fontSize: { xs: "0.875rem", sm: "1rem" },
                },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <FormControl fullWidth>
              <InputLabel id="role-filter-label">Filtrar por rol</InputLabel>
              <Select
                labelId="role-filter-label"
                id="role-filter"
                value={roleFilter}
                label="Filtrar por rol"
                onChange={handleRoleFilterChange}
                sx={{
                  fontSize: { xs: "0.875rem", sm: "1rem" },
                }}
              >
                <MenuItem value="">Todos</MenuItem>
                <MenuItem value="ADMIN">Administrador</MenuItem>
                <MenuItem value="STUDENT">Estudiante</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Box>

      {isLoading && <Loading message="Cargando usuarios..." />}

      {!isLoading && error && (
        <Error
          message={error}
          title="Error al cargar usuarios"
          showHomeButton
          homePath="/dashboard"
        />
      )}

      {!isLoading && !error && (
        <>
          {users.length === 0 ? (
            <Card>
              <CardContent>
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    py: 4,
                  }}
                >
                  <PersonIcon sx={{ fontSize: 64, color: "text.secondary", mb: 2 }} />
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    No se encontraron usuarios
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {searchQuery || roleFilter
                      ? "Intenta ajustar los filtros de búsqueda"
                      : "Crea tu primer usuario para comenzar"}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          ) : (
            <>
              <TableContainer component={Paper} sx={{ mb: 3 }}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Nombre</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Rol</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Programas</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>
                        Acciones
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.id} hover>
                        <TableCell>{user.fullName}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          <Chip
                            label={user.role === "ADMIN" ? "Administrador" : "Estudiante"}
                            color={user.role === "ADMIN" ? "primary" : "default"}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          {user.enrollments?.length || 0} programa(s)
                        </TableCell>
                        <TableCell align="right">
                          <IconButton
                            size="small"
                            onClick={() => handleEditClick(user)}
                            color="primary"
                            disabled={user.id === currentUser?.id}
                            title="Editar usuario"
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleDeleteClick(user)}
                            color="error"
                            disabled={user.id === currentUser?.id}
                            title="Eliminar usuario"
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              {totalPages > 1 && (
                <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
                  <Pagination
                    count={totalPages}
                    page={page}
                    onChange={handlePageChange}
                    color="primary"
                    size="large"
                  />
                </Box>
              )}

              <Box sx={{ mt: 2, textAlign: "center" }}>
                <Typography variant="body2" color="text.secondary">
                  Mostrando {users.length} de {total} usuarios
                </Typography>
              </Box>
            </>
          )}
        </>
      )}

      <CreateUserModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSuccess={handleCreateSuccess}
      />

      <EditUserModal
        open={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedUser(null);
        }}
        onSuccess={handleEditSuccess}
        user={selectedUser}
      />

      <Dialog
        open={deleteDialogOpen}
        onClose={handleDeleteDialogClose}
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
      >
        <DialogTitle id="delete-dialog-title">
          Confirmar eliminación
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-dialog-description">
            ¿Estás seguro de que deseas eliminar al usuario{" "}
            <strong>{userToDelete?.fullName}</strong> ({userToDelete?.email})?
            Esta acción no se puede deshacer.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleDeleteDialogClose}
            disabled={isDeleting}
            color="inherit"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            disabled={isDeleting}
            color="error"
            variant="contained"
            startIcon={isDeleting ? <CircularProgress size={16} /> : null}
          >
            {isDeleting ? "Eliminando..." : "Eliminar"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

