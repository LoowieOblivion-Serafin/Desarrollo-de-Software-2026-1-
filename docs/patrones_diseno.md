# Patrones de Diseño aplicados — REBA v2.0

Basados en lo visto en clase (PDF *Patrones de Diseño* — Sem. 6, Sesión 11) y extendidos con dos más para soportar auth: **Strategy** y **Factory Method**.

> Principios GoF:
> 1. Programar para una **interfaz**, no una implementación.
> 2. Favorecer **composición** sobre herencia.
> 3. **Encapsular** lo que varía.

## Tabla resumen — qué patrón se usa en qué CU y qué requisito cubre

| # | Patrón | Categoría | Ubicación | CU usados | Requisitos |
|---|--------|-----------|-----------|-----------|-------------|
| 1 | Singleton | Creacional | `patterns/Database.js`, `patterns/EventBus.js` | CU-01..08 | RF-07, RNF-04 |
| 2 | DAO | Acceso a datos | `dao/ReporteDAO.js`, `dao/UsuarioDAO.js`, `dao/AdminDAO.js`, `dao/SesionDAO.js` | CU-01..08 | RF-01, RF-09, RF-11, RF-15, RF-17 |
| 3 | Repository | DDD | `repositories/ReporteRepository.js` | CU-01, 02, 03, 07 | RF-02, RF-04, RF-05, RF-14 |
| 4 | Observer | Comportamiento | `patterns/EventBus.js`, `observers/LogObserver.js`, `observers/NotificacionObserver.js`, `observers/AuditObserver.js` | CU-01, 03, 04, 05, 06 | RF-07, RNF-07 |
| 5 | Decorator | Estructural | `decorators/LoggingServiceDecorator.js` | CU-01, 02, 03 | RNF-04 |
| 6 | Strategy | Comportamiento | `auth/AuthStrategy.js` | CU-05, 08 | RF-11, RF-16, RF-18 |
| 7 | Factory Method | Creacional | `patterns/TokenFactory.js` | CU-05, 08 | RF-11, RF-16 |

---

## 1. Singleton

**Dónde:** `DatabaseSingleton` y `EventBus`.

```js
static getInstance() {
  if (!DatabaseSingleton._instance) new DatabaseSingleton();
  return DatabaseSingleton._instance;
}
```

**Por qué:** SQLite con WAL funciona mejor con una sola handle. El `EventBus` debe ser único para que todos los suscriptores reciban los eventos. **Aplica a CU-01..CU-08**.

---

## 2. DAO

**Dónde:** carpeta `dao/`.

**Por qué:** aislamos SQL del resto. Si mañana migramos a Postgres, sólo cambian estos archivos. **Aplica a todos los CU**.

---

## 3. Repository

**Dónde:** `ReporteRepository`.

```js
const TRANSICIONES = { pendiente:['en_proceso','rechazado'], en_proceso:['resuelto','rechazado'], resuelto:[], rechazado:[] };
```

**Por qué:** encapsula las reglas de negocio (transiciones de estado, validación de coordenadas) y expone una abstracción tipo colección. **Aplica a CU-01, 02, 03, 07**.

---

## 4. Observer

**Dónde:** `EventBus.subscribe(evento, observer)` + observers.

Eventos disparados:
- `reporte:creado` (CU-01) → Log + Notificación
- `reporte:cambio_estado` (CU-03) → Log + Notificación + **AuditObserver**
- `usuario:registrado` (CU-04) → Log
- `sesion:abierta` (CU-05, CU-08) → Log
- `sesion:cerrada` (CU-06) → Log

**Por qué:** los servicios no conocen quién escucha; añadir un canal nuevo (email, SMS) no toca código existente.

---

## 5. Decorator

**Dónde:** `LoggingServiceDecorator` envuelve a `ReporteService`.

```js
const servicio = new LoggingServiceDecorator(new ReporteService());
```

**Por qué:** añade logging sin modificar la clase original. **Aplica a CU-01, 02, 03**.

---

## 6. Strategy (extensión para auth)

**Dónde:** `AuthStrategy` (interfaz abstracta), `UsuarioAuthStrategy`, `AdminAuthStrategy`.

```js
class AuthService {
  constructor() {
    this.strategies = { usuario: new UsuarioAuthStrategy(), admin: new AdminAuthStrategy() };
  }
  login(tipo, email, password) {
    return this.strategies[tipo].autenticar(email, password);
  }
}
```

**Por qué:** la verificación de credenciales varía por tipo de sujeto (tabla `usuarios` vs `admins`, con o sin `codigo`). Encapsulamos esa variación. **Aplica a CU-05, CU-08** (cubre RF-11, RF-16, RF-18).

---

## 7. Factory Method (extensión para tokens)

**Dónde:** `TokenFactory.crear(tipo, id)` + `TokenFactory.expiracion(horas)`.

**Por qué:** centraliza la creación del token. Si mañana cambiamos de "string aleatorio" a JWT firmado, solo cambia esta clase. **Aplica a CU-05, CU-08**.

---

## Cumplimiento de los 3 principios

| Principio | Cómo se aplica |
|-----------|-----------------|
| Programar para interfaz | `AuthStrategy` define el contrato; `AuthService` no conoce a `Usuario` o `Admin`. |
| Composición sobre herencia | `LoggingServiceDecorator` compone `ReporteService` en vez de heredar de él. |
| Encapsular lo que varía | Las TRANSICIONES y las estrategias de auth son objetos que se intercambian. |
