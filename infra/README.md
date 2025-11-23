# Docker Setup - Course Management System

Este directorio contiene la configuración de Docker Compose para levantar todo el stack de la aplicación.

## 🚀 Inicio Rápido

Para levantar todos los contenedores (base de datos, backend y frontend):

```bash
cd infra
docker compose up -d
```

> **Nota**: Se recomienda usar `docker compose` (sin guion) que es la versión moderna. Si tu versión de Docker es antigua, puedes usar `docker-compose` (con guion).

Esto iniciará:
- **PostgreSQL** en el puerto `5432`
- **Backend (NestJS)** en el puerto `4001`
- **Frontend (Next.js)** en el puerto `4000`

## 📋 Proceso de Inicialización

Cuando el contenedor del backend se inicia por primera vez, automáticamente:

1. ⏳ Espera a que la base de datos esté lista (healthcheck)
2. 🔧 Genera el cliente de Prisma
3. 📦 Ejecuta las migraciones de Prisma
4. 🌱 Ejecuta el seed con datos de prueba (si `SKIP_SEED` no está configurado)
5. 🎯 Inicia la aplicación NestJS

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

# Seed (opcional)
SKIP_SEED=false  # true para omitir el seed
```

Si no se proporcionan, se usarán los valores por defecto.

### Configuración mediante archivo .env

Puedes crear un archivo `.env` en el directorio `infra/` con tus variables:

```bash
# infra/.env
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=course_management
JWT_SECRET=your-secret-key-change-in-production
FRONTEND_URL=http://localhost:4000
NEXT_PUBLIC_API_URL=http://localhost:4001
```

Docker Compose leerá automáticamente este archivo.

## 🛠️ Comandos Útiles

### Ver logs de todos los servicios

```bash
docker compose logs -f
```

### Ver logs de un servicio específico

```bash
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f postgres
```

### Ver estado de los servicios

```bash
docker compose ps
```

### Detener todos los contenedores

```bash
docker compose down
```

### Detener y eliminar volúmenes (⚠️ elimina datos)

```bash
docker compose down -v
```

### Reconstruir las imágenes

```bash
docker compose build --no-cache
```

### Reconstruir y reiniciar un servicio específico

```bash
docker compose build --no-cache backend
docker compose up -d backend
```

### Reiniciar un servicio específico

```bash
docker compose restart backend
docker compose restart frontend
```

### Ejecutar comandos dentro de un contenedor

```bash
# Backend
docker compose exec backend sh

# Frontend
docker compose exec frontend sh

# Base de datos
docker compose exec postgres psql -U postgres -d course_management
```

## 🔄 Omitir el Seed

Si deseas omitir el seed en el inicio (por ejemplo, si ya tienes datos):

```bash
SKIP_SEED=true docker compose up -d
```

O agregar la variable al archivo `.env`:

```bash
SKIP_SEED=true
```

## 🐛 Solución de Problemas

### El backend no puede conectarse a la base de datos

Verifica que:
1. El servicio de postgres esté corriendo: `docker compose ps`
2. Los healthchecks estén pasando: `docker compose logs postgres`
3. Las variables de entorno de conexión sean correctas
4. El backend esté esperando a que la base de datos esté lista (debería aparecer "✅ Database is ready!" en los logs)

### El seed falla

Si el seed falla porque los datos ya existen, puedes:
1. Omitir el seed con `SKIP_SEED=true`
2. Eliminar el volumen y recrear: `docker compose down -v && docker compose up -d`

El script de inicio está configurado para continuar aunque el seed falle, así que la aplicación debería iniciar de todas formas.

### Error: "The datasource property `url` is no longer supported"

Este error indica que estás usando Prisma 7. La configuración ya está actualizada para usar `prisma.config.js` en lugar de definir la URL en el schema. Si ves este error, verifica que:
1. El archivo `prisma.config.js` existe en el backend
2. La variable `DATABASE_URL` esté configurada correctamente

### Error: "Cannot find module '/app/dist/main.js'"

Este error indica que la ruta del archivo principal es incorrecta. La aplicación compilada está en `dist/src/main.js`. El script de inicio ya está configurado correctamente.

### Reconstruir después de cambios en el código

```bash
# Reconstruir solo el backend
docker compose build --no-cache backend
docker compose up -d backend

# Reconstruir solo el frontend
docker compose build --no-cache frontend
docker compose up -d frontend

# Reconstruir todo
docker compose build --no-cache
docker compose up -d
```

### Verificar que los servicios estén saludables

```bash
# Ver estado de salud
docker compose ps

# Verificar healthcheck del backend
curl http://localhost:4001

