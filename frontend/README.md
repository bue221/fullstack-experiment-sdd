# Frontend - EduPlatform

Frontend desarrollado con Next.js 16 que proporciona una interfaz moderna y responsiva para la gestión de programas educativos.

## 🚀 Stack Tecnológico

- **Framework**: Next.js 16.x (App Router)
- **Lenguaje**: TypeScript 5.x
- **UI Library**: Material-UI (MUI) 7.x
- **Animaciones**: Framer Motion
- **Formularios**: React Hook Form + Zod
- **HTTP Client**: Axios
- **Estado**: React Context API
- **Estilos**: Tailwind CSS 4.x + Emotion

## 📋 Prerrequisitos

- Node.js 20.x (usar `.nvmrc` o verificar versión)
- npm 9+ o yarn
- Backend API corriendo (ver [Backend README](../backend/README.md))

## 🔧 Instalación

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar variables de entorno

Crea un archivo `.env.local` en la raíz de `frontend/`:

```env
# API Backend URL
NEXT_PUBLIC_API_URL=http://localhost:4001
```

### 3. Iniciar servidor de desarrollo

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:4000`

## 🎯 Scripts Disponibles

```bash
# Desarrollo (con hot reload)
npm run dev

# Build para producción
npm run build

# Iniciar versión de producción
npm run start

# Linter
npm run lint
```

## 📁 Estructura del Proyecto

```
frontend/
├── src/
│   ├── app/                  # Next.js App Router
│   │   ├── landing/          # Página de landing
│   │   ├── login/            # Página de login
│   │   ├── dashboard/        # Dashboard principal
│   │   └── layout.tsx        # Layout principal
│   ├── components/           # Componentes compartidos
│   │   ├── animations/       # Componentes de animación
│   │   ├── brand/            # Componentes de marca
│   │   ├── layout/           # Componentes de layout
│   │   └── ui/               # Componentes UI básicos
│   ├── features/             # Features modulares
│   │   ├── auth/             # Feature de autenticación
│   │   ├── landing/          # Feature de landing page
│   │   ├── programs/         # Feature de programas
│   │   └── users/            # Feature de usuarios
│   ├── lib/                  # Librerías y utilidades
│   │   └── api/              # Cliente API y servicios
│   ├── contexts/             # React Contexts
│   ├── types/                # Tipos TypeScript
│   ├── utils/                # Funciones utilitarias
│   └── theme/                # Configuración de tema MUI
├── public/                   # Archivos estáticos
└── next.config.ts            # Configuración de Next.js
```

## 🎨 Características

### Arquitectura Modular

El proyecto está organizado por **features**, siguiendo el patrón Feature-Sliced Design:

- Cada feature es independiente y autocontenida
- Componentes, tipos, hooks y servicios agrupados por feature
- Fácil mantenimiento y escalabilidad

### Autenticación

- Login con validación de formularios
- Persistencia de sesión con tokens JWT
- Protección de rutas privadas
- Logout funcional

### Gestión de Programas

- ✅ Listado con paginación y filtros
- ✅ Creación de programas
- ✅ Edición de programas
- ✅ Eliminación de programas
- ✅ Vista detallada

### Gestión de Usuarios

- ✅ Listado de usuarios
- ✅ Asignación de usuarios a programas
- ✅ Creación de usuarios

### Landing Page

- Hero section con animaciones
- Sección de características
- Testimonios
- Diseño moderno y responsivo

## 🎭 Componentes Principales

### Features

- `features/auth`: Autenticación completa
- `features/landing`: Landing page modularizada
- `features/programs`: CRUD de programas
- `features/users`: Gestión de usuarios

### Componentes Compartidos

- `components/animations`: ScrollReveal, FadeIn
- `components/brand`: Logo component
- `components/layout`: Header, Navigation

## 🔐 Variables de Entorno

```env
# URL del backend API
NEXT_PUBLIC_API_URL=http://localhost:4001
```

**Nota**: Variables que comienzan con `NEXT_PUBLIC_` son accesibles en el cliente.

## 🎨 Tema y Estilos

El proyecto usa Material-UI con un tema personalizado:

- Colores: Paleta negra personalizada
- Tipografía: Fuentes optimizadas
- Componentes: Tema consistente en toda la app

Los estilos están en `src/theme/constants/`.

## 📱 Responsive Design

La aplicación es completamente responsiva:

- **Mobile First**: Diseñado primero para móviles
- **Breakpoints**: Usando breakpoints de MUI
- **Adaptive UI**: Componentes que se adaptan al tamaño de pantalla

## 🚀 Optimizaciones

- ✅ Server Components cuando es posible
- ✅ Client Components solo cuando es necesario
- ✅ Lazy loading de imágenes
- ✅ Optimización de fuentes con `next/font`
- ✅ Code splitting automático

## 🐳 Docker

### Build de la imagen

```bash
docker build -t eduplatform-frontend .
```

### Ejecutar con Docker Compose

Desde la raíz del proyecto:

```bash
docker-compose -f infra/docker-compose.yml up frontend
```

## 🧪 Testing

```bash
# Linter
npm run lint
```

## 🚢 Despliegue

### Variables de Producción

Configura en tu plataforma de despliegue:

```env
NEXT_PUBLIC_API_URL=https://api.yourapp.com
NODE_ENV=production
```

### Build de Producción

```bash
npm run build
npm run start
```

### Plataformas Recomendadas

- **Vercel**: Despliegue optimizado para Next.js
- **Netlify**: Alternativa con buen soporte
- **AWS Amplify**: Para integración con AWS

## 📝 Convenciones de Código

### Componentes

- **Server Components por defecto**: Usar `'use client'` solo cuando sea necesario
- **Componentes pequeños**: Máximo 100 líneas, preferiblemente < 50
- **Props tipadas**: Todas las props con TypeScript

### Naming

- **Componentes**: `PascalCase` (Button, ProgramsList)
- **Hooks**: `camelCase` con prefijo `use` (usePrograms, useAuth)
- **Utilidades**: `camelCase` (formatDate, validateEmail)

### Archivos

- **Componentes**: `PascalCase.tsx` (Button.tsx)
- **Hooks**: `camelCase.ts` (usePrograms.ts)
- **Utilidades**: `camelCase.ts` (date.utils.ts)

## 🔒 Seguridad

- ✅ Validación de formularios en cliente y servidor
- ✅ Tokens JWT almacenados de forma segura
- ✅ Protección CSRF implícita con Next.js
- ✅ Sanitización de inputs

## 📚 Recursos

- [Next.js Documentation](https://nextjs.org/docs)
- [Material-UI Documentation](https://mui.com/)
- [Framer Motion](https://www.framer.com/motion/)
- [React Hook Form](https://react-hook-form.com/)

## 🤝 Contribución

1. Crear una rama desde `main`
2. Hacer cambios y commits descriptivos
3. Ejecutar linter antes de commit
4. Crear Pull Request

## 📄 Licencia

Este proyecto es parte de una prueba técnica.
