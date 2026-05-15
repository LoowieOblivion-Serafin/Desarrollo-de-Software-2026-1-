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
const AuditObserver = require('./observers/AuditObserver');
const AuthService = require('./auth/AuthService');
const { buildAuthHook } = require('./auth/authHook');
const reportesRoutes = require('./routes/reportes');
const authRoutes = require('./routes/auth');

async function build() {
  const app = Fastify({ logger: true });

  await app.register(cors, { origin: true });
  await app.register(multipart, { limits: { fileSize: 10 * 1024 * 1024 } });
  await app.register(fstatic, {
    root: path.join(__dirname, '..', 'uploads'),
    prefix: '/uploads/'
  });

  // Observers (Observer pattern + EventBus Singleton)
  const bus = EventBus.getInstance();
  const log = new LogObserver();
  const noti = new NotificacionObserver();
  const audit = new AuditObserver();
  bus.subscribe('reporte:creado', log);
  bus.subscribe('reporte:creado', noti);
  bus.subscribe('reporte:cambio_estado', log);
  bus.subscribe('reporte:cambio_estado', noti);
  bus.subscribe('reporte:cambio_estado', audit);
  bus.subscribe('usuario:registrado', log);
  bus.subscribe('sesion:abierta', log);
  bus.subscribe('sesion:cerrada', log);

  // Service envuelto por Decorator
  const servicio = new LoggingServiceDecorator(new ReporteService());
  const authService = new AuthService();

  // Hook global: resuelve req.auth a partir del Bearer token
  app.addHook('preHandler', buildAuthHook(authService));

  await app.register(authRoutes, { authService });
  await app.register(reportesRoutes, { servicio });

  app.get('/api/health', async () => ({ status: 'ok', ts: new Date().toISOString() }));

  return app;
}

async function start() {
  const app = await build();
  try {
    await app.listen({ port: 3000, host: '0.0.0.0' });
  } catch (err) { app.log.error(err); process.exit(1); }
}

if (require.main === module) start();
module.exports = { build };
