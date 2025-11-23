"use client";

import { Box, Typography } from "@mui/material";
import { motion } from "framer-motion";
import { Stat } from "../types";
import { AnimatedCounter } from "./AnimatedCounter";

interface StatCardProps {
  stat: Stat;
  index: number;
}

export function StatCard({ stat, index }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 + 0.8, duration: 0.5 }}
      whileHover={{ scale: 1.05 }}
    >
      <Box>
        <Typography
          variant="h4"
          sx={{
            fontWeight: 700,
            mb: 0.5,
            fontSize: { xs: "1.5rem", sm: "2rem" },
            color: "#ffffff",
            background:
              "linear-gradient(135deg, #ffffff 0%, rgba(200, 200, 255, 0.95) 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            textShadow: "0 2px 8px rgba(255, 255, 255, 0.1)",
          }}
        >
          <AnimatedCounter value={stat.value} />
        </Typography>
        <Typography
          variant="body2"
          sx={{
            color: "rgba(255, 255, 255, 0.85)",
            fontSize: { xs: "0.75rem", sm: "0.875rem" },
            textShadow: "0 1px 4px rgba(0, 0, 0, 0.2)",
          }}
        >
          {stat.label}
        </Typography>
      </Box>
    </motion.div>
  );
}

