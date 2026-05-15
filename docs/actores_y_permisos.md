# Actores y matriz de permisos

## Actores

### 1. Visitante anónimo
- No tiene cuenta.
- Sólo puede crear un reporte (CU-01) usando un email opcional como contacto.

### 2. Usuario ciudadano (`usuarios.id`)
- Tiene cuenta (email + password). Se autentica con token Bearer.
- Puede crear reportes asociados a su cuenta, ver SUS propios reportes, cerrar sesión.

### 3. Administrador municipal (`admins.id`, `admins.codigo`)
- Cuenta predefinida en la base de datos (semilla).
- Roles: `supervisor`, `inspector`.
- Puede listar **todos** los reportes, cambiar estado, ver historial, hacer auditoría.
- Al cambiar un estado, el sistema registra **su `admin.id`** en `reportes.admin_revisor_id` y en `historial_estado.admin_id`.

### Administradores predeterminados (seed automático)

| id (PK) | codigo (UNIQUE) | email | password (plano para pruebas) | rol |
|---------|------------------|-------|-------------------------------|-----|
| 1 | ADM001 | admin@municipio.gob.pe | admin123 | supervisor |
| 2 | ADM002 | inspector1@municipio.gob.pe | inspector123 | inspector |

Los hashes se generan con `crypto.scrypt` y se almacenan como `salt:hash`. **Las claves en texto plano se conservan SÓLO para esta práctica calificada.**

## Matriz de permisos por caso de uso

| CU | Operación | Anónimo | Usuario | Admin |
|----|-----------|:-------:|:-------:|:-----:|
| CU-01 | Crear reporte | ✅ (sin `usuario_id`) | ✅ (queda `usuario_id`) | ❌ (no es su rol) |
| CU-02 | Listar todos los reportes | ❌ | ❌ | ✅ |
| CU-03 | Cambiar estado | ❌ | ❌ | ✅ |
| CU-04 | Registrar usuario | ✅ | — | — |
| CU-05 | Login usuario | ✅ | — | — |
| CU-06 | Logout | ❌ | ✅ | ✅ |
| CU-07 | Ver MIS reportes | ❌ | ✅ | — |
| CU-08 | Login admin | ✅ | — | — |
| — | Ver historial | ❌ | ❌ | ✅ |
| — | Ver detalle por id | ❌ | ✅ sólo si es suyo | ✅ |

## Relaciones PK/FK (resumen)

```
usuarios(id PK)
   └── reportes.usuario_id  (FK, ON DELETE SET NULL)

admins(id PK, codigo UNIQUE)
   ├── reportes.admin_revisor_id    (FK, ON DELETE SET NULL)
   └── historial_estado.admin_id    (FK, ON DELETE SET NULL)

reportes(id PK)
   └── historial_estado.reporte_id  (FK, ON DELETE CASCADE)

sesiones(token PK)
   ├── sujeto_tipo IN ('usuario','admin')
   └── sujeto_id  → usuarios.id ó admins.id (relación polimórfica controlada en app)
```
