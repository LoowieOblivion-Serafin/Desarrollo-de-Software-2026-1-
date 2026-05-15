// Patron: STRATEGY
// Define una interfaz comun para autenticar distintos tipos de sujetos
// (usuario ciudadano vs administrador municipal) sin que el servicio sepa
// los detalles. Encapsula lo que varia.
const crypto = require('node:crypto');
const UsuarioDAO = require('../dao/UsuarioDAO');
const AdminDAO = require('../dao/AdminDAO');

function verificarPassword(plano, hashGuardado) {
  const [salt, hash] = hashGuardado.split(':');
  const probado = crypto.scryptSync(plano, salt, 32).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(probado, 'hex'));
}

class AuthStrategy {
  autenticar(email, password) { throw new Error('no implementado'); }
  obtenerPorId(id) { throw new Error('no implementado'); }
  tipo() { throw new Error('no implementado'); }
}

class UsuarioAuthStrategy extends AuthStrategy {
  constructor() { super(); this.dao = new UsuarioDAO(); }
  tipo() { return 'usuario'; }
  autenticar(email, password) {
    const u = this.dao.obtenerPorEmail(email);
    if (!u || !verificarPassword(password, u.password_hash)) return null;
    return { id: u.id, email: u.email, nombre: u.nombre };
  }
  obtenerPorId(id) { return this.dao.obtenerPorId(id); }
}

class AdminAuthStrategy extends AuthStrategy {
  constructor() { super(); this.dao = new AdminDAO(); }
  tipo() { return 'admin'; }
  autenticar(email, password) {
    const a = this.dao.obtenerPorEmail(email);
    if (!a || !verificarPassword(password, a.password_hash)) return null;
    return { id: a.id, codigo: a.codigo, email: a.email, nombre: a.nombre, rol: a.rol };
  }
  obtenerPorId(id) { return this.dao.obtenerPorId(id); }
}

module.exports = { AuthStrategy, UsuarioAuthStrategy, AdminAuthStrategy, verificarPassword };
