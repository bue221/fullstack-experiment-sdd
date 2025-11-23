import { AuthProvider } from "@/contexts/AuthContext";
import { ToastProvider } from "@/contexts/ToastContext";
import { ThemeRegistry } from "@/theme/ThemeRegistry";
import { inter, roboto } from "@/theme/constants/fonts";
import "@/theme/styles/globals.css";
import type { Metadata, Viewport } from "next";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-icon.svg" />
      </head>
      <body
        className={`${inter.variable} ${roboto.variable} antialiased`}
        suppressHydrationWarning
      >
        <ThemeRegistry>
          <ToastProvider>
            <AuthProvider>{children}</AuthProvider>
          </ToastProvider>
        </ThemeRegistry>
      </body>
    </html>
  );
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "EduPlatform - Plataforma de Gestión Educativa",
  description:
    "Administra programas educativos, gestiona estudiantes y optimiza tu institución académica con nuestra plataforma moderna e intuitiva.",
  keywords: [
    "educación",
    "gestión académica",
    "plataforma educativa",
    "cursos",
    "estudiantes",
  ],
  authors: [{ name: "EduPlatform" }],
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", type: "image/x-icon" },
    ],
    apple: "/favicon.svg",
  },
  openGraph: {
    title: "EduPlatform - Plataforma de Gestión Educativa",
    description:
      "Administra programas educativos, gestiona estudiantes y optimiza tu institución académica.",
    type: "website",
  },
};
