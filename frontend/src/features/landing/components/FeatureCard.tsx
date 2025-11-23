"use client";

import { Card, CardContent, Typography, Box, useTheme } from "@mui/material";
import { motion } from "framer-motion";
import { Feature } from "../types";

interface FeatureCardProps {
  feature: Feature;
  index: number;
}

export function FeatureCard({ feature, index }: FeatureCardProps) {
  const theme = useTheme();

  return (
    <motion.div
      whileHover={{
        y: -12,
        scale: 1.02,
      }}
      whileTap={{ scale: 0.98 }}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{
        hover: { duration: 0.3, ease: "easeOut" },
        initial: { delay: index * 0.1, duration: 0.5 },
      }}
      style={{ display: "flex" }}
    >
      <Card
        sx={{
          width: { xs: "100%", sm: 300, md: 320 },
          maxWidth: { xs: "100%", sm: 400, md: 380 },
          height: "100%",
          minHeight: 400,
          display: "flex",
          flexDirection: "column",
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          border: `1px solid ${theme.palette.divider}`,
          bgcolor: "background.paper",
          position: "relative",
          overflow: "hidden",
          "&::before": {
            content: '""',
            position: "absolute",
            top: 0,
            left: "-100%",
            width: "100%",
            height: "100%",
            background: `linear-gradient(90deg, transparent, rgba(139, 92, 246, 0.1), transparent)`,
            transition: "left 0.5s",
          },
          "&:hover": {
            boxShadow: `0 12px 40px rgba(139, 92, 246, 0.15), 0 0 0 1px ${feature.color}40`,
            borderColor: feature.color,
            transform: "translateY(-4px)",
            "&::before": {
              left: "100%",
            },
          },
        }}
      >
        <CardContent
          sx={{
            p: 4,
            display: "flex",
            flexDirection: "column",
            flex: 1,
            gap: 2,
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              mb: 2,
            }}
          >
            <motion.div
              whileHover={{
                scale: 1.1,
                rotate: [0, -5, 5, -5, 0],
              }}
              transition={{
                scale: { duration: 0.2 },
                rotate: { duration: 0.5 },
              }}
            >
              <Box
                sx={{
                  color: feature.color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  p: 2,
                  borderRadius: 2,
                  bgcolor: feature.bgColor,
                  width: 64,
                  height: 64,
                  transition: "all 0.3s",
                }}
              >
                {feature.icon}
              </Box>
            </motion.div>
            <motion.div
              animate={{
                y: [0, -8, 0],
                rotate: [0, 5, -5, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
                delay: index * 0.2,
              }}
            >
              <Box
                sx={{
                  fontSize: 48,
                  lineHeight: 1,
                  display: "inline-block",
                }}
              >
                {feature.image}
              </Box>
            </motion.div>
          </Box>
          <Typography
            variant="h5"
            component="h3"
            sx={{
              fontWeight: 600,
              mb: 1.5,
              color: "text.primary",
            }}
          >
            {feature.title}
          </Typography>
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{
              lineHeight: 1.7,
              flex: 1,
              fontSize: "0.9375rem",
            }}
          >
            {feature.description}
          </Typography>
        </CardContent>
      </Card>
    </motion.div>
  );
}

