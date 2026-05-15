# Matriz de Trazabilidad

Conecta cada requisito con su caso de uso, código fuente y casos de prueba. Cumple con el estándar de la industria para garantizar trazabilidad total entre negocio y código.

| Requisito | Caso de uso | Endpoint | Código fuente | Casos de prueba |
|-----------|-------------|----------|---------------|-----------------|
| RF-01 | CU-01 | POST /api/reportes | `routes/reportes.js`, `services/ReporteService.crearReporte`, `repositories/ReporteRepository.crear`, `dao/ReporteDAO.insertar` | CP-CU01-01 |
| RF-02 | CU-01 | POST /api/reportes | `repositories/ReporteRepository.crear` (validaciones) | CP-CU01-02, CP-CU01-03 |
| RF-03 | CU-01 | POST /api/reportes + GET /uploads/* | `routes/reportes.js` (pipeline a `uploads/`) | CP-CU01-01, CP-CU02-03 |
| RF-04 | CU-02 | GET /api/reportes | `repositories/ReporteRepository.listar`, `dao/ReporteDAO.listar` | CP-CU02-01, CP-CU02-02 |
| RF-05 | CU-03 | PATCH /api/reportes/:id/estado | `repositories/ReporteRepository.cambiarEstado` (tabla TRANSICIONES) | CP-CU03-01, CP-CU03-02 |
| RF-06 | CU-03 | GET /api/reportes/:id/historial | `dao/ReporteDAO.actualizarEstado` (INSERT historial) | CP-CU03-03 |
| RF-07 | CU-01, CU-03 | — (interno) | `patterns/EventBus.js`, `observers/*.js` | observable en consola y `eventos.log` |
| RF-08 | todos | — | `server.js` (Fastify), `@fastify/cors`, `@fastify/multipart` | todos |

## Trazabilidad GitFlow → Código

| Rama | Commit típico | Caso de uso |
|------|---------------|-------------|
| `feature/CU-01-registrar-reporte` | `feat(CU-01): registro de reporte con imagen` | CU-01 |
| `feature/CU-02-listar-reportes` | `feat(CU-02): bandeja con filtros` | CU-02 |
| `feature/CU-03-cambiar-estado` | `feat(CU-03): workflow estados + historial` | CU-03 |
| `feature/patrones` | `refactor: aplicar Singleton/DAO/Repo/Observer/Decorator` | Transversal |
| `release/1.0` | `chore(release): 1.0` | — |
