# CU-01 — Registrar reporte de bache

| Campo | Valor |
|-------|-------|
| **ID** | CU-01 |
| **Nombre** | Registrar reporte de bache |
| **Actor principal** | Visitante anónimo **o** Usuario ciudadano autenticado |
| **Stakeholders** | Municipalidad, vecindario |
| **Precondición** | Acceso al sitio. La autenticación es **opcional**. |
| **Postcondición éxito** | Reporte almacenado con `estado='pendiente'`. Si el actor es usuario logueado, `reportes.usuario_id` queda asociado y `reportante_email` = email del usuario. |
| **Postcondición fallo** | Error 400 indicando el campo inválido. |
| **Requisitos cubiertos** | RF-01, RF-02, RF-03, RF-08 |
| **Patrones usados** | **Singleton** (DB), **DAO** (`ReporteDAO.insertar`), **Repository** (validaciones), **Decorator** (logging), **Observer** (`reporte:creado`) |

## Historia de usuario
> Como **ciudadano** (anónimo o registrado), quiero **reportar un bache adjuntando foto y mi ubicación**, para que **la municipalidad pueda priorizar la reparación**.

### Criterios de aceptación
1. Formulario completo + descripción ≥ 5 caracteres → HTTP 201 con `{id, estado:"pendiente"}`.
2. Severidad fuera de `{baja,media,alta}` → 400.
3. Imagen JPG ≤ 10 MB → queda servida en `/uploads/<archivo>`.
4. Si voy autenticado como usuario → `usuario_id` no es null y `reportante_email = mi email`.
5. Si voy anónimo → `usuario_id` es null y `reportante_email` viene del formulario (puede ser null).

## Flujo principal
1. Ciudadano abre *Reportar bache*.
2. Usa el botón *Mi ubicación* (geolocalización del navegador).
3. Llena descripción, severidad, opcionalmente foto.
4. POST `/api/reportes` (multipart). Si tiene token Bearer, el backend lee `req.auth.sujeto.id`.
5. Repository valida, DAO inserta, Observer notifica.

## Flujos alternativos
- **Severidad inválida:** 400. UI muestra error.
- **Sin imagen:** se crea con `imagen=null`.
- **Archivo > 10 MB:** Fastify rechaza con 413.

## Diagrama de secuencia (texto)
```
UI ──► POST /api/reportes (multipart, Bearer? opc.)
       Fastify route ──► hook auth ──► req.auth (opc.)
       route ──► LoggingServiceDecorator.crearReporte
                 └─► ReporteService.crearReporte
                       ├─► Repository.crear (validacion)
                       │    └─► DAO.insertar (SQL)
                       └─► EventBus.notify('reporte:creado')
                              ├─► LogObserver
                              └─► NotificacionObserver
       reply 201 ◄──
```
