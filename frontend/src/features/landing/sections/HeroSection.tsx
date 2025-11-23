"use client";

import { FadeIn, ScrollReveal } from "@/components/animations";
import { Box, Button, Chip, Container, Grid, Stack, Typography } from "@mui/material";
import { Dashboard as DashboardIcon } from "@mui/icons-material";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRouter } from "next/navigation";
import { stats } from "../constants";
import { StatCard } from "../components/StatCard";
import { AnimatedButton } from "../components/AnimatedButton";

export function HeroSection() {
  const router = useRouter();
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);

  const handleGetStarted = () => {
    router.push("/login");
  };

  return (
    <Box
      sx={{
        background:
          "linear-gradient(135deg, #000000 0%, #1a1a1a 50%, #000000 100%)",
        color: "#ffffff",
        py: { xs: 8, sm: 12, md: 20 },
        position: "relative",
        overflow: "hidden",
      }}
    >
      <motion.div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          y,
          opacity: 0.1,
        }}
      >
        <Box
          sx={{
            width: "100%",
            height: "100%",
            backgroundImage: `radial-gradient(circle at 20% 50%, rgba(99, 102, 241, 0.3) 0%, transparent 50%),
                              radial-gradient(circle at 80% 80%, rgba(139, 92, 246, 0.3) 0%, transparent 50%)`,
            backgroundSize: "100% 100%",
          }}
        />
      </motion.div>

      <Container maxWidth="lg" sx={{ position: "relative", zIndex: 1 }}>
        <Grid container spacing={6} alignItems="center">
          <Grid size={{ xs: 12, md: 7 }}>
            <FadeIn delay={0.2}>
              <Chip
                label="Nueva Plataforma"
                sx={{
                  mb: 3,
                  bgcolor: "rgba(255, 255, 255, 0.15)",
                  color: "#ffffff",
                  border: "1px solid rgba(139, 92, 246, 0.4)",
                  backdropFilter: "blur(10px)",
                  fontWeight: 600,
                  fontSize: "0.875rem",
                  "&:hover": {
                    bgcolor: "rgba(255, 255, 255, 0.2)",
                    borderColor: "rgba(139, 92, 246, 0.6)",
                  },
                  transition: "all 0.3s",
                }}
              />
            </FadeIn>
            <ScrollReveal direction="up" delay={0.3}>
              <Typography
                variant="h1"
                component="h1"
                sx={{
                  fontWeight: 800,
                  fontSize: { xs: "2.5rem", sm: "3.5rem", md: "5rem" },
                  lineHeight: 1.1,
                  mb: 3,
                  letterSpacing: "-0.03em",
                  background:
                    "linear-gradient(135deg, #ffffff 0%, rgba(200, 200, 255, 0.95) 30%, rgba(139, 92, 246, 0.9) 60%, rgba(99, 102, 241, 0.85) 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  filter: "drop-shadow(0 2px 8px rgba(255, 255, 255, 0.1))",
                }}
              >
                Infraestructura educativa para aumentar tu impacto
              </Typography>
            </ScrollReveal>
            <ScrollReveal direction="up" delay={0.4}>
              <Typography
                variant="h5"
                component="p"
                sx={{
                  mb: 5,
                  color: "rgba(255, 255, 255, 0.95)",
                  fontSize: { xs: "1rem", sm: "1.25rem", md: "1.5rem" },
                  lineHeight: 1.7,
                  maxWidth: 600,
                  textShadow: "0 2px 12px rgba(0, 0, 0, 0.3)",
                }}
              >
                Únete a las instituciones que usan EduPlatform para gestionar
                programas educativos, administrar estudiantes y crear
                experiencias de aprendizaje excepcionales.
              </Typography>
            </ScrollReveal>
            <ScrollReveal direction="up" delay={0.5}>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                sx={{ mb: 6 }}
              >
                <AnimatedButton
                  variant="contained"
                  size="large"
                  onClick={handleGetStarted}
                  showArrow
                  delay={0.6}
                  sx={{
                    px: 4,
                    py: 1.5,
                    fontSize: "1.1rem",
                    bgcolor: "#ffffff",
                    color: "#000000",
                    boxShadow: "0 4px 14px rgba(255, 255, 255, 0.2)",
                    "&:hover": {
                      bgcolor: "#f0f0f0",
                      transform: "translateY(-2px)",
                      boxShadow: "0 6px 20px rgba(255, 255, 255, 0.3)",
                    },
                  }}
                >
                  Comenzar Ahora
                </AnimatedButton>
                <AnimatedButton
                  variant="outlined"
                  size="large"
                  onClick={() => router.push("/login")}
                  delay={0.7}
                  sx={{
                    px: 4,
                    py: 1.5,
                    fontSize: "1.1rem",
                    borderColor: "#ffffff",
                    color: "#ffffff",
                    borderWidth: 2,
                    "&:hover": {
                      borderColor: "#ffffff",
                      bgcolor: "rgba(255, 255, 255, 0.15)",
                      borderWidth: 2,
                      transform: "translateY(-2px)",
                      boxShadow: "0 4px 12px rgba(255, 255, 255, 0.1)",
                    },
                  }}
                >
                  Ver Demo
                </AnimatedButton>
              </Stack>
            </ScrollReveal>

            <ScrollReveal direction="up" delay={0.6}>
              <Grid container spacing={4} sx={{ mt: 4 }}>
                {stats.map((stat, index) => (
                  <Grid key={index} size={{ xs: 6, sm: 3 }}>
                    <StatCard stat={stat} index={index} />
                  </Grid>
                ))}
              </Grid>
            </ScrollReveal>
          </Grid>
          <Grid size={{ xs: 12, md: 5 }}>
            <ScrollReveal direction="left" delay={0.4}>
              <Box
                sx={{
                  position: "relative",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <motion.div
                  animate={{
                    y: [0, -20, 0],
                    rotate: [0, 5, -5, 0],
                  }}
                  transition={{
                    duration: 6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <Box
                    sx={{
                      width: { xs: 250, sm: 350, md: 450 },
                      height: { xs: 250, sm: 350, md: 450 },
                      borderRadius: "50%",
                      background:
                        "linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(139, 92, 246, 0.2) 100%)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      backdropFilter: "blur(20px)",
                      border: "1px solid rgba(255, 255, 255, 0.1)",
                      position: "relative",
                      overflow: "hidden",
                    }}
                  >
                    <Box
                      sx={{
                        position: "absolute",
                        width: "100%",
                        height: "100%",
                        background:
                          "radial-gradient(circle, rgba(99, 102, 241, 0.3) 0%, transparent 70%)",
                        animation: "pulse 3s ease-in-out infinite",
                        "@keyframes pulse": {
                          "0%, 100%": { opacity: 0.5, transform: "scale(1)" },
                          "50%": { opacity: 0.8, transform: "scale(1.1)" },
                        },
                      }}
                    />
                    <motion.div
                      animate={{
                        scale: [1, 1.05, 1],
                        opacity: [0.9, 1, 0.9],
                      }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                    >
                      <DashboardIcon
                        sx={{
                          fontSize: { xs: 120, sm: 180, md: 240 },
                          position: "relative",
                          zIndex: 1,
                          background:
                            "linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(200, 200, 255, 0.85) 50%, rgba(139, 92, 246, 0.75) 100%)",
                          WebkitBackgroundClip: "text",
                          WebkitTextFillColor: "transparent",
                          backgroundClip: "text",
                          filter:
                            "drop-shadow(0 0 20px rgba(139, 92, 246, 0.5)) drop-shadow(0 0 40px rgba(99, 102, 241, 0.3))",
                          opacity: 0.9,
                        }}
                      />
                    </motion.div>
                  </Box>
                </motion.div>
              </Box>
            </ScrollReveal>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}

