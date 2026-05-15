# CU-02 — Listar todos los reportes (ADMIN)

| Campo | Valor |
|-------|-------|
| **ID** | CU-02 |
| **Actor principal** | **Administrador municipal** |
| **Precondición** | Sesión `admin` activa (token Bearer válido). |
| **Postcondición éxito** | Devuelve lista de reportes (con foto, severidad, estado, revisor) según filtros. |
| **Postcondición fallo** | 403 si el actor no es admin; 401 si no hay sesión. |
| **Requisitos cubiertos** | RF-04, RF-08, RF-17 |
| **Patrones usados** | Repository, DAO, Decorator (log de count + filtros) |

> Nota: este caso de uso **NO** es del usuario común. Es del administrador, porque consultar reportes de otros ciudadanos sin autorización viola la privacidad mínima del sistema. El usuario común usa **CU-07 Mis reportes**.

## Historia de usuario
> Como **administrador municipal**, quiero **listar y filtrar reportes por estado y severidad**, para que **pueda priorizar mi trabajo de campo y monitorear el avance**.

### Criterios de aceptación
1. Sin filtros → todos los reportes ordenados por `creado_en DESC`.
2. `?estado=pendiente` → sólo pendientes.
3. Usuario común con token → 403.
4. Anónimo (sin Bearer) → 403.

## Flujo
1. Admin entra a *Bandeja del administrador*.
2. UI llama `GET /api/reportes?...` con su Bearer token.
3. Hook resuelve `req.auth.tipo === 'admin'`, sino 403.
4. Repository ejecuta listado paginado.
5. UI renderiza grilla con badges y, en cada tarjeta, los botones de acción del CU-03.
