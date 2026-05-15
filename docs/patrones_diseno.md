# Patrones de Diseño aplicados

Basados en lo visto en clase (PDF *Patrones de Diseño* — Sem. 6, Sesión 11): **Singleton, Observer, Decorator, Repository, DAO**. Plus los tres principios:

> 1. Programar para una **interfaz**, no una implementación.
> 2. Favorecer la **composición** frente a la herencia.
> 3. **Encapsular** lo que varía.

## 1. Singleton (Creacional)

**Intención:** garantizar una única instancia y un punto global de acceso.

**Implementación:** `src/patterns/Database.js`, `src/patterns/EventBus.js`

```js
class DatabaseSingleton {
  constructor() {
    if (DatabaseSingleton._instance) return DatabaseSingleton._instance;
    this.db = new Database(dbPath);
    DatabaseSingleton._instance = this;
  }
  static getInstance() { ... }
}
```

**Por qué aquí:** SQLite es un único archivo; varias conexiones generan bloqueos y desperdicio. Para el `EventBus` queremos que **todos** los observers vean el mismo bus.

---

## 2. DAO (Data Access Object)

**Intención:** separar el acceso a datos del resto de la aplicación.

**Implementación:** `src/dao/ReporteDAO.js` — sólo SQL crudo y mapeo fila ↔ objeto.

```js
class ReporteDAO {
  insertar(r) { return this.db.prepare('INSERT ...').run(...); }
  obtenerPorId(id) { ... }
  listar(filtros) { ... }
  actualizarEstado(id, estado, actor) { /* transacción */ }
}
```

**Beneficio:** si mañana se migra a Postgres, sólo cambia este archivo.

---

## 3. Repository (DDD/POEAA)

**Intención:** ofrecer una abstracción tipo *colección en memoria* sobre la persistencia, y centralizar reglas de negocio simples (transiciones de estado).

**Implementación:** `src/repositories/ReporteRepository.js`

```js
const TRANSICIONES = {
  pendiente:  ['en_proceso', 'rechazado'],
  en_proceso: ['resuelto', 'rechazado'],
  resuelto:   [],
  rechazado:  []
};
class ReporteRepository {
  cambiarEstado(id, nuevoEstado, actor) { /* valida y delega al DAO */ }
}
```

**Diferencia con el DAO:** el DAO sólo conoce SQL; el Repository expresa el lenguaje del dominio (`cambiarEstado`, `buscarPorId`).

---

## 4. Observer (Comportamiento)

**Intención:** definir una dependencia uno-a-muchos para que, cuando un objeto cambie de estado, todos sus observadores sean notificados.

**Implementación:** `src/patterns/EventBus.js` (sujeto) + `src/observers/*.js` (observadores).

```js
bus.subscribe('reporte:creado', new LogObserver());
bus.subscribe('reporte:cambio_estado', new NotificacionObserver());
servicio.crearReporte(...); // dispara bus.notify('reporte:creado', r)
```

**Beneficio:** el servicio no conoce a quién avisar; añadir un canal nuevo (email, SMS) no cambia su código.

---

## 5. Decorator (Estructural)

**Intención:** añadir responsabilidades a un objeto sin alterar su clase.

**Implementación:** `src/decorators/LoggingServiceDecorator.js` envuelve a `ReporteService` y añade `console.log` antes/después de cada operación.

```js
const servicio = new LoggingServiceDecorator(new ReporteService());
```

**Beneficio:** el logging es opcional; se puede componer con otros decorators (auth, metrics) sin modificar `ReporteService`.

---

## Resumen de cumplimiento de principios

| Principio | Aplicación |
|-----------|------------|
| Programar para interfaz | Cualquier reemplazo del DAO/Repository implementa los mismos métodos. |
| Composición sobre herencia | `LoggingServiceDecorator` compone (no hereda) `ReporteService`. |
| Encapsular lo que varía | Las transiciones de estado están aisladas en un objeto, no esparcidas en `if`s. |
