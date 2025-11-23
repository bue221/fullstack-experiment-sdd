"use client";

import { Box, Container, Typography } from "@mui/material";
import { ScrollReveal } from "@/components/animations";
import { motion } from "framer-motion";
import { testimonials } from "../constants";
import { TestimonialCard } from "../components/TestimonialCard";

export function TestimonialsSection() {
  return (
    <Container maxWidth="lg" sx={{ py: { xs: 12, sm: 16 } }}>
      <ScrollReveal>
        <Box sx={{ textAlign: "center", mb: 8 }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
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
              Confiado por instituciones líderes
            </Typography>
          </motion.div>
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{
              fontSize: { xs: "1rem", sm: "1.125rem" },
              maxWidth: 600,
              mx: "auto",
            }}
          >
            Descubre lo que dicen nuestros usuarios sobre EduPlatform
          </Typography>
        </Box>
      </ScrollReveal>

      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 2,
          justifyContent: { xs: "center", md: "flex-start" },
        }}
      >
        {testimonials.map((testimonial, index) => (
          <ScrollReveal key={index} delay={index * 0.15}>
            <TestimonialCard testimonial={testimonial} index={index} />
          </ScrollReveal>
        ))}
      </Box>
    </Container>
  );
}

