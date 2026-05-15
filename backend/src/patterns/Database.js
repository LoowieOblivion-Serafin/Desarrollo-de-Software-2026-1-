// Patron: SINGLETON
// Intencion: garantizar una unica instancia de conexion a SQLite.
// Justificacion: una sola conexion compartida evita locks y desperdicio de recursos.
const Database = require('better-sqlite3');
const path = require('path');

class DatabaseSingleton {
  constructor() {
    if (DatabaseSingleton._instance) return DatabaseSingleton._instance;
    const dbPath = path.join(__dirname, '..', '..', 'baches.db');
    this.db = new Database(dbPath);
    this.db.pragma('journal_mode = WAL');
    this._initSchema();
    DatabaseSingleton._instance = this;
  }

  _initSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS reportes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        descripcion TEXT NOT NULL,
        latitud REAL NOT NULL,
        longitud REAL NOT NULL,
        direccion TEXT,
        severidad TEXT CHECK(severidad IN ('baja','media','alta')) NOT NULL,
        estado TEXT CHECK(estado IN ('pendiente','en_proceso','resuelto','rechazado')) NOT NULL DEFAULT 'pendiente',
        imagen TEXT,
        reportante TEXT,
        creado_en TEXT NOT NULL DEFAULT (datetime('now')),
        actualizado_en TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE TABLE IF NOT EXISTS historial_estado (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        reporte_id INTEGER NOT NULL,
        estado_anterior TEXT,
        estado_nuevo TEXT NOT NULL,
        actor TEXT,
        fecha TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY(reporte_id) REFERENCES reportes(id)
      );
    `);
  }

  getConnection() { return this.db; }

  static getInstance() {
    if (!DatabaseSingleton._instance) new DatabaseSingleton();
    return DatabaseSingleton._instance;
  }
}

module.exports = DatabaseSingleton;
