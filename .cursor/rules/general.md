# Cursor Rules - Reglas Generales del Proyecto

## Principio Fundamental: Simplicidad y Legibilidad

**El código debe ser tan simple que cualquier desarrollador pueda entenderlo sin explicación.**

- Si necesitas un comentario para explicar qué hace el código, el código no es suficientemente claro
- Prioriza la claridad sobre la "elegancia" o "inteligencia" del código
- Un código simple y directo es mejor que uno "inteligente" pero difícil de entender

---

## 🔄 Principios Compartidos

### Clean Code

- **Nombres descriptivos**: `findProgramsByStatus` no `getData`
- **Funciones pequeñas**: Una función hace una cosa
- **Sin duplicación**: DRY, pero no sobre-abstraer
- **Comentarios solo para "por qué"**: El código debe explicar el "qué"

### SOLID

- **Single Responsibility**: Una clase/componente = una responsabilidad
- **Open/Closed**: Abierto para extensión, cerrado para modificación
- **Liskov Substitution**: Las implementaciones deben ser intercambiables
- **Interface Segregation**: Interfaces pequeñas y específicas
- **Dependency Inversion**: Depender de abstracciones

### Testing

- **Cobertura mínima 60%**: Backend y frontend
- **Tests unitarios**: Para lógica de negocio
- **Tests de integración**: Para APIs y flujos completos
- **Tests claros**: Nombres descriptivos, estructura AAA

### Git Commits

- **Formato**: `type(scope): subject`
- **Types**: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`
- **Ejemplos**:
  - `feat(auth): add JWT authentication guard`
  - `fix(programs): correct pagination logic`
  - `refactor(ui): extract Button component`

---

## ✅ Checklist de Calidad

Antes de hacer commit, verificar:

- [ ] El código es fácil de leer y entender
- [ ] Los nombres son descriptivos y claros
- [ ] Las funciones son pequeñas y hacen una cosa
- [ ] No hay lógica duplicada
- [ ] Los errores se manejan apropiadamente
- [ ] Los tipos de TypeScript están correctos
- [ ] Los tests pasan y la cobertura es adecuada
- [ ] El código sigue las convenciones del proyecto

