const API = 'http://localhost:3000';
const STORE_KEY = 'baches_session';

let session = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');

// --- helpers ---
function authHeaders(extra = {}) {
  return session ? { ...extra, authorization: `Bearer ${session.token}` } : extra;
}
function setSession(s) {
  session = s;
  if (s) localStorage.setItem(STORE_KEY, JSON.stringify(s));
  else localStorage.removeItem(STORE_KEY);
  refreshUI();
}
function escapeHtml(s) {
  return (s || '').toString().replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;' }[c]));
}

// --- tabs ---
document.querySelectorAll('nav button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('visible'));
    document.getElementById('tab-' + btn.dataset.tab).classList.add('visible');
    if (btn.dataset.tab === 'bandeja') cargarReportesAdmin();
    if (btn.dataset.tab === 'mis') cargarMisReportes();
  });
});

// --- refrescar barra superior segun sesion ---
function refreshUI() {
  const label = document.getElementById('user-label');
  const btnLogout = document.getElementById('btn-logout');
  const btnMis = document.querySelector('nav button[data-tab=mis]');
  const btnBandeja = document.querySelector('nav button[data-tab=bandeja]');
  const btnAuth = document.querySelector('nav button[data-tab=auth]');
  const lblEmailAnon = document.getElementById('lbl-email-anon');

  if (!session) {
    label.textContent = 'No autenticado';
    btnLogout.hidden = true;
    btnMis.hidden = true;
    btnBandeja.hidden = true;
    btnAuth.hidden = false;
    lblEmailAnon.style.display = 'flex';
  } else if (session.tipo === 'usuario') {
    label.textContent = `Usuario: ${session.sujeto.email}`;
    btnLogout.hidden = false;
    btnMis.hidden = false;
    btnBandeja.hidden = true;
    btnAuth.hidden = true;
    lblEmailAnon.style.display = 'none';
  } else if (session.tipo === 'admin') {
    label.textContent = `Admin: ${session.sujeto.codigo} (${session.sujeto.nombre})`;
    btnLogout.hidden = false;
    btnMis.hidden = true;
    btnBandeja.hidden = false;
    btnAuth.hidden = true;
    lblEmailAnon.style.display = 'none';
  }
}
refreshUI();

// --- geo ---
document.getElementById('btn-geo').addEventListener('click', () => {
  if (!navigator.geolocation) return alert('Geolocalizacion no disponible');
  navigator.geolocation.getCurrentPosition(pos => {
    document.querySelector('[name=latitud]').value = pos.coords.latitude.toFixed(6);
    document.querySelector('[name=longitud]').value = pos.coords.longitude.toFixed(6);
  }, err => alert('Error obteniendo ubicacion: ' + err.message));
});

// --- CU-01 enviar reporte ---
document.getElementById('form-reporte').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const msg = document.getElementById('msg-reportar');
  msg.className = 'msg'; msg.textContent = 'Enviando...';
  try {
    const res = await fetch(API + '/api/reportes', { method: 'POST', body: fd, headers: authHeaders() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'error');
    msg.className = 'msg ok';
    msg.textContent = `Reporte #${data.id} creado. ${data.usuario_id ? 'Asociado a tu cuenta.' : 'Registrado como anonimo.'}`;
    e.target.reset();
  } catch (err) {
    msg.className = 'msg err'; msg.textContent = 'Error: ' + err.message;
  }
});

// --- CU-04 registro ---
document.getElementById('form-registro').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = Object.fromEntries(new FormData(e.target));
  const msg = document.getElementById('msg-registro');
  msg.className = 'msg'; msg.textContent = 'Creando cuenta...';
  try {
    const res = await fetch(API + '/api/auth/usuarios/registro', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify(fd)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    msg.className = 'msg ok'; msg.textContent = 'Cuenta creada. Ahora inicia sesion.';
    e.target.reset();
  } catch (err) { msg.className = 'msg err'; msg.textContent = err.message; }
});

