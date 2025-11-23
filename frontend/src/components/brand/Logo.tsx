"use client";

import { Box, Typography } from "@mui/material";
import { School as SchoolIcon } from "@mui/icons-material";

interface LogoProps {
  variant?: "default" | "compact" | "icon";
  color?: "primary" | "inherit" | "white";
  size?: "small" | "medium" | "large";
}

export function Logo({ variant = "default", color = "primary", size = "medium" }: LogoProps) {
  const iconSizes = {
    small: 24,
    medium: 32,
    large: 48,
  };

  const textSizes = {
    small: "h6",
    medium: "h5",
    large: "h4",
  };

  const iconSize = iconSizes[size];
  const textVariant = textSizes[size];

  if (variant === "icon") {
    return (
      <SchoolIcon
        sx={{
          fontSize: iconSize,
          color: color === "white" ? "#ffffff" : color === "primary" ? "primary.main" : "inherit",
        }}
      />
    );
  }

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1,
        textDecoration: "none",
      }}
    >
      <SchoolIcon
        sx={{
          fontSize: iconSize,
          color: color === "white" ? "#ffffff" : color === "primary" ? "primary.main" : "inherit",
        }}
      />
      {variant === "default" && (
        <Typography
          variant={textVariant as any}
          sx={{
            fontWeight: 700,
            color: color === "white" ? "#ffffff" : "inherit",
            letterSpacing: "-0.02em",
          }}
        >
          EduPlatform
        </Typography>
      )}
    </Box>
  );
}
