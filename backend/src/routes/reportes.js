const path = require('path');
const fs = require('fs');
const { pipeline } = require('stream/promises');

const UPLOADS_DIR = path.join(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

async function routes(fastify, opts) {
  const servicio = opts.servicio;

  // CU-01: registrar reporte (con imagen via multipart)
  fastify.post('/api/reportes', async (req, reply) => {
    if (!req.isMultipart()) return reply.code(400).send({ error: 'use multipart/form-data' });

    const datos = {};
    let imagenFilename = null;

    const parts = req.parts();
    for await (const part of parts) {
      if (part.type === 'file') {
        const ext = path.extname(part.filename || '.jpg');
        imagenFilename = `${Date.now()}_${Math.random().toString(36).slice(2,8)}${ext}`;
        await pipeline(part.file, fs.createWriteStream(path.join(UPLOADS_DIR, imagenFilename)));
      } else {
        datos[part.fieldname] = part.value;
      }
    }

    try {
      const reporte = servicio.crearReporte({
        descripcion: datos.descripcion,
        latitud: parseFloat(datos.latitud),
        longitud: parseFloat(datos.longitud),
        direccion: datos.direccion,
        severidad: datos.severidad,
        reportante: datos.reportante,
        imagen: imagenFilename
      });
      return reply.code(201).send(reporte);
    } catch (e) {
      return reply.code(400).send({ error: e.message });
    }
  });

  // CU-02: listar reportes (con filtros)
  fastify.get('/api/reportes', async (req, reply) => {
    const { estado, severidad, limit, offset } = req.query;
    const lista = servicio.listarReportes({
      estado, severidad,
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined
    });
    return lista;
  });

  fastify.get('/api/reportes/:id', async (req, reply) => {
    const r = servicio.obtenerReporte(parseInt(req.params.id));
    if (!r) return reply.code(404).send({ error: 'no existe' });
    return r;
  });

  fastify.get('/api/reportes/:id/historial', async (req) => {
    return servicio.historial(parseInt(req.params.id));
  });

  // CU-03: cambiar estado del reporte
  fastify.patch('/api/reportes/:id/estado', async (req, reply) => {
    try {
      const { estado, actor } = req.body;
      const r = servicio.cambiarEstado(parseInt(req.params.id), estado, actor);
      return r;
    } catch (e) {
      return reply.code(400).send({ error: e.message });
    }
  });
}

module.exports = routes;
