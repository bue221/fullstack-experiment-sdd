"use client";

import { Box, Container, Typography } from "@mui/material";
import { ScrollReveal } from "@/components/animations";
import { motion } from "framer-motion";
import { features } from "../constants";
import { FeatureCard } from "../components/FeatureCard";

export function FeaturesSection() {
  return (
    <Container maxWidth="lg" sx={{ py: { xs: 12, sm: 16, md: 20 } }}>
      <ScrollReveal>
        <Box sx={{ textAlign: "center", mb: 10 }}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <Typography
              variant="h2"
              component="h2"
              sx={{
                fontWeight: 700,
                fontSize: { xs: "2rem", sm: "3rem", md: "4rem" },
                mb: 2,
                letterSpacing: "-0.02em",
                background:
                  "linear-gradient(135deg, #000000 0%, rgba(139, 92, 246, 0.8) 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Todo lo que necesitas para gestionar educación
            </Typography>
          </motion.div>
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{
              fontSize: { xs: "1rem", sm: "1.25rem" },
              maxWidth: 700,
              mx: "auto",
            }}
          >
            Una plataforma completa que se adapta a las necesidades de tu
            institución educativa
          </Typography>
        </Box>
      </ScrollReveal>

      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 4,
          justifyContent: { xs: "center", md: "flex-start" },
        }}
      >
        {features.map((feature, index) => (
          <ScrollReveal key={index} delay={index * 0.1}>
            <FeatureCard feature={feature} index={index} />
          </ScrollReveal>
        ))}
      </Box>
    </Container>
  );
}

