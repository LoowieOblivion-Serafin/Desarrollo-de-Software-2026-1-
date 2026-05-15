# Especificación de Requisitos de Software (SRS)
## Sistema de Reporte de Baches en la Vía Pública
**Versión:** 1.0
**Fecha:** 2026-05-15
**Autor:** alvaro.taipe.c@uni.pe
**Estándar de referencia:** IEEE 830-1998 (adaptado)

---

## 1. Introducción

### 1.1 Propósito
Especificar los requisitos funcionales y no funcionales del sistema **REBA** (Reporte de Baches), una plataforma web que permite a ciudadanos reportar baches en la vía pública y a las autoridades municipales hacer seguimiento hasta su reparación.

### 1.2 Alcance
- Aplicación cliente-servidor con frontend web (HTML/JS) y backend REST (Node.js + Fastify).
- Persistencia local con SQLite.
- Soporte para adjuntar evidencia gráfica (imagen) en cada reporte.
- Workflow de gestión: pendiente → en proceso → resuelto / rechazado.

### 1.3 Definiciones, acrónimos y abreviaturas
| Término | Definición |
|---------|------------|
| Reporte | Incidencia de bache registrada por un ciudadano. |
| Estado | Etapa actual del reporte (pendiente, en_proceso, resuelto, rechazado). |
| Inspector | Funcionario municipal que evalúa y gestiona reportes. |
| API | Application Programming Interface. |
| SRS | Software Requirements Specification. |
| CU | Caso de Uso. |
| CP | Caso de Prueba. |
| GoF | Gang of Four (autores patrones de diseño). |

### 1.4 Visión general
La sección 2 describe el sistema en general, la 3 los requisitos detallados, la 4 la arquitectura y la 5 la trazabilidad.

---

## 2. Descripción general

### 2.1 Perspectiva del producto
Sistema web independiente. No reemplaza sistemas existentes; complementa los canales tradicionales de reporte ciudadano.

### 2.2 Actores
- **Ciudadano (anónimo o identificado por email):** crea reportes.
- **Inspector municipal:** consulta reportes y cambia su estado.

### 2.3 Funciones generales (escenario)
Un vecino de Lima detecta un bache de gran tamaño en la Av. Universitaria. Abre el sitio del municipio, toca *Reportar bache*, su navegador captura coordenadas GPS, escribe una descripción, adjunta una foto y selecciona severidad **alta**. El sistema almacena el reporte y lo deja en estado *pendiente*. El inspector de turno entra a la bandeja, filtra por severidad alta, marca el caso como *en_proceso* y, una vez ejecutada la cuadrilla, lo cierra como *resuelto*. El ciudadano queda registrado en el historial.

### 2.4 Restricciones
- Despliegue local (PC de la práctica).
- Lenguaje: JavaScript (Node 20+).
- Base de datos embebida (SQLite vía `better-sqlite3`).
- Tiempo de desarrollo: ≤ 3 horas.

---

## 3. Requisitos específicos

### 3.1 Requisitos funcionales

| ID | Requisito | Prioridad |
|----|-----------|-----------|
| RF-01 | El sistema debe permitir registrar un reporte con descripción, coordenadas, severidad y evidencia gráfica (imagen). | Alta |
| RF-02 | El sistema debe validar que la descripción tenga ≥ 5 caracteres, severidad ∈ {baja, media, alta} y coordenadas numéricas. | Alta |
| RF-03 | El sistema debe almacenar la imagen en el servidor y devolver su URL pública. | Alta |
| RF-04 | El sistema debe listar reportes con filtros opcionales por estado y severidad, ordenados por fecha de creación descendente. | Alta |
| RF-05 | El sistema debe permitir cambiar el estado de un reporte respetando las transiciones permitidas: pendiente→{en_proceso, rechazado}, en_proceso→{resuelto, rechazado}. | Alta |
| RF-06 | El sistema debe registrar el historial de cambios de estado por cada reporte (timestamp, actor, estado anterior y nuevo). | Media |
| RF-07 | El sistema debe notificar a observadores registrados los eventos `reporte:creado` y `reporte:cambio_estado`. | Media |
| RF-08 | El sistema debe exponer las operaciones vía API REST en JSON, salvo la subida de imagen (multipart/form-data). | Alta |

### 3.2 Requisitos no funcionales

| ID | Requisito |
|----|-----------|
| RNF-01 | **Rendimiento:** las respuestas de la API deben ser < 200 ms en localhost con carga ≤ 100 reportes. |
| RNF-02 | **Disponibilidad local:** el servidor debe levantar con `npm start` sin dependencias externas. |
| RNF-03 | **Seguridad básica:** validación de entradas en backend; tipo de archivo restringido a imagen; tamaño ≤ 10 MB. |
| RNF-04 | **Mantenibilidad:** uso de patrones de diseño GoF (Singleton, DAO, Repository, Observer, Decorator). |
| RNF-05 | **Trazabilidad:** cada requisito está conectado a un caso de uso y al menos un caso de prueba. |
| RNF-06 | **Portabilidad:** ejecutable en Windows, Linux y macOS sin cambios. |

