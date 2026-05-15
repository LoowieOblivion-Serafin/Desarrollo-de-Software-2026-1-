# CU-07 — Consultar mis reportes (usuario)

| Campo | Valor |
|-------|-------|
| **ID** | CU-07 |
| **Actor principal** | Usuario ciudadano autenticado |
| **Precondición** | Sesión `usuario` activa. |
| **Postcondición** | Devuelve sólo los reportes con `usuario_id = req.auth.sujeto.id`. |
| **Requisitos cubiertos** | RF-14 |
| **Patrones usados** | Repository (`listar({usuario_id})`), DAO, Decorator (log de count) |

## Historia de usuario
> Como **ciudadano autenticado**, quiero **ver solamente los reportes que YO he creado**, para que mi privacidad sea respetada y pueda dar seguimiento.

### Criterios de aceptación
1. Token usuario válido → 200 con sólo los reportes propios.
2. Sin token o token de admin → 401.
3. Si no hay reportes propios → lista vacía `[]`.

## Flujo
1. GET `/api/usuarios/me/reportes` con Bearer.
2. `requireUsuario` valida tipo.
3. `ReporteRepository.listar({usuario_id: req.auth.sujeto.id})` filtra en SQL.
