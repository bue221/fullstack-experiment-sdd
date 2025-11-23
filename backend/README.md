# Backend - EduPlatform API

Backend desarrollado con NestJS que proporciona una API REST y GraphQL para la gestión de programas educativos y usuarios.

## 🚀 Stack Tecnológico

- **Framework**: NestJS 11.x
- **Lenguaje**: TypeScript 5.x
- **Base de Datos**: PostgreSQL 15
- **ORM**: Prisma 7.x
- **Autenticación**: JWT con Passport
- **Documentación**: Swagger/OpenAPI
- **Testing**: Jest

## 📋 Prerrequisitos

- Node.js 20.x (usar `.nvmrc` o verificar versión)
- PostgreSQL 15+ (o Docker)
- npm 9+ o yarn

## 🔧 Instalación

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar variables de entorno

Copia el archivo de ejemplo y configura las variables:

```bash
cp .env.example .env
```

Edita `.env` con tus configuraciones:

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
PORT=3001
NODE_ENV=development

# CORS
FRONTEND_URL=http://localhost:3000
```

### 3. Configurar Base de Datos

#### Opción A: Docker (Recomendado)

Desde la raíz del proyecto:

```bash
docker-compose -f infra/docker-compose.db.yml up -d
```

#### Opción B: PostgreSQL Local

Asegúrate de tener PostgreSQL corriendo y crea la base de datos:

```sql
CREATE DATABASE course_management;
```

### 4. Configurar Prisma

```bash
# Generar el cliente de Prisma
npm run prisma:generate

# Ejecutar migraciones
npm run prisma:migrate

# Poblar la base de datos con datos de prueba
npm run prisma:seed
```

El seed creará:
- 1 Usuario Admin: `admin@example.com` / `password123`
- 1 Usuario Estudiante: `student@example.com` / `password123`
- 2 Programas de ejemplo (uno ACTIVO y uno INACTIVO)

## 🎯 Scripts Disponibles

### Desarrollo

```bash
# Iniciar en modo desarrollo (watch mode)
npm run start:dev

# Iniciar en modo debug
npm run start:debug
```

### Producción

```bash
# Compilar el proyecto
npm run build

# Iniciar en modo producción
npm run start:prod
```

### Base de Datos (Prisma)

```bash
# Generar Prisma Client
npm run prisma:generate

# Crear y aplicar migraciones (desarrollo)
npm run prisma:migrate

# Aplicar migraciones (producción)
npm run prisma:migrate:deploy

# Abrir Prisma Studio (GUI para base de datos)
npm run prisma:studio

# Poblar base de datos con datos de prueba
npm run prisma:seed
```

### Testing

```bash
# Ejecutar tests unitarios
npm run test

# Ejecutar tests en modo watch
npm run test:watch

# Ejecutar tests e2e
npm run test:e2e

# Generar reporte de cobertura
npm run test:cov
```

### Calidad de Código

```bash
# Linter
npm run lint

# Formatear código
npm run format
```

## 📁 Estructura del Proyecto

```
backend/
├── prisma/
│   ├── schema.prisma          # Esquema de base de datos
│   ├── seed.ts                # Script de seeding
│   └── migrations/            # Migraciones de base de datos
├── src/
│   ├── auth/                  # Módulo de autenticación
│   │   ├── decorators/        # Decoradores personalizados
│   │   ├── dto/              # Data Transfer Objects
│   │   ├── guards/           # Guards de autenticación
│   │   └── strategies/       # Estrategias de Passport
│   ├── config/               # Configuraciones
│   ├── programs/             # Módulo de programas
│   ├── users/                # Módulo de usuarios
│   ├── prisma/               # Módulo Prisma Service
│   ├── app.module.ts         # Módulo raíz
│   └── main.ts               # Punto de entrada
├── test/                     # Tests e2e
└── dist/                     # Código compilado (generado)
```

## 🔐 Autenticación

El sistema utiliza JWT (JSON Web Tokens) para autenticación.

### Flujo de Autenticación

1. **Login**: POST `/auth/login` con `email` y `password`
2. **Respuesta**: Recibe un token JWT
3. **Uso**: Incluir token en header: `Authorization: Bearer <token>`

### Roles

- **ADMIN**: Acceso completo al sistema
- **STUDENT**: Acceso limitado a sus propios datos

## 📚 API Endpoints

### Autenticación

- `POST /auth/login` - Iniciar sesión
- `POST /auth/register` - Registrar nuevo usuario (solo ADMIN)

### Programas

- `GET /programs` - Listar programas (con filtros y paginación)
- `GET /programs/:id` - Obtener programa por ID
- `POST /programs` - Crear programa (solo ADMIN)
- `PATCH /programs/:id` - Actualizar programa (solo ADMIN)
- `DELETE /programs/:id` - Eliminar programa (solo ADMIN)

### Usuarios

- `GET /users` - Listar usuarios (solo ADMIN)
- `GET /users/:id` - Obtener usuario por ID
- `POST /users` - Crear usuario (solo ADMIN)
- `PATCH /users/:id` - Actualizar usuario (solo ADMIN)
- `DELETE /users/:id` - Eliminar usuario (solo ADMIN)

### GraphQL

- Endpoint: `/graphql`
- Playground: `/graphql` (desarrollo)

Query de ejemplo:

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

## 📖 Documentación API

Cuando el servidor esté corriendo, accede a:

- **Swagger UI**: `http://localhost:3001/api`
- **GraphQL Playground**: `http://localhost:3001/graphql`

## 🐳 Docker

### Build de la imagen

```bash
docker build -t eduplatform-backend .
```

### Ejecutar con Docker Compose

Desde la raíz del proyecto:

```bash
docker-compose -f infra/docker-compose.yml up backend
```

## 🔒 Seguridad

- ✅ Autenticación JWT
- ✅ Hashing de contraseñas con bcrypt
- ✅ Validación de datos con class-validator
- ✅ Guards para protección de rutas
- ✅ CORS configurado
- ✅ Variables de entorno para secretos

## 🧪 Testing

El proyecto incluye tests unitarios y e2e. La cobertura objetivo es del 60% mínimo.

```bash
# Ver cobertura
npm run test:cov
```

## 🚢 Despliegue

### Variables de Entorno de Producción

Asegúrate de configurar:

- `NODE_ENV=production`
- `JWT_SECRET`: Clave secreta fuerte y única
- Variables de base de datos de producción
- `FRONTEND_URL`: URL del frontend en producción

### Health Checks

El endpoint `/health` está disponible para verificar el estado del servicio.

## 📝 Notas Adicionales

- El proyecto utiliza TypeScript strict mode
- Las migraciones de Prisma se aplican automáticamente en producción con `prisma:migrate:deploy`
- Se recomienda usar Prisma Studio para gestión visual de datos en desarrollo

## 🤝 Contribución

1. Crear una rama desde `main`
2. Hacer cambios y commits descriptivos
3. Ejecutar tests y linter
4. Crear Pull Request

## 📄 Licencia

Este proyecto es parte de una prueba técnica.
