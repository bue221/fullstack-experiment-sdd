"use client";

import { ArrowForward as ArrowForwardIcon } from "@mui/icons-material";
import { Button, ButtonProps } from "@mui/material";
import { motion } from "framer-motion";
import { ReactNode } from "react";

interface AnimatedButtonProps extends Omit<ButtonProps, "endIcon"> {
  children: ReactNode;
  showArrow?: boolean;
  delay?: number;
}

export function AnimatedButton({
  children,
  showArrow = false,
  delay = 0,
  ...buttonProps
}: AnimatedButtonProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.5 }}
    >
      <Button
        {...buttonProps}
        endIcon={
          showArrow ? (
            <motion.div
              animate={{ x: [0, 4, 0] }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <ArrowForwardIcon />
            </motion.div>
          ) : undefined
        }
        sx={{
          textTransform: "none",
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          ...buttonProps.sx,
        }}
      >
        {children}
      </Button>
    </motion.div>
  );
}

