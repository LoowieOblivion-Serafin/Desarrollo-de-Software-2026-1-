# CU-06 — Cerrar sesión (logout)

| Campo | Valor |
|-------|-------|
| **ID** | CU-06 |
| **Actor principal** | Usuario o Administrador autenticado |
| **Precondición** | Cabecera `Authorization: Bearer <token>` válida. |
| **Postcondición de éxito** | El token deja de existir en `sesiones`; futuras requests con ese token devuelven 401. |
| **Requisitos cubiertos** | RF-12 |
| **Patrones usados** | DAO (`SesionDAO`), Observer (`sesion:cerrada`) |

## Historia de usuario
> Como **actor autenticado**, quiero **cerrar mi sesión** para que mi token no quede activo en una máquina compartida.

### Criterios de aceptación
1. Token válido → 200 `{ok:true}` y el token deja de funcionar.
2. Sin token → 400 `falta token`.

## Flujo
1. Cliente envía `POST /api/auth/logout` con Bearer.
2. `AuthService.logout(token)` invoca `SesionDAO.eliminar`.
3. Se notifica `sesion:cerrada`.
