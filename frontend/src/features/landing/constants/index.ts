"use client";

import {
  Analytics as AnalyticsIcon,
  People as PeopleIcon,
  School as SchoolIcon,
  Security as SecurityIcon,
  Speed as SpeedIcon,
  Support as SupportIcon,
} from "@mui/icons-material";
import { Feature, Stat, Testimonial, FooterLinks } from "../types";

export const features: Feature[] = [
  {
    icon: <SchoolIcon sx={{ fontSize: 48 }} />,
    title: "Gestión de Programas",
    description:
      "Crea y administra programas educativos de manera eficiente con herramientas intuitivas y potentes.",
    color: "#000000",
    bgColor: "#f6f6f6",
    image: "📚",
  },
  {
    icon: <PeopleIcon sx={{ fontSize: 48 }} />,
    title: "Gestión de Estudiantes",
    description:
      "Asigna estudiantes a programas, gestiona inscripciones y sigue el progreso académico en tiempo real.",
    color: "#000000",
    bgColor: "#f0f0f0",
    image: "👥",
  },
  {
    icon: <SecurityIcon sx={{ fontSize: 48 }} />,
    title: "Seguridad Avanzada",
    description:
      "Sistema de roles y permisos que garantiza la seguridad de la información académica con encriptación.",
    color: "#000000",
    bgColor: "#e8e8e8",
    image: "🔒",
  },
  {
    icon: <SpeedIcon sx={{ fontSize: 48 }} />,
    title: "Rápido y Eficiente",
    description:
      "Interfaz moderna y optimizada para una experiencia de usuario excepcional y sin fricciones.",
    color: "#000000",
    bgColor: "#f6f6f6",
    image: "⚡",
  },
  {
    icon: <AnalyticsIcon sx={{ fontSize: 48 }} />,
    title: "Análisis y Reportes",
    description:
      "Visualiza métricas y estadísticas de tus programas educativos con dashboards interactivos.",
    color: "#000000",
    bgColor: "#f0f0f0",
    image: "📊",
  },
  {
    icon: <SupportIcon sx={{ fontSize: 48 }} />,
    title: "Soporte Completo",
    description:
      "Documentación completa y soporte técnico dedicado para resolver cualquier duda o problema.",
    color: "#000000",
    bgColor: "#e8e8e8",
    image: "💬",
  },
];

export const stats: Stat[] = [
  { value: "10K+", label: "Estudiantes activos" },
  { value: "500+", label: "Programas creados" },
  { value: "99.9%", label: "Tiempo de actividad" },
  { value: "24/7", label: "Soporte disponible" },
];

export const testimonials: Testimonial[] = [
  {
    name: "María González",
    role: "Directora Académica",
    company: "Universidad Tecnológica",
    content:
      "EduPlatform ha transformado completamente la forma en que gestionamos nuestros programas. La interfaz es intuitiva y el soporte excepcional.",
    avatar: "MG",
    rating: 5,
  },
  {
    name: "Carlos Rodríguez",
    role: "Coordinador de Estudios",
    company: "Instituto Superior",
    content:
      "La facilidad para asignar estudiantes y gestionar inscripciones nos ha ahorrado horas de trabajo. Altamente recomendado.",
    avatar: "CR",
    rating: 5,
  },
  {
    name: "Ana Martínez",
    role: "Administradora",
    company: "Centro Educativo",
    content:
      "El sistema de reportes y análisis nos permite tomar decisiones informadas. Es exactamente lo que necesitábamos.",
    avatar: "AM",
    rating: 5,
  },
];

export const benefits: string[] = [
  "Gestión centralizada de programas educativos",
  "Asignación automática de estudiantes a cursos",
  "Panel de control intuitivo y fácil de usar",
  "Seguridad avanzada con autenticación robusta",
  "Interfaz responsive para todos los dispositivos",
  "Actualizaciones en tiempo real",
];

export const footerLinks: FooterLinks = {
  producto: [
    { label: "Características", href: "#features" },
    { label: "Precios", href: "#pricing" },
    { label: "Seguridad", href: "#security" },
    { label: "Actualizaciones", href: "#updates" },
  ],
  recursos: [
    { label: "Documentación", href: "#docs" },
    { label: "Guías", href: "#guides" },
    { label: "Blog", href: "#blog" },
    { label: "Soporte", href: "#support" },
  ],
  empresa: [
    { label: "Sobre nosotros", href: "#about" },
    { label: "Carreras", href: "#careers" },
    { label: "Contacto", href: "#contact" },
    { label: "Prensa", href: "#press" },
  ],
};

