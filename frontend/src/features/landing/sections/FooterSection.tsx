"use client";

import { Logo } from "@/components/brand/Logo";
import {
  Box,
  Container,
  Divider,
  Grid,
  Link,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import {
  Email as EmailIcon,
  GitHub as GitHubIcon,
  LinkedIn as LinkedInIcon,
  Twitter as TwitterIcon,
} from "@mui/icons-material";
import { footerLinks } from "../constants";
import { SocialIconButton } from "../components/SocialIconButton";

const socialIcons = [
  { Icon: TwitterIcon, delay: 0 },
  { Icon: LinkedInIcon, delay: 0.1 },
  { Icon: GitHubIcon, delay: 0.2 },
  { Icon: EmailIcon, delay: 0.3 },
];

export function FooterSection() {
  const theme = useTheme();

  return (
    <Box
      sx={{
        bgcolor: "background.dark",
        color: "text.light",
        borderTop: `1px solid ${theme.palette.divider}`,
      }}
    >
      <Container maxWidth="lg" sx={{ py: { xs: 6, sm: 8 } }}>
        <Grid container spacing={6}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Box sx={{ mb: 3 }}>
              <Logo variant="default" color="white" size="medium" />
            </Box>
            <Typography
              variant="body2"
              sx={{ opacity: 0.8, mb: 3, maxWidth: 300 }}
            >
              Plataforma de gestión educativa moderna e intuitiva para
              instituciones de todos los tamaños.
            </Typography>
            <Box sx={{ display: "flex", gap: 1 }}>
              {socialIcons.map(({ Icon, delay }, index) => (
                <SocialIconButton
                  key={index}
                  icon={<Icon />}
                  index={index}
                  sx={{
                    color: "text.light",
                    "&:hover": {
                      bgcolor: "rgba(255, 255, 255, 0.15)",
                      transform: "translateY(-2px)",
                    },
                  }}
                />
              ))}
            </Box>
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 2 }}>
            <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
              Producto
            </Typography>
            <Stack spacing={1.5}>
              {footerLinks.producto.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  sx={{
                    color: "text.light",
                    opacity: 0.8,
                    textDecoration: "none",
                    fontSize: "0.875rem",
                    "&:hover": { opacity: 1, textDecoration: "underline" },
                  }}
                >
                  {link.label}
                </Link>
              ))}
            </Stack>
          </Grid>
          <Grid size={{ xs: 6, sm: 4, md: 2 }}>
            <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
              Recursos
            </Typography>
            <Stack spacing={1.5}>
              {footerLinks.recursos.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  sx={{
                    color: "text.light",
                    opacity: 0.8,
                    textDecoration: "none",
                    fontSize: "0.875rem",
                    "&:hover": { opacity: 1, textDecoration: "underline" },
                  }}
                >
                  {link.label}
                </Link>
              ))}
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, sm: 4, md: 2 }}>
            <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
              Empresa
            </Typography>
            <Stack spacing={1.5}>
              {footerLinks.empresa.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  sx={{
                    color: "text.light",
                    opacity: 0.8,
                    textDecoration: "none",
                    fontSize: "0.875rem",
                    "&:hover": { opacity: 1, textDecoration: "underline" },
                  }}
                >
                  {link.label}
                </Link>
              ))}
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
              Contacto
            </Typography>
            <Stack spacing={1.5}>
              <Typography
                variant="body2"
                sx={{ opacity: 0.8, fontSize: "0.875rem" }}
              >
                soporte@eduplatform.com
              </Typography>
              <Typography
                variant="body2"
                sx={{ opacity: 0.8, fontSize: "0.875rem" }}
              >
                +34 900 123 456
              </Typography>
            </Stack>
          </Grid>
        </Grid>
        <Divider sx={{ my: 6, borderColor: "rgba(255, 255, 255, 0.1)" }} />
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            justifyContent: "space-between",
            alignItems: "center",
            gap: 2,
          }}
        >
          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            © {new Date().getFullYear()} EduPlatform. Todos los derechos
            reservados.
          </Typography>
          <Box sx={{ display: "flex", gap: 3 }}>
            <Link
              href="#privacy"
              sx={{
                color: "text.light",
                opacity: 0.8,
                textDecoration: "none",
                fontSize: "0.875rem",
                "&:hover": { opacity: 1 },
              }}
            >
              Privacidad
            </Link>
            <Link
              href="#terms"
              sx={{
                color: "text.light",
                opacity: 0.8,
                textDecoration: "none",
                fontSize: "0.875rem",
                "&:hover": { opacity: 1 },
              }}
            >
              Términos
            </Link>
            <Link
              href="#cookies"
              sx={{
                color: "text.light",
                opacity: 0.8,
                textDecoration: "none",
                fontSize: "0.875rem",
                "&:hover": { opacity: 1 },
              }}
            >
              Cookies
            </Link>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}

