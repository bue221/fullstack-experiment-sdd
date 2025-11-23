"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Stack,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import {
  School as SchoolIcon,
  People as PeopleIcon,
  TrendingUp as TrendingUpIcon,
  Security as SecurityIcon,
  Speed as SpeedIcon,
  Support as SupportIcon,
  ArrowForward as ArrowForwardIcon,
  CheckCircle as CheckCircleIcon,
} from "@mui/icons-material";
import { Logo } from "@/components/brand/Logo";

const features = [
  {
    icon: <SchoolIcon sx={{ fontSize: 40 }} />,
    title: "Gestión de Programas",
    description: "Crea y administra programas educativos de manera eficiente con herramientas intuitivas.",
  },
  {
    icon: <PeopleIcon sx={{ fontSize: 40 }} />,
    title: "Gestión de Estudiantes",
    description: "Asigna estudiantes a programas, gestiona inscripciones y sigue el progreso académico.",
  },
  {
    icon: <SecurityIcon sx={{ fontSize: 40 }} />,
    title: "Seguridad y Control",
    description: "Sistema de roles y permisos que garantiza la seguridad de la información académica.",
  },
  {
    icon: <SpeedIcon sx={{ fontSize: 40 }} />,
    title: "Rápido y Eficiente",
    description: "Interfaz moderna y optimizada para una experiencia de usuario excepcional.",
  },
  {
    icon: <TrendingUpIcon sx={{ fontSize: 40 }} />,
    title: "Análisis y Reportes",
    description: "Visualiza métricas y estadísticas de tus programas educativos en tiempo real.",
  },
  {
    icon: <SupportIcon sx={{ fontSize: 40 }} />,
    title: "Soporte Completo",
    description: "Documentación completa y soporte técnico para resolver cualquier duda.",
  },
];

const benefits = [
  "Gestión centralizada de programas educativos",
  "Asignación automática de estudiantes a cursos",
  "Panel de control intuitivo y fácil de usar",
  "Seguridad avanzada con autenticación robusta",
  "Interfaz responsive para todos los dispositivos",
  "Actualizaciones en tiempo real",
];

