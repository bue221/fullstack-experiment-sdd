# Docker Setup - Course Management System

Este directorio contiene la configuración de Docker Compose para levantar todo el stack de la aplicación.

## 🚀 Inicio Rápido

Para levantar todos los contenedores (base de datos, backend y frontend):

```bash
cd infra
docker-compose up -d
```

Esto iniciará:
- **PostgreSQL** en el puerto `5432`
- **Backend (NestJS)** en el puerto `4001`
- **Frontend (Next.js)** en el puerto `4000`

## 📋 Proceso de Inicialización

Cuando el contenedor del backend se inicia por primera vez, automáticamente:

1. ⏳ Espera a que la base de datos esté lista
2. 📦 Ejecuta las migraciones de Prisma
3. 🌱 Ejecuta el seed con datos de prueba
4. 🎯 Inicia la aplicación NestJS

### Datos de Prueba (Seed)

El seed crea automáticamente:

- **2 Usuarios Admin:**
  - `admin@example.com` / `admin123`
  - `admin2@example.com` / `admin456`

- **20 Usuarios Estudiante:**
  - `student1@example.com` a `student20@example.com` / `student123`

- **3 Programas:**
  - Full Stack Development Bootcamp
  - Data Science & Machine Learning
  - Cybersecurity Fundamentals

- **20 Inscripciones** distribuidas entre los programas

## 🔧 Variables de Entorno

Puedes configurar las siguientes variables de entorno (opcionales):

```bash
# Base de datos
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=course_management
DB_PORT=5432

# JWT
JWT_SECRET=your-secret-key-change-in-production

# URLs
FRONTEND_URL=http://localhost:4000
NEXT_PUBLIC_API_URL=http://localhost:4001
```

Si no se proporcionan, se usarán los valores por defecto.

## 🛠️ Comandos Útiles

### Ver logs de todos los servicios

```bash
docker-compose logs -f
```

### Ver logs de un servicio específico

```bash
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres
```

### Detener todos los contenedores

```bash
docker-compose down
```

### Detener y eliminar volúmenes (⚠️ elimina datos)

```bash
docker-compose down -v
```

### Reconstruir las imágenes

```bash
docker-compose build --no-cache
```

### Reiniciar un servicio específico

```bash
docker-compose restart backend
```

## 🔄 Omitir el Seed

Si deseas omitir el seed en el inicio (por ejemplo, si ya tienes datos):

```bash
SKIP_SEED=true docker-compose up -d
```

O agregar la variable al archivo `.env` o `docker-compose.yml`.

## 🐛 Solución de Problemas

### El backend no puede conectarse a la base de datos

Verifica que:
1. El servicio de postgres esté corriendo: `docker-compose ps`
2. Los healthchecks estén pasando: `docker-compose logs postgres`
3. Las variables de entorno de conexión sean correctas

### El seed falla

Si el seed falla porque los datos ya existen, puedes:
1. Omitir el seed con `SKIP_SEED=true`
2. Eliminar el volumen y recrear: `docker-compose down -v && docker-compose up -d`

### Reconstruir después de cambios en el código

```bash
docker-compose build --no-cache backend
docker-compose up -d backend
```

## 📍 URLs de Acceso

Una vez que todo esté corriendo:

- **Frontend**: http://localhost:4000
- **Backend API**: http://localhost:4001
- **Swagger Documentation**: http://localhost:4001/api
- **GraphQL Playground**: http://localhost:4001/graphql

## 🗄️ Base de Datos

### Solo Base de Datos (desarrollo local)

Si solo necesitas la base de datos para desarrollo local:

```bash
docker-compose -f docker-compose.db.yml up -d
```

### Acceder a la base de datos

```bash
docker-compose exec postgres psql -U postgres -d course_management
```

## 📝 Notas

- Los datos de la base de datos persisten en el volumen `postgres_data`
- El seed se ejecuta automáticamente en cada inicio del backend (a menos que `SKIP_SEED=true`)
- Las migraciones se ejecutan automáticamente antes del seed
- El backend espera automáticamente a que la base de datos esté lista antes de iniciar

