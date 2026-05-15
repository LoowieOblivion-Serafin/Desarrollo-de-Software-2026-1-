// Patron: SINGLETON
// Unica instancia de conexion SQLite (modulo built-in node:sqlite).
// Define el esquema completo: usuarios, admins, sesiones, reportes, historial_estado.
const { DatabaseSync } = require('node:sqlite');
const crypto = require('node:crypto');
const path = require('path');

class DatabaseSingleton {
  constructor() {
    if (DatabaseSingleton._instance) return DatabaseSingleton._instance;
    const dbPath = path.join(__dirname, '..', '..', 'baches.db');
    this.db = new DatabaseSync(dbPath);
    this.db.exec('PRAGMA journal_mode = WAL;');
    this.db.exec('PRAGMA foreign_keys = ON;');
    this._initSchema();
    this._seedAdminPorDefecto();
    DatabaseSingleton._instance = this;
  }

  _initSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        nombre TEXT,
        creado_en TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS admins (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        codigo TEXT NOT NULL UNIQUE,            -- ej. ADM001
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        nombre TEXT NOT NULL,
        rol TEXT NOT NULL DEFAULT 'inspector',  -- inspector | supervisor
        creado_en TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS sesiones (
        token TEXT PRIMARY KEY,
        sujeto_tipo TEXT NOT NULL CHECK(sujeto_tipo IN ('usuario','admin')),
        sujeto_id INTEGER NOT NULL,
        creado_en TEXT NOT NULL DEFAULT (datetime('now')),
        expira_en TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS reportes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        descripcion TEXT NOT NULL,
        latitud REAL NOT NULL,
        longitud REAL NOT NULL,
        direccion TEXT,
        severidad TEXT CHECK(severidad IN ('baja','media','alta')) NOT NULL,
        estado TEXT CHECK(estado IN ('pendiente','en_proceso','resuelto','rechazado')) NOT NULL DEFAULT 'pendiente',
        imagen TEXT,
        reportante_email TEXT,                  -- email libre (anonimo) o copia del usuario
        usuario_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
        admin_revisor_id INTEGER REFERENCES admins(id) ON DELETE SET NULL,
        creado_en TEXT NOT NULL DEFAULT (datetime('now')),
        actualizado_en TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS historial_estado (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        reporte_id INTEGER NOT NULL REFERENCES reportes(id) ON DELETE CASCADE,
        estado_anterior TEXT,
        estado_nuevo TEXT NOT NULL,
        admin_id INTEGER REFERENCES admins(id) ON DELETE SET NULL,
        comentario TEXT,
        fecha TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE INDEX IF NOT EXISTS idx_reportes_usuario ON reportes(usuario_id);
      CREATE INDEX IF NOT EXISTS idx_reportes_estado ON reportes(estado);
      CREATE INDEX IF NOT EXISTS idx_historial_reporte ON historial_estado(reporte_id);
    `);
  }

  _seedAdminPorDefecto() {
    const existe = this.db.prepare('SELECT id FROM admins WHERE codigo = ?').get('ADM001');
    if (existe) return;
    const hash = this._hashPassword('admin123');
    this.db.prepare(`
      INSERT INTO admins (codigo, email, password_hash, nombre, rol)
      VALUES (?, ?, ?, ?, ?)
    `).run('ADM001', 'admin@municipio.gob.pe', hash, 'Administrador General', 'supervisor');
    this.db.prepare(`
      INSERT INTO admins (codigo, email, password_hash, nombre, rol)
      VALUES (?, ?, ?, ?, ?)
    `).run('ADM002', 'inspector1@municipio.gob.pe', this._hashPassword('inspector123'), 'Inspector Uno', 'inspector');
  }

  _hashPassword(plano) {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(plano, salt, 32).toString('hex');
    return `${salt}:${hash}`;
  }

  getConnection() { return this.db; }

  transaction(fn) {
    this.db.exec('BEGIN');
    try {
      const r = fn();
      this.db.exec('COMMIT');
      return r;
    } catch (e) {
      this.db.exec('ROLLBACK');
      throw e;
    }
  }

  static getInstance() {
    if (!DatabaseSingleton._instance) new DatabaseSingleton();
    return DatabaseSingleton._instance;
  }
}

module.exports = DatabaseSingleton;