### 3.3 Interfaces externas
- **HTTP/REST** sobre el puerto 3000 (configurable).
- **Multipart/form-data** para subir imágenes.
- **CORS habilitado** para consumir desde el frontend estático.

---

## 4. Arquitectura del sistema

### 4.1 Vista de capas

```
┌───────────────────────────────────────────────────┐
│   Frontend HTML/JS (CU-01, CU-02, CU-03)          │
└──────────────────────┬────────────────────────────┘
                       │ HTTP/JSON + multipart
┌──────────────────────▼────────────────────────────┐
│   Fastify Routes      (routes/reportes.js)        │
├───────────────────────────────────────────────────┤
│   Service Layer       (ReporteService)            │
│   ↑ envuelto por LoggingServiceDecorator           │
├───────────────────────────────────────────────────┤
│   Repository          (ReporteRepository)         │
├───────────────────────────────────────────────────┤
│   DAO                 (ReporteDAO) - SQL crudo    │
├───────────────────────────────────────────────────┤
│   Database Singleton  (better-sqlite3)            │
└───────────────────────────────────────────────────┘

EventBus (Singleton + Observer) ←→ LogObserver, NotificacionObserver
```

### 4.2 Patrones de diseño aplicados (vistos en clase)

| # | Patrón | Categoría GoF | Ubicación | Justificación |
|---|--------|---------------|-----------|---------------|
| 1 | **Singleton** | Creacional | `src/patterns/Database.js`, `src/patterns/EventBus.js` | Una sola conexión a la BD; un solo bus de eventos. |
| 2 | **DAO** | (Patrón de arquitectura) | `src/dao/ReporteDAO.js` | Aísla SQL del resto del sistema. |
| 3 | **Repository** | (Patrón de DDD) | `src/repositories/ReporteRepository.js` | Expone la persistencia como colección y centraliza reglas (transiciones de estado). |
| 4 | **Observer** | Comportamiento | `src/patterns/EventBus.js` + `src/observers/*.js` | Notifica eventos de dominio (log, notificación al ciudadano) sin acoplar el servicio. |
| 5 | **Decorator** | Estructural | `src/decorators/LoggingServiceDecorator.js` | Añade logging al servicio sin modificar su clase original. |

### 4.3 Modelo de datos

```sql
reportes(
  id INTEGER PK,
  descripcion TEXT,
  latitud REAL,
  longitud REAL,
  direccion TEXT,
  severidad TEXT CHECK(baja|media|alta),
  estado TEXT CHECK(pendiente|en_proceso|resuelto|rechazado) DEFAULT 'pendiente',
  imagen TEXT,         -- nombre de archivo en /uploads
  reportante TEXT,
  creado_en TEXT,
  actualizado_en TEXT
)

historial_estado(
  id INTEGER PK,
  reporte_id INTEGER FK,
  estado_anterior TEXT,
  estado_nuevo TEXT,
  actor TEXT,
  fecha TEXT
)
```

### 4.4 API REST

| Método | Ruta | Descripción | CU |
|--------|------|-------------|----|
| POST | /api/reportes | Crea reporte (multipart con imagen) | CU-01 |
| GET | /api/reportes | Lista reportes con filtros | CU-02 |
| GET | /api/reportes/:id | Detalle de un reporte | CU-02 |
| GET | /api/reportes/:id/historial | Historial de cambios | CU-03 |
| PATCH | /api/reportes/:id/estado | Cambia estado | CU-03 |
| GET | /uploads/:archivo | Sirve la imagen | CU-02 |
| GET | /api/health | Salud del servicio | — |

---

## 5. Trazabilidad

Ver `docs/trazabilidad.md` para la matriz **Requisito ↔ Caso de Uso ↔ Caso de Prueba ↔ Código**.

## 6. Workflow de desarrollo (GitFlow)

Estándar industrial de ramas:

- `main`: código en producción, sólo recibe merges desde `release/*` o `hotfix/*`.
- `develop`: rama de integración continua.
- `feature/CU-01-registrar-reporte`, `feature/CU-02-listar-reportes`, `feature/CU-03-cambiar-estado`: una rama por historia, integran a `develop`.
- `release/1.0`: estabilización previa al deploy.
- `hotfix/*`: correcciones urgentes desde `main`.

Cada commit referencia el ID del CU para trazabilidad total.
