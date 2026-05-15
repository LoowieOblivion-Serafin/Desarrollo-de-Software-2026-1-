# CU-04 — Registrar usuario

| Campo | Valor |
|-------|-------|
| **ID** | CU-04 |
| **Actor principal** | Visitante anónimo |
| **Precondición** | El email no existe en la tabla `usuarios`. |
| **Postcondición de éxito** | Nueva fila en `usuarios` con `password_hash` (scrypt salt:hash). |
| **Requisitos cubiertos** | RF-09, RF-10 |
| **Patrones usados** | DAO (`UsuarioDAO`), Singleton (DB), Observer (`usuario:registrado`) |

## Historia de usuario
> Como **vecino**, quiero **crear una cuenta** para que mis reportes queden asociados a mi perfil y pueda hacer seguimiento.

### Criterios de aceptación
1. Email válido + password ≥ 6 caracteres → 201 con `{id, email, nombre}`.
2. Email duplicado → 400 `email ya registrado`.
3. Password < 6 → 400 `password muy corto (>=6)`.

## Flujo
1. Visitante abre pestaña *Iniciar sesión / Registrarme*.
2. Llena formulario y envía `POST /api/auth/usuarios/registro`.
3. `AuthService.registrarUsuario` valida, hashea password, inserta vía `UsuarioDAO`.
4. `EventBus` notifica `usuario:registrado` → `LogObserver`.