// --- CU-05 login usuario ---
async function login(tipo, formId, msgId) {
  const fd = Object.fromEntries(new FormData(document.getElementById(formId)));
  const msg = document.getElementById(msgId);
  msg.className = 'msg'; msg.textContent = 'Autenticando...';
  try {
    const url = tipo === 'admin' ? '/api/auth/admins/login' : '/api/auth/usuarios/login';
    const res = await fetch(API + url, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify(fd)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    setSession(data);
    msg.className = 'msg ok'; msg.textContent = 'Sesion iniciada.';
  } catch (err) { msg.className = 'msg err'; msg.textContent = err.message; }
}
document.getElementById('form-login-usuario').addEventListener('submit', (e) => { e.preventDefault(); login('usuario', 'form-login-usuario', 'msg-login-usuario'); });
document.getElementById('form-login-admin').addEventListener('submit', (e) => { e.preventDefault(); login('admin', 'form-login-admin', 'msg-login-admin'); });

// --- CU-06 logout ---
document.getElementById('btn-logout').addEventListener('click', async () => {
  await fetch(API + '/api/auth/logout', { method: 'POST', headers: authHeaders() });
  setSession(null);
});

// --- CU-07 mis reportes ---
async function cargarMisReportes() {
  if (!session || session.tipo !== 'usuario') return;
  const res = await fetch(API + '/api/usuarios/me/reportes', { headers: authHeaders() });
  const lista = await res.json();
  document.getElementById('grid-mis').innerHTML = renderCards(lista, false);
}
document.getElementById('btn-refrescar-mis').addEventListener('click', cargarMisReportes);

// --- CU-02 admin lista ---
async function cargarReportesAdmin() {
  if (!session || session.tipo !== 'admin') return;
  const estado = document.getElementById('filtro-estado').value;
  const severidad = document.getElementById('filtro-severidad').value;
  const params = new URLSearchParams();
  if (estado) params.set('estado', estado);
  if (severidad) params.set('severidad', severidad);
  const res = await fetch(`${API}/api/reportes?${params}`, { headers: authHeaders() });
  const lista = await res.json();
  document.getElementById('grid-reportes').innerHTML = renderCards(lista, true);
  bindAcciones();
}
document.getElementById('btn-refrescar').addEventListener('click', cargarReportesAdmin);
document.getElementById('filtro-estado').addEventListener('change', cargarReportesAdmin);
document.getElementById('filtro-severidad').addEventListener('change', cargarReportesAdmin);

function renderCards(lista, conAcciones) {
  if (!lista.length) return '<p>No hay reportes.</p>';
  return lista.map(r => `
    <div class="card">
      ${r.imagen ? `<img src="${API}/uploads/${r.imagen}" alt="bache ${r.id}" />` : '<div class="card-noimg">Sin imagen</div>'}
      <div><strong>#${r.id}</strong> <span class="badge ${r.severidad}">${r.severidad}</span> <span class="badge ${r.estado}">${r.estado}</span></div>
      <p>${escapeHtml(r.descripcion)}</p>
      <small>${escapeHtml(r.direccion || '')}<br>(${r.latitud}, ${r.longitud})</small>
      <small>Reportante: ${escapeHtml(r.reportante_email || '—')}</small>
      <small>Revisor: ${r.admin_revisor_codigo ? escapeHtml(r.admin_revisor_codigo) : '—'}</small>
      <small>Creado: ${r.creado_en}</small>
      ${conAcciones ? `<div class="acciones">${accionesParaEstado(r)}</div>` : ''}
    </div>
  `).join('');
}

function accionesParaEstado(r) {
  const t = {
    pendiente: [['en_proceso', 'Tomar'], ['rechazado', 'Rechazar']],
    en_proceso: [['resuelto', 'Resolver'], ['rechazado', 'Rechazar']],
    resuelto: [], rechazado: []
  };
  return t[r.estado].map(([est, txt]) => `<button data-id="${r.id}" data-estado="${est}">${txt}</button>`).join('');
}

function bindAcciones() {
  document.querySelectorAll('#grid-reportes button[data-id]').forEach(b => {
    b.addEventListener('click', () => cambiarEstado(parseInt(b.dataset.id), b.dataset.estado));
  });
}

// --- CU-03 cambiar estado ---
async function cambiarEstado(id, estado) {
  const comentario = prompt('Comentario (opcional):') || '';
  const res = await fetch(`${API}/api/reportes/${id}/estado`, {
    method: 'PATCH',
    headers: authHeaders({ 'content-type': 'application/json' }),
    body: JSON.stringify({ estado, comentario })
  });
  const data = await res.json();
  if (!res.ok) return alert('Error: ' + data.error);
  cargarReportesAdmin();
}
