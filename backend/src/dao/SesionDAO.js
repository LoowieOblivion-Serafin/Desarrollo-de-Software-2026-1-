// Patron: DAO - tabla sesiones.
const DatabaseSingleton = require('../patterns/Database');

class SesionDAO {
  constructor() {
    this.db = DatabaseSingleton.getInstance().getConnection();
  }

  crear(s) {
    this.db.prepare(`
      INSERT INTO sesiones (token, sujeto_tipo, sujeto_id, expira_en)
      VALUES (?, ?, ?, ?)
    `).run(s.token, s.sujeto_tipo, s.sujeto_id, s.expira_en);
    return s;
  }

  obtener(token) {
    return this.db.prepare("SELECT * FROM sesiones WHERE token = ? AND expira_en > datetime('now')").get(token);
  }

  eliminar(token) {
    return this.db.prepare('DELETE FROM sesiones WHERE token = ?').run(token);
  }
}

module.exports = SesionDAO;
