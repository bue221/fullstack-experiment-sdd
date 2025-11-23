"use client";

import { motion } from "framer-motion";
import { Box, BoxProps } from "@mui/material";

interface FadeInProps extends BoxProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
}

export function FadeIn({ children, delay = 0, duration = 0.6, ...boxProps }: FadeInProps) {
  return (
    <Box {...boxProps}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration, delay }}
      >
        {children}
      </motion.div>
    </Box>
  );
}
