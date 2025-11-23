"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Box, Typography, Button, Container } from "@mui/material";
import { Home as HomeIcon, ArrowBack as ArrowBackIcon } from "@mui/icons-material";

export default function NotFound() {
  const router = useRouter();

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          textAlign: "center",
          gap: 3,
        }}
      >
        <Typography
          variant="h1"
          component="h1"
          sx={{
            fontSize: { xs: "4rem", sm: "6rem" },
            fontWeight: 700,
            color: "primary.main",
          }}
        >
          404
        </Typography>
        <Typography variant="h4" component="h2" gutterBottom sx={{ fontWeight: 600 }}>
          Página no encontrada
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
          Lo sentimos, la página que estás buscando no existe o ha sido movida.
        </Typography>
        <Box
          sx={{
            display: "flex",
            gap: 2,
            flexWrap: "wrap",
            justifyContent: "center",
          }}
        >
          <Button
            variant="contained"
            startIcon={<HomeIcon />}
            onClick={() => router.push("/dashboard/my-learning")}
            sx={{ textTransform: "none" }}
          >
            Ir a Mi Aprendizaje
          </Button>
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={() => router.back()}
            sx={{ textTransform: "none" }}
          >
            Volver
          </Button>
        </Box>
      </Box>
    </Container>
  );
}