export default function LandingPage() {
  const router = useRouter();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const handleGetStarted = () => {
    router.push("/login");
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <Box
        sx={{
          bgcolor: "background.paper",
          borderBottom: `1px solid ${theme.palette.divider}`,
          position: "sticky",
          top: 0,
          zIndex: 1000,
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              py: 2,
            }}
          >
            <Logo size="medium" />
            <Box sx={{ display: "flex", gap: 2 }}>
              <Button
                variant="outlined"
                onClick={() => router.push("/login")}
                sx={{ textTransform: "none" }}
              >
                Iniciar Sesión
              </Button>
              <Button
                variant="contained"
                onClick={handleGetStarted}
                endIcon={<ArrowForwardIcon />}
                sx={{ textTransform: "none" }}
              >
                Comenzar
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>

      <Box
        sx={{
          background: "linear-gradient(135deg, #000000 0%, #3d3d3d 100%)",
          color: "#ffffff",
          py: { xs: 8, sm: 12, md: 16 },
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={7}>
              <Typography
                variant="h1"
                component="h1"
                sx={{
                  fontWeight: 800,
                  fontSize: { xs: "2.5rem", sm: "3.5rem", md: "4.5rem" },
                  lineHeight: 1.1,
                  mb: 3,
                  letterSpacing: "-0.02em",
                }}
              >
                Plataforma de Gestión Educativa
              </Typography>
              <Typography
                variant="h5"
                component="p"
                sx={{
                  mb: 4,
                  opacity: 0.9,
                  fontSize: { xs: "1rem", sm: "1.25rem" },
                  lineHeight: 1.6,
                }}
              >
                Administra programas educativos, gestiona estudiantes y optimiza tu institución
                académica con nuestra plataforma moderna e intuitiva.
              </Typography>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                sx={{ mb: 6 }}
              >
                <Button
                  variant="contained"
                  size="large"
                  onClick={handleGetStarted}
                  endIcon={<ArrowForwardIcon />}
                  sx={{
                    textTransform: "none",
                    px: 4,
                    py: 1.5,
                    fontSize: "1.1rem",
                    bgcolor: "#ffffff",
                    color: "#000000",
                    "&:hover": {
                      bgcolor: "#f0f0f0",
                    },
                  }}
                >
                  Comenzar Ahora
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => router.push("/login")}
                  sx={{
                    textTransform: "none",
                    px: 4,
                    py: 1.5,
                    fontSize: "1.1rem",
                    borderColor: "#ffffff",
                    color: "#ffffff",
                    "&:hover": {
                      borderColor: "#ffffff",
                      bgcolor: "rgba(255, 255, 255, 0.1)",
                    },
                  }}
                >
                  Iniciar Sesión
                </Button>
              </Stack>
            </Grid>
            <Grid item xs={12} md={5}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Box
                  sx={{
                    width: { xs: 200, sm: 300, md: 400 },
                    height: { xs: 200, sm: 300, md: 400 },
                    borderRadius: "50%",
                    bgcolor: "rgba(255, 255, 255, 0.1)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backdropFilter: "blur(10px)",
                  }}
                >
                  <SchoolIcon
                    sx={{
                      fontSize: { xs: 100, sm: 150, md: 200 },
                      opacity: 0.3,
                    }}
                  />
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: { xs: 8, sm: 12 } }}>
        <Box sx={{ textAlign: "center", mb: 8 }}>
          <Typography
            variant="h2"
            component="h2"
            sx={{
              fontWeight: 700,
              fontSize: { xs: "2rem", sm: "2.5rem", md: "3rem" },
              mb: 2,
            }}
          >
            Características Principales
          </Typography>
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ fontSize: { xs: "1rem", sm: "1.125rem" }, maxWidth: 600, mx: "auto" }}
          >
            Todo lo que necesitas para gestionar tu institución educativa en un solo lugar
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card
                sx={{
                  height: "100%",
                  transition: "transform 0.2s, box-shadow 0.2s",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: 4,
                  },
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box
                    sx={{
                      color: "primary.main",
                      mb: 2,
                    }}
                  >
                    {feature.icon}
                  </Box>
                  <Typography
                    variant="h6"
                    component="h3"
                    sx={{ fontWeight: 600, mb: 1.5 }}
                  >
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      <Box sx={{ bgcolor: "background.paper", py: { xs: 8, sm: 12 } }}>
        <Container maxWidth="lg">
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography
                variant="h2"
                component="h2"
                sx={{
                  fontWeight: 700,
                  fontSize: { xs: "2rem", sm: "2.5rem", md: "3rem" },
                  mb: 3,
                }}
              >
                ¿Por qué elegir nuestra plataforma?
              </Typography>
              <Typography
                variant="body1"
                color="text.secondary"
                sx={{ mb: 4, fontSize: { xs: "1rem", sm: "1.125rem" } }}
              >
                Ofrecemos una solución completa para la gestión educativa que se adapta a las
                necesidades de tu institución.
              </Typography>
              <Stack spacing={2}>
                {benefits.map((benefit, index) => (
                  <Box key={index} sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
                    <CheckCircleIcon
                      sx={{
                        color: "primary.main",
                        mt: 0.5,
                        fontSize: { xs: 20, sm: 24 },
                      }}
                    />
                    <Typography
                      variant="body1"
                      sx={{ fontSize: { xs: "0.875rem", sm: "1rem" } }}
                    >
                      {benefit}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box
                sx={{
                  bgcolor: "background.default",
                  borderRadius: 2,
                  p: 4,
                  border: `1px solid ${theme.palette.divider}`,
                }}
              >
                <Typography
                  variant="h4"
                  component="h3"
                  sx={{ fontWeight: 600, mb: 3, textAlign: "center" }}
                >
                  Listo para comenzar?
                </Typography>
                <Typography
                  variant="body1"
                  color="text.secondary"
                  sx={{ mb: 4, textAlign: "center" }}
                >
                  Únete a nuestra plataforma y transforma la forma en que gestionas la educación.
                </Typography>
                <Button
                  variant="contained"
                  size="large"
                  fullWidth
                  onClick={handleGetStarted}
                  endIcon={<ArrowForwardIcon />}
                  sx={{
                    textTransform: "none",
                    py: 1.5,
                    fontSize: "1.1rem",
                  }}
                >
                  Comenzar Ahora
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Box
        sx={{
          bgcolor: "background.dark",
          color: "text.light",
          py: 4,
          borderTop: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              justifyContent: "space-between",
              alignItems: "center",
              gap: 2,
            }}
          >
            <Logo variant="default" color="white" size="small" />
            <Typography variant="body2" sx={{ opacity: 0.8 }}>
              © {new Date().getFullYear()} EduPlatform. Todos los derechos reservados.
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
}