# Verificar healthcheck del frontend
curl http://localhost:4000
```

## 📍 URLs de Acceso

Una vez que todo esté corriendo:

- **Frontend**: http://localhost:4000
- **Backend API**: http://localhost:4001
- **Swagger Documentation**: http://localhost:4001/api
- **GraphQL Playground**: http://localhost:4001/graphql (si está configurado)

## 🗄️ Base de Datos

### Solo Base de Datos (desarrollo local)

Si solo necesitas la base de datos para desarrollo local:

```bash
docker compose -f docker-compose.db.yml up -d
```

### Acceder a la base de datos

```bash
# Conectarse a PostgreSQL
docker compose exec postgres psql -U postgres -d course_management

# O desde fuera del contenedor (si tienes psql instalado)
psql -h localhost -U postgres -d course_management
```

### Resetear la base de datos

```bash
# Eliminar volúmenes y recrear
docker compose down -v
docker compose up -d

# O solo resetear la base de datos
docker compose exec postgres psql -U postgres -d course_management -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"
docker compose restart backend  # Esto ejecutará las migraciones automáticamente
```

## 🔐 Seguridad

### Variables de Entorno en Producción

⚠️ **IMPORTANTE**: Nunca uses los valores por defecto en producción:

- Cambia `JWT_SECRET` por un valor seguro y aleatorio
- Cambia las credenciales de la base de datos
- Usa variables de entorno o un gestor de secretos (AWS Secrets Manager, HashiCorp Vault, etc.)

### Ejemplo de configuración segura

```bash
# Generar un JWT_SECRET seguro
openssl rand -base64 32

# Usar en .env
JWT_SECRET=<tu-secret-generado>
DB_PASSWORD=<password-seguro>
```

## 🚀 CI/CD con GitHub Actions

El proyecto incluye un workflow de GitHub Actions (`.github/workflows/ci.yml`) que:

1. Ejecuta lint en backend y frontend
2. Ejecuta tests unitarios del backend
3. Construye las imágenes Docker
4. Ejecuta tests de integración con docker-compose
5. Ejecuta tests E2E

El workflow replica exactamente la configuración de Docker Compose, por lo que si funciona localmente, debería funcionar en CI.

### Ejecutar el workflow localmente

Puedes usar [act](https://github.com/nektos/act) para ejecutar los workflows localmente:

```bash
# Instalar act
brew install act  # macOS
# o
curl https://raw.githubusercontent.com/nektos/act/master/install.sh | sudo bash

# Ejecutar el workflow
act push
```

## 📝 Notas Técnicas

### Arquitectura de Contenedores

```
┌─────────────────────────────────────────┐
│         Docker Network                  │
│         (app-network)                   │
│                                          │
│  ┌──────────┐  ┌──────────┐           │
│  │ Frontend  │  │ Backend  │           │
│  │ :4000     │  │ :4001    │           │
│  └──────────┘  └────┬──────┘           │
│                     │                   │
│              ┌──────▼──────┐           │
│              │  PostgreSQL │           │
│              │    :5432    │           │
│              └─────────────┘           │
└─────────────────────────────────────────┘
```

### Persistencia de Datos

- Los datos de la base de datos persisten en el volumen `postgres_data`
- Si eliminas el volumen (`docker compose down -v`), perderás todos los datos
- El seed se ejecuta automáticamente en cada inicio del backend (a menos que `SKIP_SEED=true`)
- Las migraciones se ejecutan automáticamente antes del seed

### Healthchecks

Todos los servicios tienen healthchecks configurados:

- **PostgreSQL**: Verifica que `pg_isready` responda
- **Backend**: Verifica que responda en `http://localhost:4001`
- **Frontend**: Verifica que responda en `http://localhost:4000`

Los servicios esperan a que sus dependencias estén saludables antes de iniciar.

### Prisma 7 Configuration

El proyecto usa Prisma 7, que requiere:

- `prisma.config.js` para la configuración del datasource (en lugar de definir `url` en `schema.prisma`)
- El cliente de Prisma se genera automáticamente durante el inicio del backend
- Las migraciones se ejecutan con `prisma migrate deploy`

## 🔄 Actualización y Mantenimiento

### Actualizar dependencias

```bash
# Backend
cd backend
npm update
npm ci

# Frontend
cd frontend
npm update
npm ci
```

Luego reconstruye las imágenes:

```bash
cd infra
docker compose build --no-cache
docker compose up -d
```

### Ver versiones de los servicios

```bash
docker compose images
docker compose version
```

## 📚 Recursos Adicionales

- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [NestJS Documentation](https://docs.nestjs.com/)
- [Next.js Documentation](https://nextjs.org/docs)

## 🆘 Soporte

Si encuentras problemas:

1. Revisa los logs: `docker compose logs -f`
2. Verifica el estado: `docker compose ps`
3. Reconstruye las imágenes: `docker compose build --no-cache`
4. Consulta la sección de [Solución de Problemas](#-solución-de-problemas)
