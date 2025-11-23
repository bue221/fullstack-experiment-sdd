"use client";

import { Box, Container, Grid, Stack, Typography, useTheme } from "@mui/material";
import { Book as BookIcon, MenuBook as MenuBookIcon } from "@mui/icons-material";
import { ScrollReveal } from "@/components/animations";
import { motion } from "framer-motion";
import { benefits } from "../constants";
import { BenefitItem } from "../components/BenefitItem";

export function DesignSection() {
  const theme = useTheme();

  return (
    <Box sx={{ bgcolor: "background.paper", py: { xs: 12, sm: 16 } }}>
      <Container maxWidth="lg">
        <Grid container spacing={8} alignItems="center">
          <Grid size={{ xs: 12, md: 6 }}>
            <ScrollReveal direction="right">
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 2,
                }}
              >
                <Box
                  sx={{
                    width: "100%",
                    height: 400,
                    borderRadius: 4,
                    bgcolor: "background.default",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: `1px solid ${theme.palette.divider}`,
                    overflow: "hidden",
                    position: "relative",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 3,
                      p: 4,
                    }}
                  >
                    <motion.div
                      animate={{
                        y: [0, -15, 0],
                        rotate: [0, 5, -5, 0],
                      }}
                      transition={{
                        duration: 4,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                    >
                      <BookIcon
                        sx={{
                          fontSize: 120,
                          color: "primary.main",
                          opacity: 0.3,
                          filter: "drop-shadow(0 4px 8px rgba(139, 92, 246, 0.2))",
                        }}
                      />
                    </motion.div>
                    <motion.div
                      animate={{
                        y: [0, 15, 0],
                        rotate: [0, -5, 5, 0],
                      }}
                      transition={{
                        duration: 5,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: 0.5,
                      }}
                    >
                      <MenuBookIcon
                        sx={{
                          fontSize: 80,
                          color: "primary.main",
                          opacity: 0.2,
                          filter: "drop-shadow(0 4px 8px rgba(139, 92, 246, 0.15))",
                        }}
                      />
                    </motion.div>
                  </Box>
                </Box>
              </Box>
            </ScrollReveal>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <ScrollReveal direction="left">
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 3,
                }}
              >
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                >
                  <Typography
                    variant="h2"
                    component="h2"
                    sx={{
                      fontWeight: 700,
                      fontSize: { xs: "2rem", sm: "3rem", md: "4rem" },
                      letterSpacing: "-0.02em",
                      background:
                        "linear-gradient(135deg, #000000 0%, rgba(139, 92, 246, 0.8) 100%)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                    }}
                  >
                    Diseñado para instituciones modernas
                  </Typography>
                </motion.div>
                <Typography
                  variant="body1"
                  color="text.secondary"
                  sx={{
                    fontSize: { xs: "1rem", sm: "1.125rem" },
                    lineHeight: 1.8,
                  }}
                >
                  Ofrecemos una solución completa para la gestión educativa
                  que se adapta a las necesidades de tu institución, desde
                  pequeñas academias hasta grandes universidades.
                </Typography>
                <Stack spacing={3} sx={{ mt: 2 }}>
                  {benefits.map((benefit, index) => (
                    <ScrollReveal
                      key={index}
                      delay={index * 0.1}
                      direction="right"
                    >
                      <BenefitItem benefit={benefit} index={index} />
                    </ScrollReveal>
                  ))}
                </Stack>
              </Box>
            </ScrollReveal>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}

