// Hook Fastify que resuelve el token y deja req.auth con { tipo, sujeto } o null.
// Helpers requireUsuario / requireAdmin para proteger rutas.

function extraerToken(req) {
  const h = req.headers['authorization'];
  if (!h) return null;
  const m = /^Bearer\s+(.+)$/i.exec(h);
  return m ? m[1] : null;
}

function buildAuthHook(authService) {
  return async function authHook(req) {
    const token = extraerToken(req);
    req.auth = authService.resolverPorToken(token);
    req.token = token;
  };
}

function requireUsuario(req, reply) {
  if (!req.auth || req.auth.tipo !== 'usuario') {
    reply.code(401).send({ error: 'se requiere sesion de usuario' });
    return false;
  }
  return true;
}

function requireAdmin(req, reply) {
  if (!req.auth || req.auth.tipo !== 'admin') {
    reply.code(403).send({ error: 'se requiere sesion de administrador' });
    return false;
  }
  return true;
}

module.exports = { buildAuthHook, requireUsuario, requireAdmin };
