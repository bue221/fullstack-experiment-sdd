"use client";

import { Box, Typography } from "@mui/material";
import { CheckCircle as CheckCircleIcon } from "@mui/icons-material";
import { motion } from "framer-motion";

interface BenefitItemProps {
  benefit: string;
  index: number;
}

export function BenefitItem({ benefit, index }: BenefitItemProps) {
  return (
    <motion.div
      whileHover={{ x: 8 }}
      transition={{ duration: 0.2 }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-start",
          gap: 2,
        }}
      >
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          whileInView={{ scale: 1, rotate: 0 }}
          viewport={{ once: true }}
          transition={{
            delay: index * 0.1,
            duration: 0.5,
            type: "spring",
            stiffness: 200,
          }}
          whileHover={{
            scale: 1.2,
            rotate: 360,
            transition: { duration: 0.5 },
          }}
        >
          <CheckCircleIcon
            sx={{
              color: "primary.main",
              mt: 0.5,
              fontSize: { xs: 24, sm: 28 },
              flexShrink: 0,
              filter: "drop-shadow(0 2px 4px rgba(139, 92, 246, 0.3))",
            }}
          />
        </motion.div>
        <Typography
          variant="body1"
          sx={{
            fontSize: { xs: "0.875rem", sm: "1rem" },
            lineHeight: 1.7,
          }}
        >
          {benefit}
        </Typography>
      </Box>
    </motion.div>
  );
}

