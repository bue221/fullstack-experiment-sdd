"use client";

import { Error, Loading } from "@/components";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { getProgramById, updateProgram } from "@/features/programs/api/programs.service";
import { Program, ProgramStatus } from "@/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowBack as ArrowBackIcon } from "@mui/icons-material";
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const updateProgramSchema = z.object({
  name: z
    .string()
    .min(1, "El nombre es requerido")
    .min(3, "El nombre debe tener al menos 3 caracteres"),
  description: z.string().optional(),
  startDate: z
    .string()
    .min(1, "La fecha de inicio es requerida")
    .refine(
      (date) => {
        const selectedDate = new Date(date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        selectedDate.setHours(0, 0, 0, 0);
        return selectedDate > today;
      },
      {
        message: "La fecha de inicio debe ser mayor que la fecha actual",
      }
    ),
  status: z
    .enum(["ACTIVE", "INACTIVE", "ARCHIVED"] as [
      ProgramStatus,
      ...ProgramStatus[]
    ])
    .optional(),
});

type UpdateProgramFormData = z.infer<typeof updateProgramSchema>;

function EditProgramContent() {
  const router = useRouter();
  const params = useParams();
  const programId = parseInt(params.id as string, 10);
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const [program, setProgram] = useState<Program | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [forbidden, setForbidden] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<UpdateProgramFormData>({
    resolver: zodResolver(updateProgramSchema),
  });

  useEffect(() => {
    const fetchProgram = async () => {
      try {
        setIsLoading(true);
        setForbidden(false);

        const programData = await getProgramById(programId);
        setProgram(programData);

        if (user?.role === "ADMIN" && programData.ownerId !== user.id) {
          setForbidden(true);
          return;
        }

        const startDate = new Date(programData.startDate)
          .toISOString()
          .split("T")[0];
        reset({
          name: programData.name,
          description: programData.description || "",
          startDate: startDate,
          status: programData.status,
        });
      } catch (err: any) {
        console.error("Error fetching program:", err);
        if (
          err?.response?.status === 403 ||
          (err instanceof Error && (err as Error).message.includes("403"))
        ) {
          setForbidden(true);
        } else {
          showError("Error al cargar el programa");
        }
      } finally {
        setIsLoading(false);
      }
    };

    if (user && programId) {
      fetchProgram();
    }
  }, [user, programId, reset, showError]);

  const onSubmit = async (data: UpdateProgramFormData) => {
    try {
      setIsSubmitting(true);

      const programData = {
        name: data.name,
        description: data.description || undefined,
        startDate: new Date(data.startDate).toISOString(),
        status: data.status || "ACTIVE",
      };

      await updateProgram(programId, programData);
      showSuccess("Programa actualizado exitosamente");

      router.push(`/dashboard/programs/${programId}/manage`);
    } catch (err: any) {
      if (err?.response?.status === 403) {
        setForbidden(true);
      } else {
        const errorMessage =
          err instanceof Error && (err as Error).message
            ? (err as Error).message
            : "Error al actualizar el programa";
        showError(errorMessage);
        console.error("Error updating program:", err);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  if (user?.role !== "ADMIN") {
    return (
      <Error
        message="No tienes permisos para editar programas. Solo los administradores pueden realizar esta acción."
        title="Acceso Denegado"
        showHomeButton
        homePath="/dashboard/programs"
        severity="warning"
      />
    );
  }

  useEffect(() => {
    if (forbidden) {
      router.push("/403");
    }
  }, [forbidden, router]);

  if (forbidden) {
    return <Loading message="Redirigiendo..." />;
  }

  if (isLoading) {
    return <Loading message="Cargando programa..." />;
  }

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split("T")[0];

  return (
    <Box>
      <Box sx={{ mb: { xs: 3, sm: 4 } }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={handleCancel}
          sx={{
            mb: { xs: 1.5, sm: 2 },
            textTransform: "none",
            fontSize: { xs: "0.875rem", sm: "1rem" },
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
            fontSize: { xs: "1.5rem", sm: "2rem" },
          }}
        >
          Editar Programa
        </Typography>
        <Typography
          variant="body1"
          color="text.secondary"
          sx={{ fontSize: { xs: "0.875rem", sm: "1rem" } }}
        >
          Modifica la información del programa
        </Typography>
      </Box>

      <Card>
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: { xs: 2, sm: 3 },
              }}
            >
              <TextField
                label="Nombre del Programa"
                {...register("name")}
                error={!!errors.name}
                helperText={errors.name?.message}
                required
                fullWidth
                disabled={isSubmitting}
              />

              <TextField
                label="Descripción"
                {...register("description")}
                error={!!errors.description}
                helperText={errors.description?.message}
                multiline
                rows={4}
                fullWidth
                disabled={isSubmitting}
              />

              <TextField
                label="Fecha de Inicio"
                type="date"
                {...register("startDate")}
                error={!!errors.startDate}
                helperText={
                  errors.startDate?.message ||
                  "La fecha debe ser mayor que la fecha actual"
                }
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

              <TextField
                label="Estado"
                select
                {...register("status")}
                error={!!errors.status}
                helperText={errors.status?.message}
                fullWidth
                disabled={isSubmitting}
              >
                <MenuItem value="ACTIVE">Activo</MenuItem>
                <MenuItem value="INACTIVE">Inactivo</MenuItem>
                <MenuItem value="ARCHIVED">Archivado</MenuItem>
              </TextField>

              <Box
                sx={{
                  display: "flex",
                  gap: { xs: 1.5, sm: 2 },
                  justifyContent: "flex-end",
                  mt: { xs: 1.5, sm: 2 },
                  flexDirection: { xs: "column-reverse", sm: "row" },
                }}
              >
                <Button
                  variant="outlined"
                  onClick={handleCancel}
                  disabled={isSubmitting}
                  sx={{
                    textTransform: "none",
                    width: { xs: "100%", sm: "auto" },
                  }}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={isSubmitting}
                  sx={{
                    textTransform: "none",
                    width: { xs: "100%", sm: "auto" },
                  }}
                >
                  {isSubmitting ? (
                    <CircularProgress size={24} />
                  ) : (
                    "Guardar Cambios"
                  )}
                </Button>
              </Box>
            </Box>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
}

export default function EditProgramPage() {
  return <EditProgramContent />;
}
