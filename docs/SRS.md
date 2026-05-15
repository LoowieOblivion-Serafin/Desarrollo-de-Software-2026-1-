# Especificación de Requisitos de Software (SRS)
## Sistema de Reporte de Baches en la Vía Pública (REBA)
**Versión:** 2.0 (con autenticación y separación de actores)
**Fecha:** 2026-05-15
**Autor:** alvaro.taipe.c@uni.pe
**Estándar de referencia:** IEEE 830-1998 (adaptado)

---

## 1. Introducción

### 1.1 Propósito
Especificar los requisitos funcionales y no funcionales del sistema **REBA**, una plataforma web que permite a **vecinos** reportar baches y a **administradores municipales** gestionarlos hasta su resolución.

### 1.2 Alcance
- Aplicación cliente-servidor con frontend web (HTML/JS) y backend REST (Node.js + Fastify).
- Persistencia local con SQLite (módulo built-in `node:sqlite`).
- Soporte para adjuntar evidencia gráfica (imagen) en cada reporte.
- **Sistema de autenticación** con dos tipos de sujetos (usuario, admin) y tokens Bearer almacenados en la tabla `sesiones`.
- Workflow de gestión: pendiente → en_proceso → resuelto / rechazado.

### 1.3 Definiciones y abreviaturas
| Término | Definición |
|---------|------------|
| Reporte | Incidencia de bache registrada por un ciudadano. |
| Usuario | Vecino registrado en la tabla `usuarios`. |
| Admin | Funcionario municipal registrado en la tabla `admins`, con `codigo` único (ADM001, ADM002…). |
| Sesión | Fila en `sesiones` con token, tipo de sujeto e id. |
| Estado | Etapa del reporte (pendiente, en_proceso, resuelto, rechazado). |
| API | Application Programming Interface. |
| CU | Caso de uso. |
| CP | Caso de prueba. |
| PK / FK | Primary key / Foreign key. |

### 1.4 Visión general
- §2 Descripción general y actores.
- §3 Requisitos funcionales y no funcionales.
- §4 Arquitectura, modelo de datos y patrones de diseño.
- §5 Trazabilidad.

---

## 2. Descripción general

### 2.1 Escenario de uso
1. **Juan**, vecino, abre el sitio del municipio. Pulsa *Registrarme*, crea su cuenta con su correo. Inicia sesión.
2. Camino al trabajo encuentra un bache profundo. Abre el reporte, el navegador detecta su GPS, sube la foto, envía. El sistema marca el reporte con `usuario_id=Juan` y `reportante_email=juan@vecino.pe`.
3. **María**, inspectora municipal (ADM002), inicia sesión en *Iniciar sesión administrador*. Va a *Bandeja del administrador*, filtra por severidad alta. Toca *Tomar* en el reporte de Juan: el sistema marca `admin_revisor_id=2`, registra el cambio en `historial_estado` con `admin_id=2`, escribe `auditoria.log`.
4. La cuadrilla repara el bache. María cambia a *Resolver*. Se notifica a Juan (simulado en consola).
5. Juan ve en *Mis reportes* que su caso está `resuelto` y quién fue el inspector que lo procesó.
6. Juan pulsa *Cerrar sesión*: la fila en `sesiones` se elimina.

### 2.2 Actores
- **Visitante anónimo** — sólo puede crear reportes (sin `usuario_id`).
- **Usuario ciudadano** — registra, inicia sesión, crea reportes asociados, ve SUS reportes, cierra sesión.
- **Administrador municipal** — inicia sesión, lista todos los reportes, cambia estados, consulta historial.

Detalle en `docs/actores_y_permisos.md`.

### 2.3 Restricciones
- Lenguaje: Node.js ≥ 22.5 (para `node:sqlite`).
- DB embebida: archivo `baches.db`.
- Sin dependencias nativas que requieran compilación.
- Tiempo de desarrollo: ≤ 3 h.

---

## 3. Requisitos específicos

### 3.1 Requisitos funcionales

