# Cursor Rules - Backend (NestJS)

## Principio Fundamental: Simplicidad y Legibilidad

**El código debe ser tan simple que cualquier desarrollador pueda entenderlo sin explicación.**

---

## Estructura de Módulos

```
src/
├── [module-name]/
│   ├── dto/
│   │   ├── create-[module].dto.ts
│   │   ├── update-[module].dto.ts
│   │   └── filter-[module].dto.ts
│   ├── entities/
│   │   └── [module].entity.ts
│   ├── [module].controller.ts
│   ├── [module].service.ts
│   ├── [module].module.ts
│   └── [module].spec.ts
```

---

## Reglas Específicas de NestJS

### Controllers

- **Una sola responsabilidad**: Solo manejan HTTP (request/response)
- **No lógica de negocio**: Toda la lógica va en Services
- **Validación automática**: Usar DTOs con class-validator
- **Decoradores claros**: `@Get()`, `@Post()`, `@UseGuards()`, `@ApiTags()`
- **Ejemplo de estructura simple**:

```typescript
@Controller("programs")
export class ProgramsController {
  constructor(private readonly programsService: ProgramsService) {}

  @Post()
  create(@Body() createDto: CreateProgramDto) {
    return this.programsService.create(createDto);
  }
}
```

### Services

- **Lógica de negocio pura**: Sin dependencias de HTTP
- **Métodos pequeños**: Una función = una acción clara
- **Nombres descriptivos**: `findProgramsByStatus()`, no `getData()`
- **Manejo de errores**: Lanzar excepciones de NestJS (`NotFoundException`, `BadRequestException`)
- **Sin lógica de base de datos compleja**: Usar QueryBuilder solo cuando sea necesario

### DTOs (Data Transfer Objects)

- **Validación explícita**: Cada campo debe tener decoradores de validación
- **Documentación Swagger**: Usar `@ApiProperty()` en todos los campos
- **Tipos claros**: No usar `any`, siempre tipar explícitamente
- **Ejemplo**:

```typescript
export class CreateProgramDto {
  @ApiProperty({ example: "Full Stack Development" })
  @IsString()
  @MinLength(3)
  name: string;
}
```

### Entities (TypeORM)

- **Una entidad = una tabla**: Relación 1:1 clara
- **Decoradores simples**: `@Column()`, `@PrimaryGeneratedColumn()`, `@CreateDateColumn()`
- **Relaciones explícitas**: `@OneToMany()`, `@ManyToOne()` con nombres claros
- **Sin lógica compleja**: Las entities son solo estructura de datos

### Guards

- **Un guard = una responsabilidad**: Autenticación O autorización, no ambos
- **Reutilizables**: Crear guards genéricos que se puedan aplicar a múltiples endpoints
- **Mensajes de error claros**: Si falla, el usuario debe saber por qué

### Pipes

- **Transformación simple**: Convertir tipos, validar formatos
- **No lógica de negocio**: Solo transformación de datos

### Exceptions

- **Usar excepciones de NestJS**: `NotFoundException`, `BadRequestException`, `UnauthorizedException`
- **Mensajes descriptivos**: "Program with ID 123 not found" no "Not found"
- **Códigos HTTP correctos**: 404 para no encontrado, 400 para bad request, etc.

---

## Convenciones de Código Backend

### Naming

- **Archivos**: `kebab-case` (program.service.ts, create-program.dto.ts)
- **Clases**: `PascalCase` (ProgramService, CreateProgramDto)
- **Variables/funciones**: `camelCase` (findPrograms, programId)
- **Constantes**: `UPPER_SNAKE_CASE` (MAX_PROGRAMS_PER_USER)
- **Interfaces**: `PascalCase` con prefijo `I` opcional (IProgramRepository)

### Funciones

- **Nombres verbales**: `get`, `create`, `update`, `delete`, `find`, `validate`
- **Una función = una acción**: No mezclar múltiples acciones
- **Máximo 30 líneas**: Si es más larga, dividirla
- **Parámetros claros**: Máximo 3-4 parámetros, usar objetos si hay más

### TypeScript

- **Tipado estricto**: No usar `any`, usar `unknown` si es necesario
- **Interfaces sobre tipos**: Preferir `interface` sobre `type` para objetos
- **Tipos explícitos en funciones**: No confiar en inferencia cuando no es obvio
- **Enums para constantes**: Usar `enum` para valores fijos

### Manejo de Errores

- **Try-catch solo cuando sea necesario**: No envolver todo en try-catch
- **Propagar errores apropiadamente**: Dejar que NestJS maneje los errores HTTP
- **Logging estructurado**: Usar `Logger` de NestJS con contexto
- **No silenciar errores**: Si capturas un error, haz algo con él o relánzalo

### Testing

- **Un test = un comportamiento**: Cada test debe verificar una cosa
- **Nombres descriptivos**: `should return 404 when program does not exist`
- **Arrange-Act-Assert**: Estructura clara en cada test
- **Mocks simples**: Mock solo lo necesario, no todo

---

## 🚫 Anti-Patrones a Evitar

- ❌ Lógica de negocio en controllers
- ❌ Queries SQL complejas en services (usar QueryBuilder o repositorios)
- ❌ DTOs sin validación
- ❌ Servicios que hacen demasiadas cosas
- ❌ Ignorar errores con `catch` vacío
- ❌ Usar `any` en TypeScript
- ❌ Controllers con más de 10 endpoints (dividir en módulos)

