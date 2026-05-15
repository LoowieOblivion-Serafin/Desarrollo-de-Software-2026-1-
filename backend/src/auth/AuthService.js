// Orquesta el flujo de autenticacion usando Strategy + TokenFactory.
const crypto = require('node:crypto');
const SesionDAO = require('../dao/SesionDAO');
const UsuarioDAO = require('../dao/UsuarioDAO');
const TokenFactory = require('../patterns/TokenFactory');
const { UsuarioAuthStrategy, AdminAuthStrategy } = require('./AuthStrategy');
const EventBus = require('../patterns/EventBus');

function hashPassword(plano) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(plano, salt, 32).toString('hex');
  return `${salt}:${hash}`;
}

class AuthService {
  constructor() {
    this.sesionDAO = new SesionDAO();
    this.usuarioDAO = new UsuarioDAO();
    this.strategies = {
      usuario: new UsuarioAuthStrategy(),
      admin: new AdminAuthStrategy()
    };
    this.bus = EventBus.getInstance();
  }

  registrarUsuario({ email, password, nombre }) {
    if (!email || !/^[^@]+@[^@]+\.[^@]+$/.test(email)) throw new Error('email invalido');
    if (!password || password.length < 6) throw new Error('password muy corto (>=6)');
    if (this.usuarioDAO.obtenerPorEmail(email)) throw new Error('email ya registrado');
    const u = this.usuarioDAO.crear({ email, password_hash: hashPassword(password), nombre });
    this.bus.notify('usuario:registrado', u);
    return u;
  }

  login(tipo, email, password) {
    const strategy = this.strategies[tipo];
    if (!strategy) throw new Error('tipo de sujeto invalido');
    const sujeto = strategy.autenticar(email, password);
    if (!sujeto) throw new Error('credenciales invalidas');
    const token = TokenFactory.crear(tipo, sujeto.id);
    this.sesionDAO.crear({
      token, sujeto_tipo: tipo, sujeto_id: sujeto.id,
      expira_en: TokenFactory.expiracion(8)
    });
    this.bus.notify('sesion:abierta', { tipo, sujeto });
    return { token, sujeto, tipo };
  }

  logout(token) {
    const r = this.sesionDAO.eliminar(token);
    this.bus.notify('sesion:cerrada', { token });
    return r.changes > 0;
  }

  resolverPorToken(token) {
    if (!token) return null;
    const s = this.sesionDAO.obtener(token);
    if (!s) return null;
    const strategy = this.strategies[s.sujeto_tipo];
    const sujeto = strategy.obtenerPorId(s.sujeto_id);
    if (!sujeto) return null;
    return { tipo: s.sujeto_tipo, sujeto };
  }
}

module.exports = AuthService;
