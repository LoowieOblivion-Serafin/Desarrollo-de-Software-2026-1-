# Matriz de Trazabilidad — REBA v2.0

Conecta cada requisito con su caso de uso, los patrones de diseño aplicados, el código fuente y los casos de prueba. Estándar de la industria para garantizar trazabilidad total entre negocio y código.

## Requisitos ↔ CU ↔ Patrones ↔ Código ↔ Pruebas

| Requisito | CU | Patrones aplicados | Endpoint / Función | Código | Casos de prueba |
|-----------|----|---------------------|---------------------|--------|------------------|
| RF-01 | CU-01 | Singleton, DAO, Repository, Observer, Decorator | POST /api/reportes | `routes/reportes.js`, `services/ReporteService.crearReporte`, `repositories/ReporteRepository.crear`, `dao/ReporteDAO.insertar` | CP-CU01-01, CP-CU01-04 |
| RF-02 | CU-01 | Repository | validaciones en `ReporteRepository.crear` | `repositories/ReporteRepository.js` | CP-CU01-02, CP-CU01-03 |
| RF-03 | CU-01 | — (Fastify static) | POST /api/reportes + GET /uploads/* | `routes/reportes.js` (pipeline a `uploads/`) | CP-CU01-01 |
| RF-04 | CU-02 | Repository, DAO, Decorator | GET /api/reportes | `routes/reportes.js`, `repositories/ReporteRepository.listar`, `dao/ReporteDAO.listar` | CP-CU02-01, CP-CU02-02, CP-CU02-03 |
| RF-05 | CU-03 | Repository (tabla TRANSICIONES), DAO (tx) | PATCH /api/reportes/:id/estado | `repositories/ReporteRepository.cambiarEstado`, `dao/ReporteDAO.actualizarEstado` | CP-CU03-01, CP-CU03-02 |
| RF-06 | CU-03 | DAO (INSERT historial con admin_id) | (interno) | `dao/ReporteDAO.actualizarEstado`, `historial_estado.admin_id` | CP-CU03-04 |
| RF-07 | CU-01/03/04/05/06 | Observer + Singleton EventBus | EventBus.notify | `patterns/EventBus.js`, `observers/*.js` | Verificable en `eventos.log` y `auditoria.log` |
| RF-08 | Todos | (Fastify) | — | `server.js`, plugins multipart/cors/static | Todas las inyecciones HTTP en `test/reportes.test.js` |
| RF-09 | CU-04 | DAO, Observer | POST /api/auth/usuarios/registro | `auth/AuthService.registrarUsuario`, `dao/UsuarioDAO.crear` | CP-CU04-01 |
| RF-10 | CU-04 | DAO (UNIQUE email) | (interno) | `AuthService` validaciones + `usuarios.email UNIQUE` | CP-CU04-02, CP-CU04-03 |
| RF-11 | CU-05 | **Strategy** (UsuarioAuthStrategy), **Factory** (TokenFactory), DAO | POST /api/auth/usuarios/login | `auth/AuthStrategy.js`, `patterns/TokenFactory.js`, `dao/SesionDAO.crear` | CP-CU05-01, CP-CU05-02 |
| RF-12 | CU-06 | DAO, Observer | POST /api/auth/logout | `auth/AuthService.logout`, `dao/SesionDAO.eliminar` | CP-CU06-01 |
| RF-13 | CU-01+CU-05 | DAO | POST /api/reportes con Bearer | `routes/reportes.js` lee `req.auth.sujeto.id` | CP-CU01-04 |
| RF-14 | CU-07 | Repository (filtro usuario_id) | GET /api/usuarios/me/reportes | `routes/reportes.js`, `Repository.listar({usuario_id})` | CP-CU07-01, CP-CU07-02 |
| RF-15 | CU-08 | Singleton (seed en `_seedAdminPorDefecto`) | (boot) | `patterns/Database.js._seedAdminPorDefecto` | CP-CU08-01 |
| RF-16 | CU-08 | **Strategy** (AdminAuthStrategy), **Factory**, DAO | POST /api/auth/admins/login | `auth/AuthStrategy.js`, `dao/AdminDAO.obtenerPorEmail` | CP-CU08-01 |
| RF-17 | CU-03 | DAO (UPDATE admin_revisor_id) + Observer (Audit) | PATCH /api/reportes/:id/estado | `dao/ReporteDAO.actualizarEstado`, `observers/AuditObserver.js` | CP-CU03-01 |
| RF-18 | CU-02/03/07 | Strategy + guards `requireAdmin`/`requireUsuario` | múltiples rutas | `auth/authHook.js` | CP-CU02-02, CP-CU02-03, CP-CU03-03, CP-CU07-02 |

## Patrón ↔ CU (matriz inversa)

| Patrón | CUs donde se usa | Aporta |
|--------|------------------|--------|
| Singleton | Todos (DB + EventBus) | Una sola conexión, un solo bus |
| DAO | Todos | Aísla SQL del resto |
| Repository | CU-01, 02, 03, 07 | Encapsula reglas (transiciones) + filtros |
| Observer | CU-01, 03, 04, 05, 06 | Notificaciones + auditoría desacopladas |
| Decorator | CU-01, 02, 03 | Logging del servicio sin modificarlo |
| Strategy | CU-05, 08 | Auth polimórfica (usuario vs admin) |
| Factory | CU-05, 08 | Centraliza creación de tokens |

## GitFlow ↔ Código

| Rama | Commit típico | CU |
|------|---------------|----|
| `feature/CU-01-registrar-reporte` | `feat(CU-01): registro con imagen y soporte de usuario logueado` | CU-01 |
| `feature/CU-02-listar-reportes` | `feat(CU-02): bandeja admin con filtros` | CU-02 |
| `feature/CU-03-cambiar-estado` | `feat(CU-03): workflow estados + historial con admin_id` | CU-03 |
| `feature/auth-usuarios-admins` | `feat(CU-04..08): registro, login, logout, mis reportes + Strategy/Factory` | CU-04..08 |
| `feature/patrones-diseno` | `refactor: Singleton/DAO/Repository/Observer/Decorator` | Transversal |
| `release/1.0` → `main` (tag v1.0) | `chore(release): 1.0` | — |