| ID | Requisito | CU asociado | Prioridad |
|----|-----------|-------------|-----------|
| RF-01 | El sistema debe permitir registrar un reporte con descripción, coordenadas, severidad y evidencia. | CU-01 | Alta |
| RF-02 | El sistema debe validar `descripcion ≥ 5`, `severidad ∈ {baja,media,alta}`, coordenadas numéricas. | CU-01 | Alta |
| RF-03 | El sistema debe almacenar la imagen y servirla por URL pública. | CU-01 | Alta |
| RF-04 | El sistema debe permitir al administrador listar reportes con filtros y orden por fecha. | CU-02 | Alta |
| RF-05 | El sistema debe permitir al administrador cambiar el estado respetando transiciones permitidas. | CU-03 | Alta |
| RF-06 | El sistema debe registrar en `historial_estado` cada cambio con `admin_id`, comentario y timestamp. | CU-03 | Alta |
| RF-07 | El sistema debe notificar a observadores los eventos `reporte:creado`, `reporte:cambio_estado`, `usuario:registrado`, `sesion:abierta`, `sesion:cerrada`. | CU-01, CU-03, CU-04, CU-05, CU-06 | Media |
| RF-08 | El sistema debe exponer API REST JSON; subida de imagen vía multipart. | Todos | Alta |
| RF-09 | El sistema debe permitir registrar un nuevo usuario con email único y password hasheado (scrypt). | CU-04 | Alta |
| RF-10 | El sistema debe rechazar el registro de un email duplicado o password < 6. | CU-04 | Alta |
| RF-11 | El sistema debe permitir iniciar sesión a un usuario y devolver token Bearer con expiración. | CU-05 | Alta |
| RF-12 | El sistema debe permitir cerrar sesión invalidando el token. | CU-06 | Alta |
| RF-13 | El sistema debe asociar un reporte al `usuario_id` si la petición lleva token de usuario. | CU-01, CU-05 | Alta |
| RF-14 | El sistema debe permitir al usuario consultar SOLO sus propios reportes. | CU-07 | Alta |
| RF-15 | El sistema debe contar con administradores predefinidos en la BD (seed): ADM001, ADM002. | CU-08 | Alta |
| RF-16 | El sistema debe permitir al administrador iniciar sesión con su email institucional. | CU-08 | Alta |
| RF-17 | El sistema debe registrar `admin_revisor_id` en el reporte cuando un admin cambia su estado. | CU-03 | Alta |
| RF-18 | El sistema debe diferenciar permisos entre usuario y admin; usuario NO puede listar todos los reportes ni cambiar estado. | CU-02, CU-03, CU-07 | Alta |

### 3.2 Requisitos no funcionales

| ID | Requisito |
|----|-----------|
| RNF-01 | **Rendimiento:** respuestas API < 200 ms en localhost. |
| RNF-02 | **Disponibilidad:** `npm install && npm start`, sin compilación nativa. |
| RNF-03 | **Seguridad:** password hasheado con `scrypt`, tokens con 24 bytes random, expiración 8 h, validación de entradas, tipo y tamaño de archivo. |
| RNF-04 | **Mantenibilidad:** uso de patrones GoF/POEAA: Singleton, DAO, Repository, Observer, Decorator, **Strategy**, **Factory**. |
| RNF-05 | **Trazabilidad:** matriz Requisito ↔ CU ↔ Código ↔ CP. |
| RNF-06 | **Portabilidad:** ejecuta en Windows/Linux/macOS. |
| RNF-07 | **Auditabilidad:** cambios de estado registrados en `historial_estado` + archivo `auditoria.log`. |

---

## 4. Arquitectura

### 4.1 Vista de capas

```
┌────────────────────────────────────────────────────────────┐
│ Frontend HTML/JS (CU-01, CU-04, CU-05, CU-06, CU-07, CU-08)│
│  + Bandeja admin (CU-02, CU-03)                            │
└──────────────────┬─────────────────────────────────────────┘
                   │ HTTP/JSON + multipart + Bearer
┌──────────────────▼─────────────────────────────────────────┐
│ Fastify Routes  (routes/auth.js, routes/reportes.js)       │
│  ↑ preHandler: hook auth (resuelve req.auth)               │
├────────────────────────────────────────────────────────────┤
│ Services: ReporteService, AuthService                      │
│  ↑ envueltos por Decorator (logging)                       │
├────────────────────────────────────────────────────────────┤
│ AuthStrategy (UsuarioAuthStrategy, AdminAuthStrategy)      │
│ TokenFactory                                               │
├────────────────────────────────────────────────────────────┤
│ Repositories: ReporteRepository                            │
├────────────────────────────────────────────────────────────┤
│ DAOs: ReporteDAO, UsuarioDAO, AdminDAO, SesionDAO          │
├────────────────────────────────────────────────────────────┤
│ DatabaseSingleton (node:sqlite, WAL, foreign_keys=ON)      │
└────────────────────────────────────────────────────────────┘

EventBus (Singleton + Observer) → LogObserver, NotificacionObserver, AuditObserver
```

### 4.2 Patrones de diseño aplicados (vistos en clase + extensión)

