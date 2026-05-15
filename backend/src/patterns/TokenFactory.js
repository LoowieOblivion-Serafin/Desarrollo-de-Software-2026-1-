// Patron: FACTORY METHOD
// Centraliza creacion de tokens de sesion. Permite cambiar el algoritmo
// (random hex hoy, JWT mañana) sin tocar a los servicios.
const crypto = require('node:crypto');

class TokenFactory {
  static crear(sujetoTipo, sujetoId) {
    const raw = crypto.randomBytes(24).toString('hex');
    return `${sujetoTipo}_${sujetoId}_${raw}`;
  }

  static expiracion(horas = 8) {
    const d = new Date(Date.now() + horas * 3600 * 1000);
    return d.toISOString().replace('T',' ').slice(0,19); // SQLite datetime
  }
}

module.exports = TokenFactory;
