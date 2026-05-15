// Patron: DAO - acceso a la tabla admins.
const DatabaseSingleton = require('../patterns/Database');

class AdminDAO {
  constructor() {
    this.db = DatabaseSingleton.getInstance().getConnection();
  }

  obtenerPorId(id) {
    return this.db.prepare('SELECT id, codigo, email, nombre, rol, creado_en FROM admins WHERE id = ?').get(id);
  }

  obtenerPorEmail(email) {
    return this.db.prepare('SELECT * FROM admins WHERE email = ?').get(email);
  }

  obtenerPorCodigo(codigo) {
    return this.db.prepare('SELECT * FROM admins WHERE codigo = ?').get(codigo);
  }

  listar() {
    return this.db.prepare('SELECT id, codigo, email, nombre, rol, creado_en FROM admins').all();
  }
}

module.exports = AdminDAO;
