# CU-02 — Listar reportes en la bandeja del inspector

| Campo | Valor |
|-------|-------|
| **ID** | CU-02 |
| **Nombre** | Listar reportes con filtros |
| **Actor principal** | Inspector municipal |
| **Precondición** | Existen reportes en la BD. |
| **Postcondición de éxito** | Se muestra la lista filtrada con imagen, severidad y estado de cada reporte. |
| **Prioridad** | Alta |
| **Requisitos cubiertos** | RF-04, RF-08 |

## Historia de usuario
> Como **inspector municipal**, quiero **listar y filtrar reportes por estado y severidad**, para que **pueda priorizar mi trabajo de campo**.

### Criterios de aceptación
1. **Dado** que hay 3 reportes con distintos estados, **cuando** filtro por `estado=pendiente`, **entonces** sólo veo los pendientes.
2. **Dado** que no aplico filtros, **cuando** consulto la lista, **entonces** veo todos los reportes ordenados por fecha descendente.
3. **Dado** que un reporte tiene imagen, **cuando** lo visualizo, **entonces** la foto se carga desde `/uploads/<archivo>`.

## Flujo principal
1. El inspector entra a la pestaña *Bandeja de reportes*.
2. Selecciona filtros (estado y/o severidad).
3. La UI llama `GET /api/reportes?estado=...&severidad=...`.
4. El backend retorna JSON con la lista.
5. La UI renderiza una grilla de cards con foto y badges.

## Patrones implicados
- **Repository:** método `listar(filtros)` con SQL dinámico.
- **DAO:** ejecuta la consulta preparada.
- **Decorator:** loguea el `count` de elementos devueltos.
