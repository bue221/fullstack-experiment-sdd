"use client";

import { IconButton, IconButtonProps } from "@mui/material";
import { motion } from "framer-motion";
import { ReactNode } from "react";

interface SocialIconButtonProps extends IconButtonProps {
  icon: ReactNode;
  index: number;
}

export function SocialIconButton({
  icon,
  index,
  ...iconButtonProps
}: SocialIconButtonProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.3 }}
      whileHover={{
        scale: 1.2,
        y: -5,
        rotate: [0, -10, 10, -10, 0],
      }}
      whileTap={{ scale: 0.9 }}
    >
      <IconButton
        {...iconButtonProps}
        sx={{
          transition: "all 0.3s",
          ...iconButtonProps.sx,
        }}
      >
        {icon}
      </IconButton>
    </motion.div>
  );
}

