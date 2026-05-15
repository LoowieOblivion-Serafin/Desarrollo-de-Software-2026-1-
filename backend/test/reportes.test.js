// Tests automatizados — CU-01..CU-08.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'baches.db');
for (const f of ['baches.db', 'baches.db-shm', 'baches.db-wal']) {
  const p = path.join(__dirname, '..', f);
  if (fs.existsSync(p)) try { fs.unlinkSync(p); } catch {}
}

const { build } = require('../src/server');

let app;
let tokenUsuario;
let tokenAdmin;
let reporteId;

test.before(async () => { app = await build(); });
test.after(async () => { await app.close(); });

// ============================================================
// CU-04 Registro de usuario
// ============================================================
test('CU-04 registrar usuario valido', async () => {
  const res = await app.inject({
    method: 'POST',
    url: '/api/auth/usuarios/registro',
    headers: { 'content-type': 'application/json' },
    payload: JSON.stringify({ email: 'juan@vecino.pe', password: 'secreto123', nombre: 'Juan' })
  });
  assert.equal(res.statusCode, 201);
  const u = JSON.parse(res.body);
  assert.equal(u.email, 'juan@vecino.pe');
  assert.ok(u.id);
});

test('CU-04-CP02 email duplicado rechazado', async () => {
  const res = await app.inject({
    method: 'POST',
    url: '/api/auth/usuarios/registro',
    headers: { 'content-type': 'application/json' },
    payload: JSON.stringify({ email: 'juan@vecino.pe', password: 'otrosecreto' })
  });
  assert.equal(res.statusCode, 400);
});

test('CU-04-CP03 password corto rechazado', async () => {
  const res = await app.inject({
    method: 'POST',
    url: '/api/auth/usuarios/registro',
    headers: { 'content-type': 'application/json' },
    payload: JSON.stringify({ email: 'maria@vecino.pe', password: '123' })
  });
  assert.equal(res.statusCode, 400);
});

// ============================================================
// CU-05 Login usuario
// ============================================================
test('CU-05 login usuario devuelve token', async () => {
  const res = await app.inject({
    method: 'POST',
    url: '/api/auth/usuarios/login',
    headers: { 'content-type': 'application/json' },
    payload: JSON.stringify({ email: 'juan@vecino.pe', password: 'secreto123' })
  });
  assert.equal(res.statusCode, 200);
  const body = JSON.parse(res.body);
  assert.equal(body.tipo, 'usuario');
  assert.ok(body.token);
  tokenUsuario = body.token;
});

test('CU-05-CP02 credenciales invalidas', async () => {
  const res = await app.inject({
    method: 'POST', url: '/api/auth/usuarios/login',
    headers: { 'content-type': 'application/json' },
    payload: JSON.stringify({ email: 'juan@vecino.pe', password: 'malpw' })
  });
  assert.equal(res.statusCode, 401);
});

// ============================================================
// CU-08 Login admin (seed ADM001)
// ============================================================
test('CU-08 login admin por defecto', async () => {
  const res = await app.inject({
    method: 'POST', url: '/api/auth/admins/login',
    headers: { 'content-type': 'application/json' },
    payload: JSON.stringify({ email: 'admin@municipio.gob.pe', password: 'admin123' })
  });
  assert.equal(res.statusCode, 200);
  const body = JSON.parse(res.body);
  assert.equal(body.tipo, 'admin');
  assert.equal(body.sujeto.codigo, 'ADM001');
  tokenAdmin = body.token;
});

// ============================================================
// CU-01 Crear reporte: anonimo y logueado
// ============================================================
test('CU-01 registrar reporte ANONIMO', async () => {
  const form = new FormData();
  form.append('descripcion', 'Bache profundo anonimo');
  form.append('latitud', '-12.0464');
  form.append('longitud', '-77.0428');
  form.append('severidad', 'alta');
  form.append('reportante_email', 'anon@correo.pe');
  const res = await app.inject({ method: 'POST', url: '/api/reportes', payload: form });
  assert.equal(res.statusCode, 201);
  const r = JSON.parse(res.body);
  assert.equal(r.usuario_id, null);
  assert.equal(r.reportante_email, 'anon@correo.pe');
});

test('CU-01 registrar reporte LOGUEADO asocia usuario_id', async () => {
  const form = new FormData();
  form.append('descripcion', 'Bache reportado por Juan logueado');
  form.append('latitud', '-12.06');
  form.append('longitud', '-77.05');
  form.append('severidad', 'media');
  const res = await app.inject({
    method: 'POST', url: '/api/reportes',
    headers: { authorization: `Bearer ${tokenUsuario}` },
    payload: form
  });
  assert.equal(res.statusCode, 201);
  const r = JSON.parse(res.body);
  assert.ok(r.usuario_id);
  assert.equal(r.reportante_email, 'juan@vecino.pe');
  reporteId = r.id;
});

