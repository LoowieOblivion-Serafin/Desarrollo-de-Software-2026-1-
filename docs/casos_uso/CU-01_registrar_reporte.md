# CU-01 — Registrar reporte de bache

| Campo | Valor |
|-------|-------|
| **ID** | CU-01 |
| **Nombre** | Registrar reporte de bache |
| **Actor principal** | Ciudadano |
| **Stakeholders** | Municipalidad, vecindario |
| **Precondición** | El navegador tiene acceso al sitio web del sistema. |
| **Postcondición de éxito** | El reporte queda almacenado con estado `pendiente`, ID asignado, imagen guardada en `/uploads`. |
| **Postcondición de fallo** | El sistema devuelve error 400 indicando el campo inválido; no se persiste nada. |
| **Prioridad** | Alta |
| **Frecuencia** | Alta (eventos diarios) |
| **Requisitos cubiertos** | RF-01, RF-02, RF-03, RF-08 |

## Historia de usuario (formato ágil)
> Como **ciudadano**, quiero **reportar un bache adjuntando foto y mi ubicación**, para que **la municipalidad pueda priorizar su reparación**.

### Criterios de aceptación
1. **Dado** que el formulario está completo con descripción ≥ 5 caracteres, **cuando** lo envío, **entonces** recibo un id de reporte y código HTTP 201.
2. **Dado** que falto el campo severidad, **cuando** envío el formulario, **entonces** recibo error 400.
3. **Dado** que adjunto una imagen JPG ≤ 10 MB, **cuando** el reporte se crea, **entonces** la imagen queda servida en `/uploads/<archivo>`.

## Flujo principal
1. El ciudadano selecciona la pestaña *Reportar bache*.
2. Pulsa *Usar mi ubicación*; el navegador entrega lat/long.
3. Llena descripción, severidad y opcionalmente email.
4. Adjunta una foto del bache.
5. Pulsa *Enviar*.
6. El frontend envía `POST /api/reportes` (multipart).
7. El backend valida, almacena el archivo, inserta en BD y notifica a los observers (Log + Notificación).
8. El sistema devuelve el reporte creado.
9. La UI muestra mensaje de éxito con el ID asignado.

## Flujos alternativos
- **3a. Severidad inválida:** sistema rechaza con 400. Vuelve al paso 3.
- **6a. Sin imagen:** el reporte se crea igualmente; campo `imagen` = `null`.
- **6b. Archivo > 10 MB:** Fastify rechaza con 413.

## Patrones implicados
- **Singleton (DB):** una única conexión usada por la inserción.
- **DAO/Repository:** validación + INSERT desacoplados de la ruta.
- **Observer:** se notifica `reporte:creado` a `LogObserver` y `NotificacionObserver`.
- **Decorator:** logging de la llamada `crearReporte`.
