# CU-08 — Iniciar sesión (administrador)

| Campo | Valor |
|-------|-------|
| **ID** | CU-08 |
| **Actor principal** | Administrador municipal |
| **Precondición** | El admin existe en la tabla `admins` (sembrada al iniciar la BD). |
| **Postcondición** | Token con `sujeto_tipo='admin'` persistido en `sesiones`. |
| **Requisitos cubiertos** | RF-15, RF-16 |
| **Patrones usados** | **Strategy** (`AdminAuthStrategy`), **Factory** (`TokenFactory`), DAO (`AdminDAO`) |

## Historia de usuario
> Como **administrador**, quiero **autenticarme con mi cuenta institucional** para acceder a la bandeja de reportes y a las operaciones de gestión.

### Criterios de aceptación
1. Credenciales del seed ADM001 → 200 con `{token, sujeto:{id, codigo:'ADM001'}, tipo:'admin'}`.
2. Credenciales inválidas → 401.
3. Token de admin permite `GET /api/reportes` y `PATCH /api/reportes/:id/estado`.

## Cuentas predefinidas
| id (PK) | codigo | email | rol |
|---------|--------|-------|-----|
| 1 | ADM001 | admin@municipio.gob.pe | supervisor |
| 2 | ADM002 | inspector1@municipio.gob.pe | inspector |
