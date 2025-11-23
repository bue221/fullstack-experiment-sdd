"use client";

import { Box } from "@mui/material";
import {
  LandingHeader,
  HeroSection,
  FeaturesSection,
  DesignSection,
  TestimonialsSection,
  FooterSection,
} from "@/features/landing";

export default function LandingPage() {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "background.default",
        position: "relative",
      }}
    >
      <LandingHeader />
      <HeroSection />
      <FeaturesSection />
      <DesignSection />
      <TestimonialsSection />
      <FooterSection />
    </Box>
  );
}
