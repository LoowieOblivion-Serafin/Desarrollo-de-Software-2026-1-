// Patron: DAO (Data Access Object)
// Intencion: aislar acceso a datos del resto de la aplicacion.
// Solo conoce SQL crudo y mapeo fila <-> objeto.
const DatabaseSingleton = require('../patterns/Database');

class ReporteDAO {
  constructor() {
    this.db = DatabaseSingleton.getInstance().getConnection();
  }

  insertar(r) {
    const stmt = this.db.prepare(`
      INSERT INTO reportes (descripcion, latitud, longitud, direccion, severidad, imagen, reportante)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const info = stmt.run(r.descripcion, r.latitud, r.longitud, r.direccion ?? null, r.severidad, r.imagen ?? null, r.reportante ?? null);
    return this.obtenerPorId(info.lastInsertRowid);
  }

  obtenerPorId(id) {
    return this.db.prepare('SELECT * FROM reportes WHERE id = ?').get(id);
  }

  listar(filtros = {}) {
    let sql = 'SELECT * FROM reportes WHERE 1=1';
    const params = [];
    if (filtros.estado) { sql += ' AND estado = ?'; params.push(filtros.estado); }
    if (filtros.severidad) { sql += ' AND severidad = ?'; params.push(filtros.severidad); }
    sql += ' ORDER BY creado_en DESC LIMIT ? OFFSET ?';
    params.push(filtros.limit ?? 50, filtros.offset ?? 0);
    return this.db.prepare(sql).all(...params);
  }

  actualizarEstado(id, nuevoEstado, actor) {
    const actual = this.obtenerPorId(id);
    if (!actual) return null;
    const tx = this.db.transaction(() => {
      this.db.prepare('UPDATE reportes SET estado = ?, actualizado_en = datetime(\'now\') WHERE id = ?').run(nuevoEstado, id);
      this.db.prepare('INSERT INTO historial_estado (reporte_id, estado_anterior, estado_nuevo, actor) VALUES (?, ?, ?, ?)')
        .run(id, actual.estado, nuevoEstado, actor ?? 'sistema');
    });
    tx();
    return this.obtenerPorId(id);
  }

  historial(id) {
    return this.db.prepare('SELECT * FROM historial_estado WHERE reporte_id = ? ORDER BY fecha ASC').all(id);
  }
}

module.exports = ReporteDAO;
