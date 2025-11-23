"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  Button,
  Divider,
} from "@mui/material";
import {
  ArrowBack as ArrowBackIcon,
  CalendarToday as CalendarIcon,
  School as SchoolIcon,
  Edit as EditIcon,
  People as PeopleIcon,
} from "@mui/icons-material";
import { Loading, Error } from "@/components";
import { getProgramById } from "@/features/programs/api/programs.service";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { Program } from "@/types";
import { formatDate, getStatusColor, getStatusLabel } from "@/utils";

function ProgramDetailContent() {
  const router = useRouter();
  const params = useParams();
  const programId = parseInt(params.id as string, 10);
  const { user, isLoading: authLoading } = useAuth();
  const { showError } = useToast();
  const [program, setProgram] = useState<Program | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [forbidden, setForbidden] = useState<boolean>(false);

  useEffect(() => {
    const fetchProgram = async () => {
      try {
        setIsLoading(true);
        setError(null);
        setForbidden(false);

        const programData = await getProgramById(programId);
        setProgram(programData);

        if (user?.role === "ADMIN" && programData.ownerId !== user.id) {
          setForbidden(true);
          return;
        }
      } catch (err: unknown) {
        console.error("Error fetching program:", err);
        
        const isForbidden =
          err &&
          typeof err === "object" &&
          "response" in err &&
          typeof err.response === "object" &&
          err.response !== null &&
          "status" in err.response &&
          err.response.status === 403;
        
        const isNotFound =
          err &&
          typeof err === "object" &&
          "response" in err &&
          typeof err.response === "object" &&
          err.response !== null &&
          "status" in err.response &&
          err.response.status === 404;
        
        if (isForbidden) {
          setForbidden(true);
        } else if (isNotFound) {
          setError("Programa no encontrado");
        } else {
          showError("Error al cargar el programa");
          setError("Error al cargar el programa");
        }
      } finally {
        setIsLoading(false);
      }
    };

    if (user && programId && !isNaN(programId)) {
      fetchProgram();
    }
  }, [user, programId, showError]);

  const handleEdit = () => {
    router.push(`/dashboard/programs/${programId}/edit`);
  };

  const handleManage = () => {
    router.push(`/dashboard/programs/${programId}/manage`);
  };

  const handleBack = () => {
    if (user?.role === "ADMIN") {
      router.push("/dashboard/programs");
    } else {
      router.push("/dashboard/my-learning");
    }
  };

  useEffect(() => {
    if (forbidden) {
      router.push("/403");
    }
  }, [forbidden, router]);

  if (forbidden) {
    return <Loading message="Redirigiendo..." />;
  }

  if (isLoading || authLoading) {
    return <Loading message="Cargando programa..." />;
  }

  if (error && !program) {
    return (
      <Error
        message={error}
        title="Error al cargar el programa"
        showHomeButton
        homePath={user?.role === "ADMIN" ? "/dashboard/programs" : "/dashboard/my-learning"}
      />
    );
  }

  if (!program) {
    return (
      <Error
        message="El programa solicitado no fue encontrado."
        title="Programa no encontrado"
        showHomeButton
        homePath={user?.role === "ADMIN" ? "/dashboard/programs" : "/dashboard/my-learning"}
      />
    );
  }

  return (
    <Box>
      <Box sx={{ mb: { xs: 3, sm: 4 } }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={handleBack}
          sx={{
            mb: { xs: 1.5, sm: 2 },
            textTransform: "none",
            fontSize: { xs: "0.875rem", sm: "1rem" },
          }}
        >
          Volver
        </Button>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          <Box sx={{ flex: { xs: "1 1 100%", sm: "0 1 auto" } }}>
            <Typography
              variant="h4"
              component="h1"
              gutterBottom
              sx={{
                fontWeight: 600,
                fontSize: { xs: "1.5rem", sm: "2rem" },
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              <SchoolIcon
                sx={{ fontSize: { xs: 28, sm: 32 }, color: "primary.main" }}
              />
              {program.name}
            </Typography>
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ fontSize: { xs: "0.875rem", sm: "1rem" } }}
            >
              Detalles del programa
            </Typography>
          </Box>
          {user?.role === "ADMIN" && (
            <Box
              sx={{
                display: "flex",
                gap: 1,
                flexWrap: "wrap",
                width: { xs: "100%", sm: "auto" },
              }}
            >
              <Button
                variant="outlined"
                startIcon={<EditIcon />}
                onClick={handleEdit}
                sx={{
                  textTransform: "none",
                  width: { xs: "100%", sm: "auto" },
                }}
              >
                Editar
              </Button>
              <Button
                variant="contained"
                startIcon={<PeopleIcon />}
                onClick={handleManage}
                sx={{
                  textTransform: "none",
                  width: { xs: "100%", sm: "auto" },
                }}
              >
                Gestionar
              </Button>
            </Box>
          )}
        </Box>
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 2, sm: 3 } }}>
        <Box>
          <Card>
            <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: { xs: 2, sm: 3 },
                }}
              >
                <Box>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{
                      fontSize: { xs: "0.6875rem", sm: "0.75rem" },
                      textTransform: "uppercase",
                      fontWeight: 600,
                      letterSpacing: 0.5,
                    }}
                  >
                    Estado
                  </Typography>
                  <Box sx={{ mt: 1 }}>
                    <Chip
                      label={getStatusLabel(program.status)}
                      color={getStatusColor(program.status)}
                      size="medium"
                      sx={{
                        fontSize: { xs: "0.875rem", sm: "1rem" },
                        height: { xs: 28, sm: 32 },
                        fontWeight: 500,
                      }}
                    />
                  </Box>
                </Box>

                <Divider />

                {program.description && (
                  <>
                    <Box>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{
                          fontSize: { xs: "0.6875rem", sm: "0.75rem" },
                          textTransform: "uppercase",
                          fontWeight: 600,
                          letterSpacing: 0.5,
                        }}
                      >
                        Descripción
                      </Typography>
                      <Typography
                        variant="body1"
                        sx={{
                          mt: 1,
                          fontSize: { xs: "0.875rem", sm: "1rem" },
                          lineHeight: 1.6,
                          whiteSpace: "pre-wrap",
                        }}
                      >
                        {program.description}
                      </Typography>
                    </Box>
                    <Divider />
                  </>
                )}

                <Box>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{
                      fontSize: { xs: "0.6875rem", sm: "0.75rem" },
                      textTransform: "uppercase",
                      fontWeight: 600,
                      letterSpacing: 0.5,
                    }}
                  >
                    Fecha de Inicio
                  </Typography>
                  <Box
                    sx={{ display: "flex", alignItems: "center", gap: 1, mt: 1 }}
                  >
                    <CalendarIcon
                      sx={{
                        fontSize: { xs: 18, sm: 20 },
                        color: "text.secondary",
                      }}
                    />
                    <Typography
                      variant="body1"
                      sx={{
                        fontSize: { xs: "0.875rem", sm: "1rem" },
                        fontWeight: 500,
                      }}
                    >
                      {formatDate(program.startDate)}
                    </Typography>
                  </Box>
                </Box>

                {program.createdAt && (
                  <>
                    <Divider />
                    <Box>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{
                          fontSize: { xs: "0.6875rem", sm: "0.75rem" },
                          textTransform: "uppercase",
                          fontWeight: 600,
                          letterSpacing: 0.5,
                        }}
                      >
                        Fecha de Creación
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          mt: 1,
                          fontSize: { xs: "0.8125rem", sm: "0.875rem" },
                          color: "text.secondary",
                        }}
                      >
                        {formatDate(program.createdAt)}
                      </Typography>
                    </Box>
                  </>
                )}
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  );
}

export default function ProgramDetailPage() {
  return <ProgramDetailContent />;
}