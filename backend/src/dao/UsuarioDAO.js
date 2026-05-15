// Patron: DAO - acceso a la tabla usuarios.
const DatabaseSingleton = require('../patterns/Database');

class UsuarioDAO {
  constructor() {
    this.db = DatabaseSingleton.getInstance().getConnection();
  }

  crear(u) {
    const info = this.db.prepare(`
      INSERT INTO usuarios (email, password_hash, nombre) VALUES (?, ?, ?)
    `).run(u.email, u.password_hash, u.nombre ?? null);
    return this.obtenerPorId(info.lastInsertRowid);
  }

  obtenerPorId(id) {
    return this.db.prepare('SELECT id, email, nombre, creado_en FROM usuarios WHERE id = ?').get(id);
  }

  obtenerPorEmail(email) {
    return this.db.prepare('SELECT * FROM usuarios WHERE email = ?').get(email);
  }
}

module.exports = UsuarioDAO;
