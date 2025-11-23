# Postman Collection

Esta carpeta contiene la documentación de la API en formato Postman Collection.

## Generar la Colección de Postman

Hay dos formas de generar la colección de Postman:

### Opción 1: Desde el servidor en ejecución (Recomendado)

Si el servidor está corriendo, puedes obtener la documentación directamente:

```bash
cd backend
npm run docs:postman:server
```

O con una URL personalizada:
```bash
API_URL=http://localhost:4001 npm run docs:postman:server
```

### Opción 2: Desde el código fuente

Genera la documentación directamente desde el código (puede requerir configuración de base de datos):

```bash
cd backend
npm run docs:postman
```

Ambos comandos:
1. Generan el documento OpenAPI desde la aplicación NestJS
2. Lo convierten a formato Postman Collection
3. Guardan ambos archivos en esta carpeta:
   - `openapi.json` - Especificación OpenAPI completa
   - `course-management-api.postman_collection.json` - Colección de Postman lista para importar

## Importar en Postman

1. Abre Postman
2. Haz clic en "Import" en la esquina superior izquierda
3. Selecciona el archivo `course-management-api.postman_collection.json`
4. La colección se importará con todos los endpoints documentados

## Variables de Entorno

Después de importar la colección, configura las variables de entorno en Postman:

1. Crea un nuevo entorno o usa el existente
2. Agrega las siguientes variables:
   - `API_BASE_URL`: `http://localhost:4001` (o la URL de tu servidor)
   - `TOKEN`: Tu JWT token (se actualizará automáticamente después del login)

Puedes usar el archivo `env.example.json` como referencia para la estructura de variables de entorno.

## Uso

1. **Login**: Primero ejecuta el endpoint `POST /auth/login` para obtener tu token JWT
2. **Token automático**: El token se guardará automáticamente en la variable `TOKEN` si configuras los scripts de Postman
3. **Endpoints protegidos**: Todos los endpoints protegidos usarán automáticamente el token JWT desde la variable `TOKEN`

## Notas

- La colección se genera automáticamente desde la documentación Swagger
- Si modificas los endpoints en el código, regenera la colección ejecutando `npm run docs:postman`
- El archivo `openapi.json` puede ser usado con otras herramientas que soporten OpenAPI 3.0

