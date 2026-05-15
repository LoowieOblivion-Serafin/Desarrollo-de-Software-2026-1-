# CU-03 — Cambiar estado de un reporte (ADMIN)

| Campo | Valor |
|-------|-------|
| **ID** | CU-03 |
| **Actor principal** | **Administrador municipal** |
| **Precondición** | Sesión admin activa. El reporte existe y la transición es válida. |
| **Postcondición éxito** | `reportes.estado` actualizado, `reportes.admin_revisor_id` ← admin actual, fila nueva en `historial_estado` con `admin_id` = admin actual. Evento `reporte:cambio_estado` emitido. |
| **Postcondición fallo** | 400 transición inválida; 403 si no es admin. |
| **Requisitos cubiertos** | RF-05, RF-06, RF-07, RF-08, RF-17 |
| **Patrones usados** | Repository (tabla `TRANSICIONES`), DAO (transacción UPDATE + INSERT), Observer (`AuditObserver`, `NotificacionObserver`, `LogObserver`), Decorator (log) |

## Historia de usuario
> Como **administrador**, quiero **avanzar el estado de un reporte respetando un flujo predefinido y que mi identidad quede registrada**, para que **el seguimiento sea consistente y auditable**.

### Criterios de aceptación
1. Pendiente → en_proceso → 200; `admin_revisor_id` queda con el id del admin que lo procesó.
2. Pendiente → resuelto (salto inválido) → 400.
3. Usuario común intenta PATCH → 403.
4. `GET /api/reportes/:id/historial` muestra el cambio con `admin_codigo` (ej. ADM001).
5. `auditoria.log` registra una línea JSON con el cambio.

## Diagrama de estados
```
   ┌──────────┐ tomar   ┌────────────┐ resolver ┌──────────┐
   │pendiente │────────▶│ en_proceso │─────────▶│ resuelto │
   └────┬─────┘         └─────┬──────┘          └──────────┘
        │ rechazar            │ rechazar
        ▼                     ▼
   ┌──────────┐          ┌──────────┐
   │rechazado │          │rechazado │
   └──────────┘          └──────────┘
```

## Flujo
1. Admin pulsa botón de acción en una tarjeta.
2. `PATCH /api/reportes/:id/estado` con `{estado, comentario}` + Bearer.
3. `requireAdmin` filtra.
4. `Repository.cambiarEstado` valida transición contra `TRANSICIONES`.
5. `DAO.actualizarEstado` ejecuta UPDATE + INSERT dentro de `BEGIN/COMMIT`.
6. EventBus notifica → `LogObserver`, `NotificacionObserver`, `AuditObserver`.
