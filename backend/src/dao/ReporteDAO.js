// Patron: DAO - tabla reportes.
const DatabaseSingleton = require('../patterns/Database');

class ReporteDAO {
  constructor() {
    this.singleton = DatabaseSingleton.getInstance();
    this.db = this.singleton.getConnection();
  }

  insertar(r) {
    const info = this.db.prepare(`
      INSERT INTO reportes
        (descripcion, latitud, longitud, direccion, severidad, imagen, reportante_email, usuario_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      r.descripcion, r.latitud, r.longitud,
      r.direccion ?? null, r.severidad,
      r.imagen ?? null, r.reportante_email ?? null,
      r.usuario_id ?? null
    );
    return this.obtenerPorId(info.lastInsertRowid);
  }

  obtenerPorId(id) {
    return this.db.prepare(`
      SELECT r.*, a.codigo AS admin_revisor_codigo, a.nombre AS admin_revisor_nombre
      FROM reportes r LEFT JOIN admins a ON a.id = r.admin_revisor_id
      WHERE r.id = ?
    `).get(id);
  }

  listar(filtros = {}) {
    let sql = `
      SELECT r.*, a.codigo AS admin_revisor_codigo
      FROM reportes r LEFT JOIN admins a ON a.id = r.admin_revisor_id
      WHERE 1=1`;
    const params = [];
    if (filtros.estado) { sql += ' AND r.estado = ?'; params.push(filtros.estado); }
    if (filtros.severidad) { sql += ' AND r.severidad = ?'; params.push(filtros.severidad); }
    if (filtros.usuario_id) { sql += ' AND r.usuario_id = ?'; params.push(filtros.usuario_id); }
    sql += ' ORDER BY r.creado_en DESC LIMIT ? OFFSET ?';
    params.push(filtros.limit ?? 50, filtros.offset ?? 0);
    return this.db.prepare(sql).all(...params);
  }

  actualizarEstado(id, nuevoEstado, adminId, comentario) {
    const actual = this.obtenerPorId(id);
    if (!actual) return null;
    this.singleton.transaction(() => {
      this.db.prepare(`
        UPDATE reportes
           SET estado = ?, admin_revisor_id = ?, actualizado_en = datetime('now')
         WHERE id = ?
      `).run(nuevoEstado, adminId ?? null, id);
      this.db.prepare(`
        INSERT INTO historial_estado (reporte_id, estado_anterior, estado_nuevo, admin_id, comentario)
        VALUES (?, ?, ?, ?, ?)
      `).run(id, actual.estado, nuevoEstado, adminId ?? null, comentario ?? null);
    });
    return this.obtenerPorId(id);
  }

  historial(id) {
    return this.db.prepare(`
      SELECT h.*, a.codigo AS admin_codigo, a.nombre AS admin_nombre
      FROM historial_estado h LEFT JOIN admins a ON a.id = h.admin_id
      WHERE h.reporte_id = ? ORDER BY h.fecha ASC
    `).all(id);
  }
}

module.exports = ReporteDAO;
