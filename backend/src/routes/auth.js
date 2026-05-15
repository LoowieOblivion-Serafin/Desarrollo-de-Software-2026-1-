// Rutas de autenticacion: registro usuario, login usuario/admin, logout, perfil actual.
async function routes(fastify, opts) {
  const auth = opts.authService;

  // CU-04 Registrar usuario
  fastify.post('/api/auth/usuarios/registro', async (req, reply) => {
    try {
      const { email, password, nombre } = req.body ?? {};
      const u = auth.registrarUsuario({ email, password, nombre });
      return reply.code(201).send(u);
    } catch (e) {
      return reply.code(400).send({ error: e.message });
    }
  });

  // CU-05 Login usuario
  fastify.post('/api/auth/usuarios/login', async (req, reply) => {
    try {
      const { email, password } = req.body ?? {};
      const r = auth.login('usuario', email, password);
      return reply.send(r);
    } catch (e) {
      return reply.code(401).send({ error: e.message });
    }
  });

  // CU-08 Login admin
  fastify.post('/api/auth/admins/login', async (req, reply) => {
    try {
      const { email, password } = req.body ?? {};
      const r = auth.login('admin', email, password);
      return reply.send(r);
    } catch (e) {
      return reply.code(401).send({ error: e.message });
    }
  });

  // CU-06 Logout (cualquier tipo)
  fastify.post('/api/auth/logout', async (req, reply) => {
    if (!req.token) return reply.code(400).send({ error: 'falta token' });
    const ok = auth.logout(req.token);
    return { ok };
  });

  // Perfil del actor autenticado
  fastify.get('/api/auth/me', async (req, reply) => {
    if (!req.auth) return reply.code(401).send({ error: 'no autenticado' });
    return req.auth;
  });
}

module.exports = routes;
