"use client";

import { Home as HomeIcon, Refresh as RefreshIcon } from "@mui/icons-material";
import { Alert, AlertTitle, Box, Button, Typography } from "@mui/material";
import { useRouter } from "next/navigation";

interface ErrorProps {
  message: string;
  title?: string;
  onRetry?: () => void;
  showHomeButton?: boolean;
  homePath?: string;
  severity?: "error" | "warning" | "info";
}

export function Error({
  message,
  title,
  onRetry,
  showHomeButton = false,
  homePath = "/dashboard",
  severity = "error",
}: ErrorProps) {
  const router = useRouter();

  const handleHomeClick = () => {
    router.push(homePath);
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 2,
        p: { xs: 2, sm: 3 },
      }}
    >
      <Alert severity={severity}>
        {title && <AlertTitle sx={{ fontWeight: 600 }}>{title}</AlertTitle>}
        <Typography
          variant="body1"
          sx={{
            fontSize: { xs: "0.875rem", sm: "1rem" },
          }}
        >
          {message}
        </Typography>
      </Alert>

      {(onRetry || showHomeButton) && (
        <Box
          sx={{
            display: "flex",
            gap: 2,
            flexWrap: "wrap",
          }}
        >
          {onRetry && (
            <Button
              variant="contained"
              startIcon={<RefreshIcon />}
              onClick={onRetry}
              sx={{
                textTransform: "none",
              }}
            >
              Reintentar
            </Button>
          )}
          {showHomeButton && (
            <Button
              variant="outlined"
              startIcon={<HomeIcon />}
              onClick={handleHomeClick}
              sx={{
                textTransform: "none",
              }}
            >
              Ir al Inicio
            </Button>
          )}
        </Box>
      )}
    </Box>
  );
}
