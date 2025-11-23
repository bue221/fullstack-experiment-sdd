# EduPlatform - Sistema de Gestión de Cursos

![Coverage](https://img.shields.io/badge/Coverage-%3E%3D60%25-brightgreen)
![Lighthouse](https://img.shields.io/badge/Lighthouse-%3E%3D70-blue)

Sistema completo de gestión de programas educativos desarrollado con Next.js y NestJS. Permite a los administradores gestionar cursos y asignar usuarios, mientras que los estudiantes pueden inscribirse y visualizar sus programas asignados.

## 📋 Tabla de Contenidos

- [Descripción](#-descripción)
- [Cómo Funciona](#-cómo-funciona)
- [Arquitectura](#-arquitectura)
- [Requisitos](#-requisitos)
- [Inicio Rápido](#-inicio-rápido)
- [Flujo de la Aplicación](#-flujo-de-la-aplicación)
- [Stack Tecnológico](#-stack-tecnológico)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Variables de Entorno](#-variables-de-entorno)
- [Usuarios de Prueba](#-usuarios-de-prueba)
- [Documentación API](#-documentación-api)
- [Testing](#-testing)
- [Despliegue](#-despliegue)
- [Notas del Reto](#-notas-del-reto)

## 🎯 Descripción

EduPlatform es una aplicación full-stack que proporciona un sistema completo de gestión de programas educativos. El sistema incluye:

- **Autenticación JWT**: Login/logout con persistencia de sesión
- **Gestión de Programas**: CRUD completo con filtros y paginación
- **Gestión de Usuarios**: Asignación de usuarios a programas
- **Control de Acceso**: Roles (ADMIN y STUDENT) con permisos diferenciados
- **API REST y GraphQL**: Múltiples formas de consumir los datos
- **Interfaz Moderna**: UI responsiva con Material-UI y animaciones

## 🔄 Cómo Funciona

### Arquitectura General

El sistema sigue una arquitectura de tres capas:

1. **Frontend (Next.js)**: Interfaz de usuario con App Router, Context API para estado global, y protección de rutas
2. **Backend (NestJS)**: API REST y GraphQL con autenticación JWT, validación de datos, y control de roles
3. **Base de Datos (PostgreSQL)**: Almacenamiento persistente con Prisma ORM

### Flujo de Autenticación

1. El usuario ingresa credenciales en el frontend
2. El frontend envía las credenciales al endpoint `/auth/login`
3. El backend valida las credenciales contra la base de datos
4. Si son válidas, el backend genera un JWT token
5. El frontend almacena el token en `localStorage`
6. En cada petición protegida, el frontend incluye el token en el header `Authorization`
7. El backend valida el token y verifica los permisos según el rol del usuario

### Control de Acceso por Roles

- **ADMIN**: Acceso completo a todas las funcionalidades (CRUD de programas y usuarios)
- **STUDENT**: Acceso limitado a visualizar sus propios datos y programas asignados

## 🏗️ Arquitectura

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (Next.js)                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Landing    │  │    Login     │  │  Dashboard   │      │
│  │    Page      │  │              │  │              │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │         AuthContext (Estado Global)                 │   │
│  │         - Token Management                          │   │
│  │         - User State                                │   │
│  └──────────────────────────────────────────────────────┘   │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTP/HTTPS
                       │ JWT Token
                       │
┌──────────────────────▼──────────────────────────────────────┐
│                    Backend (NestJS)                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │   Auth       │  │  Programs    │  │    Users     │    │
│  │  Module      │  │   Module    │  │    Module    │    │
│  └──────────────┘  └──────────────┘  └──────────────┘    │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐ │
│  │         Guards & Middleware                          │ │
│  │         - JWT Auth Guard                             │ │
│  │         - Role Guard                                 │ │
│  └──────────────────────────────────────────────────────┘ │
└──────────────────────┬──────────────────────────────────────┘
                       │ Prisma ORM
                       │
┌──────────────────────▼──────────────────────────────────────┐
│              PostgreSQL Database                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │    Users     │  │  Programs   │  │ Enrollments  │    │
│  └──────────────┘  └──────────────┘  └──────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

## 📦 Requisitos

### Prerrequisitos del Sistema

- **Node.js**: Versión 20.x o superior
- **npm**: Versión 9.x o superior (o yarn)
- **PostgreSQL**: Versión 15+ (o Docker)
- **Docker** (opcional pero recomendado): Versión 20.x o superior
- **Docker Compose** (opcional): Para ejecutar todo el stack

### Verificar Versiones

```bash
node --version    # Debe ser v20.x o superior
npm --version     # Debe ser 9.x o superior
docker --version  # Si usas Docker
```

## 🚀 Inicio Rápido

### Opción 1: Docker Compose (Recomendado)

La forma más rápida de iniciar todo el sistema:

```bash
# Desde la raíz del proyecto
cd infra
docker compose up -d
```

Esto iniciará automáticamente:
- ✅ PostgreSQL en el puerto `5432`
- ✅ Backend (NestJS) en el puerto `4001`
- ✅ Frontend (Next.js) en el puerto `4000`
- ✅ Migraciones de base de datos
- ✅ Datos de prueba (seed)

**URLs de acceso:**
- Frontend: http://localhost:4000
- Backend API: http://localhost:4001
- Swagger: http://localhost:4001/api
- GraphQL Playground: http://localhost:4001/graphql

### Opción 2: Desarrollo Local (Sin Docker)

#### 1. Configurar Base de Datos

**Con Docker (solo DB):**
```bash
cd infra
docker compose -f docker-compose.db.yml up -d
```

**O PostgreSQL local:**
```bash
# Crear base de datos
createdb course_management
```

#### 2. Configurar Backend

```bash
cd backend

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus configuraciones

# Generar Prisma Client
npm run prisma:generate

# Ejecutar migraciones
npm run prisma:migrate

# Poblar datos de prueba
npm run prisma:seed

# Iniciar servidor de desarrollo
npm run start:dev
```

El backend estará disponible en `http://localhost:4001`

#### 3. Configurar Frontend

```bash
cd frontend

# Instalar dependencias
npm install

# Configurar variables de entorno
# Crear .env.local con:
# NEXT_PUBLIC_API_URL=http://localhost:4001

# Iniciar servidor de desarrollo
npm run dev
```

El frontend estará disponible en `http://localhost:4000`

## 🔀 Flujo de la Aplicación

### Diagrama de Secuencia - Flujo Completo de Autenticación y Operaciones

```mermaid
sequenceDiagram
    participant U as Usuario
    participant F as Frontend<br/>(Next.js)
    participant A as AuthContext
    participant B as Backend<br/>(NestJS)
    participant G as JWT Guard
    participant DB as PostgreSQL<br/>(Prisma)

    Note over U,DB: 1. FLUJO DE AUTENTICACIÓN
    U->>F: Accede a /login
    U->>F: Ingresa email y password
    F->>A: login(email, password)
    A->>B: POST /auth/login<br/>{email, password}
    B->>DB: Buscar usuario por email
    DB-->>B: Usuario encontrado
    B->>B: Validar password (bcrypt)
    alt Credenciales válidas
        B->>B: Generar JWT token
        B-->>A: {access_token}
        A->>A: Guardar token en localStorage
        A->>B: GET /users/me<br/>(con token en header)
        B->>G: Validar JWT token
        G->>DB: Verificar usuario existe
        DB-->>G: Usuario válido
        G-->>B: Usuario autenticado
        B-->>A: Datos del usuario
        A->>A: Guardar usuario en estado
        A-->>F: Usuario autenticado
        F->>F: Redirigir a /dashboard
    else Credenciales inválidas
        B-->>A: Error 401
        A-->>F: Mostrar error
    end

    Note over U,DB: 2. FLUJO DE OPERACIONES PROTEGIDAS
    U->>F: Accede a /dashboard/programs
    F->>A: Verificar autenticación
    A->>A: Obtener token de localStorage
    A->>B: GET /programs<br/>Authorization: Bearer <token>
    B->>G: Validar JWT token
    G->>DB: Verificar usuario y rol
    DB-->>G: Usuario ADMIN
    G-->>B: Autorizado
    B->>DB: Consultar programas<br/>(con filtros/paginación)
    DB-->>B: Lista de programas
    B-->>A: {programs: [...], total: N}
    A-->>F: Datos recibidos
    F->>U: Mostrar lista de programas

    Note over U,DB: 3. FLUJO DE CREACIÓN (ADMIN)
    U->>F: Crea nuevo programa
    F->>A: createProgram(data)
    A->>B: POST /programs<br/>Authorization: Bearer <token><br/>{name, description, ...}
    B->>G: Validar JWT y rol ADMIN
    G-->>B: Autorizado
    B->>B: Validar datos (DTO)
    B->>DB: Crear programa
    DB-->>B: Programa creado
    B-->>A: {id, name, ...}
    A-->>F: Programa creado
    F->>U: Mostrar confirmación

    Note over U,DB: 4. FLUJO DE ASIGNACIÓN DE USUARIO
    U->>F: Asigna usuario a programa
    F->>A: enrollUser(userId, programId)
    A->>B: POST /users/:id/enrollments<br/>Authorization: Bearer <token><br/>{programId}
    B->>G: Validar JWT y rol ADMIN
    G-->>B: Autorizado
    B->>DB: Crear enrollment
    DB-->>B: Enrollment creado
    B-->>A: {enrollment: {...}}
    A-->>F: Usuario asignado
    F->>U: Mostrar confirmación

    Note over U,DB: 5. FLUJO DE LOGOUT
    U->>F: Click en logout
    F->>A: logout()
    A->>A: Eliminar token de localStorage
    A->>A: Limpiar estado de usuario
    A-->>F: Usuario deslogueado
    F->>F: Redirigir a /login
```

## 🛠️ Stack Tecnológico

### Frontend
- **Framework**: Next.js 16.x (App Router)
- **Lenguaje**: TypeScript 5.x
- **UI Library**: Material-UI (MUI) 7.x
- **Formularios**: React Hook Form + Zod
- **HTTP Client**: Axios
- **Estado**: React Context API
- **Animaciones**: Framer Motion
- **Estilos**: Tailwind CSS 4.x + Emotion

### Backend
- **Framework**: NestJS 11.x
- **Lenguaje**: TypeScript 5.x
- **Base de Datos**: PostgreSQL 15
- **ORM**: Prisma 7.x
- **Autenticación**: JWT con Passport
- **Validación**: class-validator, class-transformer
- **Documentación**: Swagger/OpenAPI
- **Testing**: Jest

### DevOps
- **Contenedores**: Docker & Docker Compose
- **CI/CD**: GitHub Actions
- **Versionado**: Git

## 📁 Estructura del Proyecto

```
prueba-tecnica-fullstack-b-bue221/
├── backend/                 # API NestJS
│   ├── prisma/              # Esquema y migraciones
│   ├── src/
│   │   ├── auth/            # Módulo de autenticación
│   │   ├── programs/        # Módulo de programas
│   │   ├── users/           # Módulo de usuarios
│   │   └── config/          # Configuraciones
│   └── test/                # Tests
│
├── frontend/                # Aplicación Next.js
│   ├── src/
│   │   ├── app/             # App Router (páginas)
│   │   ├── components/      # Componentes compartidos
│   │   ├── features/        # Features modulares
│   │   ├── contexts/         # React Contexts
│   │   ├── lib/             # Utilidades y API client
│   │   └── types/           # Tipos TypeScript
│   └── public/              # Archivos estáticos
│
├── infra/                   # Configuración Docker
│   ├── docker-compose.yml   # Stack completo
│   └── docker-compose.db.yml # Solo base de datos
│
└── postman/                 # Colección Postman
    └── course-management-api.postman_collection.json
```

## 🔐 Variables de Entorno

### Backend (.env)

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=course_management

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=24h

# Server
PORT=4001
NODE_ENV=development

# CORS
FRONTEND_URL=http://localhost:4000
```

### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:4001
```

## 👥 Usuarios de Prueba

El seed crea automáticamente los siguientes usuarios:

### Administradores
- **Email**: `admin@example.com`
- **Password**: `password123`
- **Rol**: ADMIN

- **Email**: `admin2@example.com`
- **Password**: `admin456`
- **Rol**: ADMIN

### Estudiantes
- **Email**: `student@example.com`
- **Password**: `password123`
- **Rol**: STUDENT

- **Email**: `student1@example.com` a `student20@example.com`
- **Password**: `student123`
- **Rol**: STUDENT

## 📚 Documentación API

### Swagger UI
Cuando el backend esté corriendo, accede a:
- **URL**: http://localhost:4001/api
- Incluye documentación interactiva de todos los endpoints REST

### GraphQL Playground
- **URL**: http://localhost:4001/graphql
- Permite ejecutar queries y mutations de GraphQL

### Ejemplo de Query GraphQL

```graphql
query {
  programs(filter: { status: ACTIVE }, page: { skip: 0, take: 10 }) {
    items {
      id
      name
      description
      startDate
      status
    }
    total
  }
}
```

### Colección Postman
Incluye una colección completa de Postman en `postman/course-management-api.postman_collection.json` con:
- Endpoints de autenticación
- CRUD de programas
- CRUD de usuarios
- Variables de entorno de ejemplo

## 🧪 Testing

### Backend

```bash
cd backend

# Tests unitarios
npm run test

# Tests en modo watch
npm run test:watch

# Tests e2e
npm run test:e2e

# Cobertura de código
npm run test:cov
```

**Cobertura objetivo**: ≥ 60%

### Frontend

```bash
cd frontend

# Linter
npm run lint
```

## 🚢 Despliegue

### Variables de Producción

Asegúrate de configurar:

**Backend:**
- `NODE_ENV=production`
- `JWT_SECRET`: Clave secreta fuerte y única
- Variables de base de datos de producción
- `FRONTEND_URL`: URL del frontend en producción

**Frontend:**
- `NEXT_PUBLIC_API_URL`: URL del backend en producción
- `NODE_ENV=production`

### Plataformas Recomendadas

- **Frontend**: Vercel (optimizado para Next.js), Netlify, AWS Amplify
- **Backend**: AWS EC2, AWS Lambda, Railway, Render
- **Base de Datos**: AWS RDS, Supabase, Railway PostgreSQL

### Health Checks

- **Backend**: `GET /health` - Verifica estado del servicio
- **Frontend**: Disponible en la raíz `/`

---

## 📝 Notas del Reto

### 1) Contexto

Se desea desarrollar un curso para diferentes usuarios. Tu reto consiste en recrear desde cero un módulo que permita al usuario registrarse al curso y al administrador asignar a cada usuario un curso especifico, lo anterior desarrollado en un sistema de gestión con backend escalable, frontend modular y despliegue productivo.

### 2) Alcance del reto

Desarrolla un MVP funcional desde cero, con el siguiente stack obligatorio:

•	Frontend: React.js (Next.js 14+ preferido)

•	Backend: Node.js (NestJS o Express estructurado)

•	Base de datos: PostgreSQL o MongoDB (usa ORM/ODM moderno)

•	Integraciones: APIs REST y GraphQL

•	Autenticación: JWT o AWS Cognito (a elección, documenta el flujo)

•	Despliegue: AWS (Amplify / Lambda / API Gateway / EC2) o plataforma equivalente

Este proyecto debe demostrar que dominas todo el ciclo: diseño, desarrollo, seguridad, testing, documentación y despliegue.

### 3) Requisitos funcionales mínimos

**Entidades**

•	Program: { id, name, description, startDate, status }

•	User: { id, programId, fullName, email }

**Flujos requeridos**

   a.	Autenticación: login/logout; persistencia de sesión; protección de rutas privadas
   
   b.	CRUD Cursos: crear, listar (con filtro y paginación), editar, eliminar.
   
   c.	Usuarios del curso: crear y listar usuarios vinculados a un curso.
   
   d.	GraphQL: consulta programs(filter, page) que devuelva { items { id name } total }.
   
   e.	Validaciones: formularios con control de errores y feedback al usuario.
   
   f.	Control de acceso: endpoints seguros con middleware/guard.

### 4) Requisitos técnicos y de calidad

**Frontend**

•	Next.js 14+ (React 18, preferible App Router)

•	Redux Toolkit o Context API con hooks personalizados

•	Validaciones de formularios con librería profesional (Formik/Yup o React Hook Form)

•	Lazy loading y optimización básica de rendimiento (Lighthouse > 70)

**Backend**

•	NestJS modular (controllers, services, guards, DTOs, pipes) o Express con arquitectura por capas.

•	Implementación de middleware de errores y validaciones.

•	Manejo seguro de variables de entorno.

•	Tests unitarios y de integración (mínimo 60% cobertura).

**Integraciones y despliegue**

•	API REST + GraphQL.

•	Implementar CORS, autenticación JWT, y control de roles.

•	Despliegue funcional: backend y frontend accesibles públicamente.

### 5) Entregables

1.	Repositorio GitHub (monorepo o carpetas separadas):

o	frontend/ → código Next.js.

o	backend/ → código Node.js.

2.	README completo, con:

o	Instrucciones claras para ejecutar localmente.

o	Diagrama o breve descripción de la arquitectura.

o	Variables de entorno necesarias (.env.example).

o	Usuarios de prueba (si aplica Cognito).

o	URLs públicas de despliegue.

o	Resumen de decisiones técnicas y priorización.

3.	Colección Postman (CRUD y autenticación).

4.	Script de datos semilla.

5.	Pruebas automatizadas (Jest) y reporte de cobertura.

6.	Video de demostración (máx. 8 minutos) mostrando flujo completo: login → CRUD → GraphQL → despliegue.

### 6) Criterios de evaluación

| Área                         | Peso | Criterios clave                                                                 |
|------------------------------|------|----------------------------------------------------------------------------------|
| **Arquitectura y diseño**    | 25%  | Modularidad, separación de responsabilidades, buenas prácticas.                 |
| **Frontend**                 | 20%  | React/Next, manejo de estado, validaciones, rendimiento, UX.                   |
| **Backend**                  | 20%  | API REST/GraphQL, seguridad, validación, autenticación, testing.               |
| **Calidad del código**       | 15%  | Lint, tipado, organización, legibilidad.                                       |
| **Despliegue y CI/CD**       | 10%  | Funcionamiento público y documentación.                                        |
| **Documentación y presentación** | 10% | Claridad del README, explicaciones, video demo.                               |

Aprobación: ≥ 80 puntos sobre 100.

### 7) Plazos y condiciones

•	Tiempo total disponible: 48 horas (2 días) desde la recepción del reto.

•	Modo de entrega: envía por correo a proyectos@globalmfoundation.org:

o	Enlace al repositorio GitHub (público o con acceso otorgado).

o	URLs de despliegue (frontend y backend).

o	Video de demostración (YouTube no listado o Loom).

Este reto está diseñado para simular un entorno real de entrega ágil bajo presión. La evaluación considerará tanto la calidad técnica como tu capacidad para priorizar y entregar una versión funcional dentro del tiempo asignado.

### 8) Reglas

•	Se permite consultar documentación y usar librerías estándar.

•	Se prohíbe el uso de plantillas completas o código generado automáticamente (por ejemplo, proyectos boilerplate preconstruidos).

•	Todo el código debe ser tuyo y original.

•	No publiques claves o secretos reales.

### 9) Recomendaciones

•	Empieza por definir el flujo de autenticación y los modelos de datos.

•	Planifica las 48h: 60% desarrollo, 20% testing, 20% documentación/despliegue.

•	Usa commits claros para mostrar progreso.

•	Si algo no alcanza, explica en el README cómo lo resolverías en una siguiente iteración.

**Objetivo del reto**: Evaluar tu dominio del stack completo, tu criterio técnico, tu capacidad para entregar valor en un plazo corto y tu habilidad para comunicar decisiones de desarrollo.
