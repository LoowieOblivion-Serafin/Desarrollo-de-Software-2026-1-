// Tests automatizados de los 3 casos de uso (node:test).
// Borra la base previa para aislamiento.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'baches.db');
if (fs.existsSync(dbPath)) fs.unlinkSync(dbPath);

const { build } = require('../src/server');

let app;

test.before(async () => { app = await build(); });
test.after(async () => { await app.close(); });

// CU-01
test('CU-01 registrar reporte con campos validos', async () => {
  const form = new FormData();
  form.append('descripcion', 'Bache profundo en Av. Universitaria');
  form.append('latitud', '-12.0464');
  form.append('longitud', '-77.0428');
  form.append('direccion', 'Av. Universitaria 1234');
  form.append('severidad', 'alta');
  form.append('reportante', 'ciudadano@test.com');

  const res = await app.inject({
    method: 'POST',
    url: '/api/reportes',
    payload: form,
  });
  assert.equal(res.statusCode, 201);
  const body = JSON.parse(res.body);
  assert.equal(body.severidad, 'alta');
  assert.equal(body.estado, 'pendiente');
});

test('CU-01-CP02 rechaza severidad invalida', async () => {
  const form = new FormData();
  form.append('descripcion', 'Bache test');
  form.append('latitud', '-12.0');
  form.append('longitud', '-77.0');
  form.append('severidad', 'critica');
  const res = await app.inject({ method: 'POST', url: '/api/reportes', payload: form });
  assert.equal(res.statusCode, 400);
});

// CU-02
test('CU-02 listar reportes', async () => {
  const res = await app.inject({ method: 'GET', url: '/api/reportes' });
  assert.equal(res.statusCode, 200);
  const lista = JSON.parse(res.body);
  assert.ok(Array.isArray(lista));
  assert.ok(lista.length >= 1);
});

test('CU-02-CP02 filtrar por estado', async () => {
  const res = await app.inject({ method: 'GET', url: '/api/reportes?estado=pendiente' });
  const lista = JSON.parse(res.body);
  assert.ok(lista.every(r => r.estado === 'pendiente'));
});

// CU-03
test('CU-03 cambiar estado pendiente -> en_proceso', async () => {
  const list = JSON.parse((await app.inject({ method: 'GET', url: '/api/reportes' })).body);
  const id = list[0].id;
  const res = await app.inject({
    method: 'PATCH',
    url: `/api/reportes/${id}/estado`,
    headers: { 'content-type': 'application/json' },
    payload: JSON.stringify({ estado: 'en_proceso', actor: 'inspector1' })
  });
  assert.equal(res.statusCode, 200);
  const r = JSON.parse(res.body);
  assert.equal(r.estado, 'en_proceso');
});

test('CU-03-CP02 transicion invalida es rechazada', async () => {
  // Crear reporte y tratar de saltar directo a resuelto desde pendiente.
  const form = new FormData();
  form.append('descripcion', 'Otro bache para CP02');
  form.append('latitud', '-12.1');
  form.append('longitud', '-77.1');
  form.append('severidad', 'media');
  const creado = JSON.parse((await app.inject({ method: 'POST', url: '/api/reportes', payload: form })).body);

  const res = await app.inject({
    method: 'PATCH',
    url: `/api/reportes/${creado.id}/estado`,
    headers: { 'content-type': 'application/json' },
    payload: JSON.stringify({ estado: 'resuelto' })
  });
  assert.equal(res.statusCode, 400);
});

test('CU-03 historial registrado', async () => {
  const list = JSON.parse((await app.inject({ method: 'GET', url: '/api/reportes' })).body);
  const id = list.find(r => r.estado === 'en_proceso').id;
  const res = await app.inject({ method: 'GET', url: `/api/reportes/${id}/historial` });
  const hist = JSON.parse(res.body);
  assert.ok(hist.length >= 1);
  assert.equal(hist[0].estado_nuevo, 'en_proceso');
});