| # | Patrón | Categoría | Ubicación | CU(s) | Requisitos |
|---|--------|-----------|-----------|-------|------------|
| 1 | **Singleton** | Creacional | `patterns/Database.js`, `patterns/EventBus.js` | CU-01..08 | RF-07, RNF-04 |
| 2 | **DAO** | Acceso a datos | `dao/ReporteDAO.js`, `dao/UsuarioDAO.js`, `dao/AdminDAO.js`, `dao/SesionDAO.js` | CU-01..08 | RF-01, RF-09, RF-11, RF-15, RF-17 |
| 3 | **Repository** | DDD | `repositories/ReporteRepository.js` | CU-01, CU-02, CU-03, CU-07 | RF-02, RF-04, RF-05 |
| 4 | **Observer** | Comportamiento | `patterns/EventBus.js`, `observers/*.js` | CU-01, CU-03, CU-04, CU-05, CU-06 | RF-07, RNF-07 |
| 5 | **Decorator** | Estructural | `decorators/LoggingServiceDecorator.js` | Todos los del servicio | RNF-04 |
| 6 | **Strategy** | Comportamiento | `auth/AuthStrategy.js` (`UsuarioAuthStrategy`, `AdminAuthStrategy`) | CU-05, CU-08 | RF-11, RF-16, RF-18 |
| 7 | **Factory Method** | Creacional | `patterns/TokenFactory.js` | CU-05, CU-08 | RF-11, RF-16 |

### 4.3 Modelo de datos (PK/FK explícitos)

```sql
usuarios(
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  email           TEXT UNIQUE NOT NULL,
  password_hash   TEXT NOT NULL,           -- formato salt:hash (scrypt)
  nombre          TEXT,
  creado_en       TEXT DEFAULT (datetime('now'))
)

admins(
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  codigo          TEXT UNIQUE NOT NULL,    -- ADM001, ADM002...
  email           TEXT UNIQUE NOT NULL,
  password_hash   TEXT NOT NULL,
  nombre          TEXT NOT NULL,
  rol             TEXT NOT NULL DEFAULT 'inspector',
  creado_en       TEXT DEFAULT (datetime('now'))
)

sesiones(
  token           TEXT PRIMARY KEY,
  sujeto_tipo     TEXT CHECK(sujeto_tipo IN ('usuario','admin')) NOT NULL,
  sujeto_id       INTEGER NOT NULL,        -- referencia logica a usuarios.id o admins.id
  creado_en       TEXT DEFAULT (datetime('now')),
  expira_en       TEXT NOT NULL
)

reportes(
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  descripcion       TEXT NOT NULL,
  latitud           REAL NOT NULL,
  longitud          REAL NOT NULL,
  direccion         TEXT,
  severidad         TEXT CHECK(severidad IN ('baja','media','alta')) NOT NULL,
  estado            TEXT CHECK(estado IN ('pendiente','en_proceso','resuelto','rechazado'))
                          NOT NULL DEFAULT 'pendiente',
  imagen            TEXT,
  reportante_email  TEXT,
  usuario_id        INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
  admin_revisor_id  INTEGER REFERENCES admins(id)   ON DELETE SET NULL,
  creado_en         TEXT DEFAULT (datetime('now')),
  actualizado_en    TEXT DEFAULT (datetime('now'))
)

historial_estado(
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  reporte_id      INTEGER NOT NULL REFERENCES reportes(id) ON DELETE CASCADE,
  estado_anterior TEXT,
  estado_nuevo    TEXT NOT NULL,
  admin_id        INTEGER REFERENCES admins(id) ON DELETE SET NULL,
  comentario      TEXT,
  fecha           TEXT DEFAULT (datetime('now'))
)
```

### 4.4 API REST

| Método | Ruta | Auth requerida | CU | Patrones |
|--------|------|----------------|----|----------|
| POST | /api/auth/usuarios/registro | — | CU-04 | DAO, Observer |
| POST | /api/auth/usuarios/login    | — | CU-05 | Strategy, Factory, DAO |
| POST | /api/auth/admins/login      | — | CU-08 | Strategy, Factory, DAO |
| POST | /api/auth/logout            | Cualquiera | CU-06 | DAO, Observer |
| GET  | /api/auth/me                | Cualquiera | — | — |
| POST | /api/reportes               | Opcional (usuario asocia) | CU-01 | Singleton, DAO, Repository, Decorator, Observer |
| GET  | /api/reportes               | Admin | CU-02 | Repository, DAO |
| GET  | /api/reportes/:id           | Admin / dueño | — | DAO |
| GET  | /api/reportes/:id/historial | Admin | CU-03 | DAO |
| PATCH| /api/reportes/:id/estado    | Admin | CU-03 | Repository, DAO, Observer (Audit), Decorator |
| GET  | /api/usuarios/me/reportes   | Usuario | CU-07 | Repository, DAO |
| GET  | /uploads/:archivo           | — | CU-01/02 | — |

---

## 5. Trazabilidad

Ver `docs/trazabilidad.md` (matriz completa Requisito ↔ CU ↔ Patrón ↔ Código ↔ CP).

## 6. GitFlow

- `main` ← `release/1.0` ← `develop` ← `feature/CU-01`, `feature/CU-02`, `feature/CU-03`, `feature/patrones`, `feature/auth-usuarios-admins`.
- Tag `v1.0` en `main`.
