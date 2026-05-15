# CU-05 — Iniciar sesión (usuario)

| Campo | Valor |
|-------|-------|
| **ID** | CU-05 |
| **Actor principal** | Usuario ciudadano registrado |
| **Precondición** | Usuario existe en `usuarios` con email/password correctos. |
| **Postcondición de éxito** | Fila en `sesiones` con `sujeto_tipo='usuario'`, token devuelto. |
| **Requisitos cubiertos** | RF-11, RF-13 |
| **Patrones usados** | **Strategy** (`UsuarioAuthStrategy`), **Factory** (`TokenFactory`), DAO (`SesionDAO`) |

## Historia de usuario
> Como **usuario registrado**, quiero **iniciar sesión** para acceder a mi panel y crear reportes vinculados a mi cuenta.

### Criterios de aceptación
1. Credenciales correctas → 200 con `{token, sujeto, tipo:"usuario"}`.
2. Credenciales inválidas → 401 `credenciales invalidas`.
3. El token recibido permite acceder a `GET /api/usuarios/me/reportes`.

## Flujo
1. POST `/api/auth/usuarios/login` con `{email, password}`.
2. `AuthService.login('usuario', ...)` delega en `UsuarioAuthStrategy.autenticar`.
3. Si OK, `TokenFactory.crear('usuario', id)` genera el token; `SesionDAO.crear` lo persiste con expiración 8 h.
4. Se notifica `sesion:abierta`.
