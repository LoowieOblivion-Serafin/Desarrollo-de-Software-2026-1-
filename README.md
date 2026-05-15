# Sistema de Reporte de Baches — Parcial DS 2026-I

Implementación del problema 1 de la Práctica Calificada (3 h): plataforma para reportar baches en la vía pública.

- **Backend:** Node.js + Fastify + SQLite (`better-sqlite3`).
- **Frontend:** HTML + CSS + JS vanilla.
- **Patrones de diseño aplicados (vistos en clase):** Singleton, DAO, Repository, Observer, Decorator.
- **Workflow:** GitFlow (`main` ← `release/1.0` ← `develop` ← `feature/*`).
- **API multipart:** subida de imagen del bache.

## Estructura

```
Implementecion_problema_1/
├── backend/
│   ├── src/
│   │   ├── patterns/       # Database (Singleton), EventBus (Singleton+Observer)
│   │   ├── dao/            # ReporteDAO
│   │   ├── repositories/   # ReporteRepository
│   │   ├── services/       # ReporteService
│   │   ├── decorators/     # LoggingServiceDecorator
│   │   ├── observers/      # LogObserver, NotificacionObserver
│   │   ├── routes/         # reportes.js (rutas Fastify)
│   │   └── server.js
│   ├── test/               # node:test
│   ├── uploads/            # imágenes guardadas
│   └── package.json
├── frontend/
│   ├── index.html          # 3 vistas (CU-01, CU-02, CU-03)
│   ├── styles.css
│   └── app.js
└── docs/
    ├── SRS.md
    ├── trazabilidad.md
    ├── patrones_diseno.md
    ├── casos_uso/
    │   ├── CU-01_registrar_reporte.md
    │   ├── CU-02_listar_reportes.md
    │   └── CU-03_cambiar_estado.md
    └── casos_prueba/
        └── casos_prueba.md
```

## Cómo correr

### Backend
```bash
cd backend
npm install
npm start          # http://localhost:3000
```

### Tests
```bash
cd backend
npm test
```

### Frontend
Abrir `frontend/index.html` en el navegador (o servir con cualquier servidor estático). La URL del API está hardcoded a `http://localhost:3000`.

## Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST   | /api/reportes              | Crear reporte (multipart con imagen) |
| GET    | /api/reportes              | Listar reportes (filtros opc.) |
| GET    | /api/reportes/:id          | Obtener un reporte |
| GET    | /api/reportes/:id/historial| Historial de estados |
| PATCH  | /api/reportes/:id/estado   | Cambiar estado |
| GET    | /uploads/:file             | Servir imagen |

## Casos de uso implementados
- **CU-01** Registrar reporte (con imagen).
- **CU-02** Listar reportes con filtros.
- **CU-03** Cambiar estado siguiendo el workflow.

Ver `docs/` para detalles.

## GitFlow

```
main          o─────────────────────────────────o (1.0)
                                                 ▲
release/1.0                              o───────┘
                                         ▲
develop       o───o───o───o───o──────o───o
                  ▲   ▲   ▲          ▲
feature/CU-01 ────┘   │   │          │
feature/CU-02 ────────┘   │          │
feature/CU-03 ────────────┘          │
feature/patrones ────────────────────┘
```

Cada rama feature integra a `develop` mediante PR. La rama `release/1.0` se merge a `main` y a `develop` con tag.
