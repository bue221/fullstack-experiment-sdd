"use client";

import {
  Avatar,
  Box,
  Card,
  CardContent,
  Divider,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import { Star as StarIcon } from "@mui/icons-material";
import { motion } from "framer-motion";
import { Testimonial } from "../types";

interface TestimonialCardProps {
  testimonial: Testimonial;
  index: number;
}

export function TestimonialCard({
  testimonial,
  index,
}: TestimonialCardProps) {
  const theme = useTheme();

  return (
    <motion.div
      whileHover={{
        y: -8,
        scale: 1.02,
        transition: { duration: 0.3 },
      }}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{
        delay: index * 0.15,
        duration: 0.5,
      }}
    >
      <Card
        sx={{
          width: "100%",
          minWidth: { xs: "100%", sm: 300, md: 300 },
          maxWidth: { xs: "100%", sm: 400, md: 340 },
          height: "100%",
          minHeight: 320,
          display: "flex",
          flexDirection: "column",
          border: `1px solid ${theme.palette.divider}`,
          bgcolor: "background.paper",
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          position: "relative",
          overflow: "hidden",
          "&:hover": {
            boxShadow: "0 12px 40px rgba(0, 0, 0, 0.1)",
            transform: "translateY(-4px)",
            borderColor: "primary.main",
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
          <Stack direction="row" spacing={0.5} sx={{ mb: 1 }}>
            {[...Array(testimonial.rating)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{
                  delay: index * 0.15 + i * 0.1,
                  duration: 0.3,
                  type: "spring",
                  stiffness: 200,
                }}
                whileHover={{
                  scale: 1.3,
                  rotate: 360,
                  transition: { duration: 0.5 },
                }}
              >
                <StarIcon
                  sx={{
                    color: "#fbbf24",
                    fontSize: 20,
                    filter: "drop-shadow(0 2px 4px rgba(251, 191, 36, 0.4))",
                  }}
                />
              </motion.div>
            ))}
          </Stack>
          <Typography
            variant="body1"
            sx={{
              lineHeight: 1.7,
              fontStyle: "italic",
              color: "text.secondary",
              flex: 1,
              fontSize: "0.9375rem",
            }}
          >
            "{testimonial.content}"
          </Typography>
          <Divider sx={{ my: 2 }} />
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              flexShrink: 0,
            }}
          >
            <motion.div
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ duration: 0.2 }}
            >
              <Avatar
                sx={{
                  bgcolor: "primary.main",
                  width: 48,
                  height: 48,
                  boxShadow: "0 4px 12px rgba(139, 92, 246, 0.3)",
                }}
              >
                {testimonial.avatar}
              </Avatar>
            </motion.div>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 600, fontSize: "0.875rem" }}
              >
                {testimonial.name}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ fontSize: "0.75rem" }}
              >
                {testimonial.role} · {testimonial.company}
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </motion.div>
  );
}

