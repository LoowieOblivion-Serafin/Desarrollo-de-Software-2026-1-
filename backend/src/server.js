const path = require('path');
const Fastify = require('fastify');
const cors = require('@fastify/cors');
const multipart = require('@fastify/multipart');
const fstatic = require('@fastify/static');

const ReporteService = require('./services/ReporteService');
const LoggingServiceDecorator = require('./decorators/LoggingServiceDecorator');
const EventBus = require('./patterns/EventBus');
const LogObserver = require('./observers/LogObserver');
const NotificacionObserver = require('./observers/NotificacionObserver');
const reportesRoutes = require('./routes/reportes');

async function build() {
  const app = Fastify({ logger: true });

  await app.register(cors, { origin: true });
  await app.register(multipart, { limits: { fileSize: 10 * 1024 * 1024 } });
  await app.register(fstatic, {
    root: path.join(__dirname, '..', 'uploads'),
    prefix: '/uploads/'
  });

  // Wire observers (Observer pattern)
  const bus = EventBus.getInstance();
  bus.subscribe('reporte:creado', new LogObserver());
  bus.subscribe('reporte:creado', new NotificacionObserver());
  bus.subscribe('reporte:cambio_estado', new LogObserver());
  bus.subscribe('reporte:cambio_estado', new NotificacionObserver());

  // Decorator pattern: envolvemos el servicio base
  const servicio = new LoggingServiceDecorator(new ReporteService());

  await app.register(reportesRoutes, { servicio });

  app.get('/api/health', async () => ({ status: 'ok', ts: new Date().toISOString() }));

  return app;
}

async function start() {
  const app = await build();
  try {
    await app.listen({ port: 3000, host: '0.0.0.0' });
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

if (require.main === module) start();
module.exports = { build };
