const path = require('path');
const fs = require('fs');
const { pipeline } = require('stream/promises');
const { requireUsuario, requireAdmin } = require('../auth/authHook');

const UPLOADS_DIR = path.join(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

async function routes(fastify, opts) {
  const servicio = opts.servicio;

  // CU-01 Registrar reporte (ANONIMO o LOGUEADO usuario).
  // Si hay sesion de usuario: se asocia usuario_id y reportante_email = email del usuario.
  fastify.post('/api/reportes', async (req, reply) => {
    if (!req.isMultipart()) return reply.code(400).send({ error: 'use multipart/form-data' });

    const datos = {};
    let imagenFilename = null;

    for await (const part of req.parts()) {
      if (part.type === 'file') {
        const ext = path.extname(part.filename || '.jpg');
        imagenFilename = `${Date.now()}_${Math.random().toString(36).slice(2,8)}${ext}`;
        await pipeline(part.file, fs.createWriteStream(path.join(UPLOADS_DIR, imagenFilename)));
      } else {
        datos[part.fieldname] = part.value;
      }
    }

    let usuarioId = null;
    let reportanteEmail = datos.reportante_email ?? null;
    if (req.auth && req.auth.tipo === 'usuario') {
      usuarioId = req.auth.sujeto.id;
      reportanteEmail = req.auth.sujeto.email;
    }

    try {
      const reporte = servicio.crearReporte({
        descripcion: datos.descripcion,
        latitud: parseFloat(datos.latitud),
        longitud: parseFloat(datos.longitud),
        direccion: datos.direccion,
        severidad: datos.severidad,
        reportante_email: reportanteEmail,
        usuario_id: usuarioId,
        imagen: imagenFilename
      });
      return reply.code(201).send(reporte);
    } catch (e) {
      return reply.code(400).send({ error: e.message });
    }
  });

  // CU-07 Mis reportes (USUARIO)
  fastify.get('/api/usuarios/me/reportes', async (req, reply) => {
    if (!requireUsuario(req, reply)) return;
    return servicio.listarReportes({ usuario_id: req.auth.sujeto.id });
  });

  // CU-02 Listar reportes (ADMIN)
  fastify.get('/api/reportes', async (req, reply) => {
    if (!requireAdmin(req, reply)) return;
    const { estado, severidad, limit, offset } = req.query;
    return servicio.listarReportes({
      estado, severidad,
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined
    });
  });

  // Detalle: admin siempre; usuario solo si es suyo.
  fastify.get('/api/reportes/:id', async (req, reply) => {
    const r = servicio.obtenerReporte(parseInt(req.params.id));
    if (!r) return reply.code(404).send({ error: 'no existe' });
    if (req.auth?.tipo === 'admin') return r;
    if (req.auth?.tipo === 'usuario' && r.usuario_id === req.auth.sujeto.id) return r;
    return reply.code(403).send({ error: 'no autorizado' });
  });

  fastify.get('/api/reportes/:id/historial', async (req, reply) => {
    if (!requireAdmin(req, reply)) return;
    return servicio.historial(parseInt(req.params.id));
  });

  // CU-03 Cambiar estado (ADMIN). Registra admin_revisor_id + entrada en historial.
  fastify.patch('/api/reportes/:id/estado', async (req, reply) => {
    if (!requireAdmin(req, reply)) return;
    try {
      const { estado, comentario } = req.body ?? {};
      const adminId = req.auth.sujeto.id;
      const r = servicio.cambiarEstado(parseInt(req.params.id), estado, adminId, comentario);
      return r;
    } catch (e) {
      return reply.code(400).send({ error: e.message });
    }
  });
}

module.exports = routes;
