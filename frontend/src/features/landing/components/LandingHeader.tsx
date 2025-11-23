"use client";

import { Logo } from "@/components/brand/Logo";
import { Box, Button, Container, useTheme } from "@mui/material";
import { ArrowForward as ArrowForwardIcon } from "@mui/icons-material";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

export function LandingHeader() {
  const router = useRouter();
  const theme = useTheme();

  const handleGetStarted = () => {
    router.push("/login");
  };

  return (
    <Box
      sx={{
        bgcolor: "rgba(255, 255, 255, 0.95)",
        borderBottom: `1px solid ${theme.palette.divider}`,
        position: "sticky",
        top: 0,
        zIndex: 1000,
        backdropFilter: "blur(20px)",
      }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            py: 2.5,
          }}
        >
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Logo size="medium" />
          </motion.div>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <Button
                variant="text"
                onClick={() => router.push("/login")}
                sx={{ textTransform: "none", color: "text.primary" }}
              >
                Iniciar Sesión
              </Button>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Button
                variant="contained"
                onClick={handleGetStarted}
                endIcon={<ArrowForwardIcon />}
                sx={{ textTransform: "none" }}
              >
                Comenzar
              </Button>
            </motion.div>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}

