# CU-03 — Cambiar estado de un reporte

| Campo | Valor |
|-------|-------|
| **ID** | CU-03 |
| **Nombre** | Cambiar estado de un reporte (workflow) |
| **Actor principal** | Inspector municipal |
| **Precondición** | El reporte existe y su estado actual permite la transición solicitada. |
| **Postcondición de éxito** | El reporte tiene el nuevo estado y se agrega una fila al historial. Se notifica a los observers. |
| **Postcondición de fallo** | Estado del reporte sin cambios; respuesta 400 con mensaje de transición inválida. |
| **Prioridad** | Alta |
| **Requisitos cubiertos** | RF-05, RF-06, RF-07, RF-08 |

## Historia de usuario
> Como **inspector**, quiero **avanzar el estado de un reporte respetando un flujo predefinido**, para que **el seguimiento sea consistente y auditable**.

### Criterios de aceptación
1. **Dado** un reporte en `pendiente`, **cuando** lo paso a `en_proceso`, **entonces** la operación es 200 y el historial registra el cambio.
2. **Dado** un reporte en `pendiente`, **cuando** intento pasarlo a `resuelto` (saltando `en_proceso`), **entonces** recibo error 400.
3. **Dado** un reporte resuelto, **cuando** intento cambiar su estado, **entonces** recibo error 400 (estado final).

## Diagrama de estados

```
   ┌──────────┐  tomar   ┌────────────┐  resolver   ┌──────────┐
   │pendiente │─────────▶│ en_proceso │────────────▶│ resuelto │
   └──────────┘          └────────────┘             └──────────┘
        │                       │
        │ rechazar              │ rechazar
        ▼                       ▼
   ┌──────────┐            ┌──────────┐
   │rechazado │◀───────────│rechazado │
   └──────────┘            └──────────┘
```

## Flujo principal
1. El inspector pulsa un botón de acción (`Tomar`, `Resolver`, `Rechazar`) en una tarjeta.
2. La UI envía `PATCH /api/reportes/:id/estado` con `{ estado, actor }`.
3. El `Repository` valida la transición contra la tabla `TRANSICIONES`.
4. El `DAO` ejecuta UPDATE + INSERT en historial dentro de una transacción.
5. El `EventBus` notifica `reporte:cambio_estado` → `LogObserver` y `NotificacionObserver`.
6. La UI refresca la grilla.

## Patrones implicados
- **Repository:** centraliza la regla de transiciones permitidas.
- **DAO:** envuelve UPDATE + INSERT en una transacción atómica.
- **Observer:** dispara log y simulación de notificación al ciudadano.
- **Decorator:** loguea cada cambio de estado.
