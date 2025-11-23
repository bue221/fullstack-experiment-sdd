# Cursor Rules - Frontend (Next.js)

## Principio Fundamental: Simplicidad y Legibilidad

**El código debe ser tan simple que cualquier desarrollador pueda entenderlo sin explicación.**

---

## Estructura de Componentes

```
src/
├── app/                    # App Router (Next.js 14+)
│   ├── (auth)/            # Route groups
│   ├── programs/
│   └── layout.tsx
├── components/
│   ├── ui/                # Componentes base reutilizables
│   ├── forms/             # Componentes de formularios
│   └── layout/           # Componentes de layout
├── contexts/              # Context API para estado global
├── hooks/                 # Custom hooks
├── lib/                   # Utilidades y configuraciones
└── types/                 # TypeScript types/interfaces
```

---

## Reglas Específicas de Next.js

### Server Components vs Client Components

- **Server Components por defecto**: Usar `'use client'` solo cuando sea necesario
- **Client Components cuando**: Necesitas interactividad, hooks, eventos, estado local
- **Marcar explícitamente**: Siempre usar `'use client'` al inicio si es necesario
- **Separación clara**: Server Components para datos, Client Components para UI interactiva

### Componentes

- **Un componente = una responsabilidad**: Un componente hace una cosa bien
- **Componentes pequeños**: Máximo 100 líneas, preferiblemente < 50
- **Props claras**: Tipar todas las props con TypeScript
- **Composición sobre herencia**: Construir componentes complejos con componentes simples
- **Ejemplo de estructura**:

```typescript
// Componente simple y claro
interface ButtonProps {
  label: string;
  onClick: () => void;
  variant?: "primary" | "secondary";
}

export function Button({ label, onClick, variant = "primary" }: ButtonProps) {
  return (
    <button onClick={onClick} className={getButtonStyles(variant)}>
      {label}
    </button>
  );
}
```

### Hooks Personalizados

- **Lógica reutilizable**: Si usas la misma lógica en 2+ componentes, crear un hook
- **Nombres descriptivos**: `usePrograms`, `useAuth`, `useFormValidation`
- **Una responsabilidad**: Un hook hace una cosa
- **Retornar objetos claros**: `{ data, loading, error }` no arrays confusos
- **Ejemplo**:

```typescript
export function usePrograms() {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPrograms()
      .then(setPrograms)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return { programs, loading, error };
}
```

### Context API

- **Estado global mínimo**: Solo para estado que realmente se comparte
- **Contextos pequeños**: Un contexto = un dominio (AuthContext, ProgramsContext)
- **Providers claros**: Un provider por contexto, nombres descriptivos
- **No abusar**: No usar Context para todo, preferir props cuando sea posible

### Formularios

- **React Hook Form**: Usar para todos los formularios
- **Validación con Zod**: Esquemas de validación separados y reutilizables
- **Mensajes de error claros**: Mostrar errores cerca del campo, mensajes descriptivos
- **Ejemplo**:

```typescript
const schema = z.object({
  name: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
  email: z.string().email("Email inválido"),
});

const {
  register,
  handleSubmit,
  formState: { errors },
} = useForm({
  resolver: zodResolver(schema),
});
```

### Manejo de Estado

- **useState para estado local**: Estado que solo afecta un componente
- **Context para estado compartido**: Estado que múltiples componentes necesitan
- **No usar Redux a menos que sea necesario**: Context API suele ser suficiente
- **Estado derivado**: Calcular en lugar de almacenar cuando sea posible

### Fetching de Datos

- **Server Components para datos**: Usar `async` en Server Components
- **useEffect para Client Components**: Solo cuando sea necesario
- **Loading states claros**: Siempre mostrar estados de carga
- **Error boundaries**: Manejar errores apropiadamente
- **Ejemplo Server Component**:

```typescript
export default async function ProgramsPage() {
  const programs = await fetchPrograms();
  return <ProgramsList programs={programs} />;
}
```

---

## Convenciones de Código Frontend

### Naming

- **Componentes**: `PascalCase` (Button, ProgramsList)
- **Archivos de componentes**: `PascalCase.tsx` (Button.tsx, ProgramsList.tsx)
- **Hooks**: `camelCase` con prefijo `use` (usePrograms, useAuth)
- **Utilidades**: `camelCase` (formatDate, validateEmail)
- **Constantes**: `UPPER_SNAKE_CASE` (MAX_ITEMS_PER_PAGE)

### Componentes

- **Props interface al inicio**: Definir tipos antes del componente
- **Destructuring de props**: Siempre destructurar props en la firma
- **Default props**: Usar valores por defecto en la destructuración
- **Children cuando sea necesario**: Tipar `children` explícitamente

### TypeScript

- **Tipar todo**: Props, estados, funciones, hooks
- **Interfaces para objetos**: Preferir `interface` sobre `type`
- **Tipos para uniones**: Usar `type` para uniones y tipos complejos
- **No usar `any`**: Usar `unknown` si el tipo es realmente desconocido

### Estilos

- **Tailwind CSS**: Usar clases de Tailwind, no CSS inline
- **Clases semánticas**: `btn-primary` no `blue-button`
- **Componentes de UI reutilizables**: Crear componentes base (Button, Input, Card)
- **Responsive por defecto**: Diseñar mobile-first

### Performance

- **Lazy loading de componentes**: `dynamic()` para componentes pesados
- **Imágenes optimizadas**: Usar `next/image` siempre
- **Memo cuando sea necesario**: `React.memo()` solo si hay problemas de performance
- **Evitar re-renders innecesarios**: Usar `useMemo` y `useCallback` con cuidado

### Manejo de Errores

- **Error boundaries**: Para errores de renderizado
- **Try-catch en async**: Capturar errores en funciones async
- **Mensajes user-friendly**: No mostrar mensajes técnicos al usuario
- **Estados de error claros**: Mostrar qué salió mal y cómo solucionarlo

---

## 🚫 Anti-Patrones a Evitar

- ❌ Componentes gigantes (> 200 líneas)
- ❌ Lógica de negocio en componentes
- ❌ Props drilling excesivo (usar Context)
- ❌ Estado global para todo (usar props cuando sea posible)
- ❌ `any` en TypeScript
- ❌ Efectos innecesarios o dependencias incorrectas
- ❌ Server Components con `'use client'` innecesario
- ❌ Fetching de datos en Client Components cuando se puede hacer en Server Components