test('CU-01-CP02 rechaza severidad invalida', async () => {
  const form = new FormData();
  form.append('descripcion', 'Bache test');
  form.append('latitud', '-12'); form.append('longitud', '-77');
  form.append('severidad', 'critica');
  const res = await app.inject({ method: 'POST', url: '/api/reportes', payload: form });
  assert.equal(res.statusCode, 400);
});

// ============================================================
// CU-07 Usuario consulta solo SUS reportes
// ============================================================
test('CU-07 usuario ve solo sus reportes', async () => {
  const res = await app.inject({
    method: 'GET', url: '/api/usuarios/me/reportes',
    headers: { authorization: `Bearer ${tokenUsuario}` }
  });
  assert.equal(res.statusCode, 200);
  const lista = JSON.parse(res.body);
  assert.ok(lista.every(r => r.reportante_email === 'juan@vecino.pe'));
  assert.ok(lista.length >= 1);
});

test('CU-07-CP02 sin token no se accede a mis reportes', async () => {
  const res = await app.inject({ method: 'GET', url: '/api/usuarios/me/reportes' });
  assert.equal(res.statusCode, 401);
});

// ============================================================
// CU-02 Admin lista reportes (requiere token admin)
// ============================================================
test('CU-02 admin lista todos los reportes', async () => {
  const res = await app.inject({
    method: 'GET', url: '/api/reportes',
    headers: { authorization: `Bearer ${tokenAdmin}` }
  });
  assert.equal(res.statusCode, 200);
  const lista = JSON.parse(res.body);
  assert.ok(lista.length >= 2);
});

test('CU-02-CP02 usuario NO puede listar todos los reportes', async () => {
  const res = await app.inject({
    method: 'GET', url: '/api/reportes',
    headers: { authorization: `Bearer ${tokenUsuario}` }
  });
  assert.equal(res.statusCode, 403);
});

test('CU-02-CP03 anonimo NO puede listar', async () => {
  const res = await app.inject({ method: 'GET', url: '/api/reportes' });
  assert.equal(res.statusCode, 403);
});

// ============================================================
// CU-03 Admin cambia estado, queda admin_revisor_id
// ============================================================
test('CU-03 admin cambia estado y queda revisor registrado', async () => {
  const res = await app.inject({
    method: 'PATCH', url: `/api/reportes/${reporteId}/estado`,
    headers: { authorization: `Bearer ${tokenAdmin}`, 'content-type': 'application/json' },
    payload: JSON.stringify({ estado: 'en_proceso', comentario: 'cuadrilla asignada' })
  });
  assert.equal(res.statusCode, 200);
  const r = JSON.parse(res.body);
  assert.equal(r.estado, 'en_proceso');
  assert.ok(r.admin_revisor_id);
  assert.equal(r.admin_revisor_codigo, 'ADM001');
});

test('CU-03-CP02 transicion invalida es rechazada', async () => {
  // crear otro reporte y saltar a resuelto
  const form = new FormData();
  form.append('descripcion', 'Otro bache para CP02');
  form.append('latitud', '-12.1'); form.append('longitud', '-77.1');
  form.append('severidad', 'media');
  const creado = JSON.parse((await app.inject({ method: 'POST', url: '/api/reportes', payload: form })).body);
  const res = await app.inject({
    method: 'PATCH', url: `/api/reportes/${creado.id}/estado`,
    headers: { authorization: `Bearer ${tokenAdmin}`, 'content-type': 'application/json' },
    payload: JSON.stringify({ estado: 'resuelto' })
  });
  assert.equal(res.statusCode, 400);
});

test('CU-03-CP03 usuario NO puede cambiar estado', async () => {
  const res = await app.inject({
    method: 'PATCH', url: `/api/reportes/${reporteId}/estado`,
    headers: { authorization: `Bearer ${tokenUsuario}`, 'content-type': 'application/json' },
    payload: JSON.stringify({ estado: 'resuelto' })
  });
  assert.equal(res.statusCode, 403);
});

test('CU-03 historial registra admin_id', async () => {
  const res = await app.inject({
    method: 'GET', url: `/api/reportes/${reporteId}/historial`,
    headers: { authorization: `Bearer ${tokenAdmin}` }
  });
  const hist = JSON.parse(res.body);
  assert.ok(hist.length >= 1);
  const cambio = hist[hist.length - 1];
  assert.equal(cambio.estado_nuevo, 'en_proceso');
  assert.equal(cambio.admin_codigo, 'ADM001');
});

// ============================================================
// CU-06 Logout invalida token
// ============================================================
test('CU-06 logout invalida la sesion', async () => {
  const res = await app.inject({
    method: 'POST', url: '/api/auth/logout',
    headers: { authorization: `Bearer ${tokenUsuario}` }
  });
  assert.equal(res.statusCode, 200);

  // ahora el token no debe servir
  const res2 = await app.inject({
    method: 'GET', url: '/api/usuarios/me/reportes',
    headers: { authorization: `Bearer ${tokenUsuario}` }
  });
  assert.equal(res2.statusCode, 401);
});
