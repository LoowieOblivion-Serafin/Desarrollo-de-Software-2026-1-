const API = 'http://localhost:3000';

// Tabs
document.querySelectorAll('nav button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('visible'));
    document.getElementById('tab-' + btn.dataset.tab).classList.add('visible');
    if (btn.dataset.tab === 'listado') cargarReportes();
  });
});

// Geo
document.getElementById('btn-geo').addEventListener('click', () => {
  if (!navigator.geolocation) return alert('Geolocalizacion no disponible');
  navigator.geolocation.getCurrentPosition(pos => {
    document.querySelector('[name=latitud]').value = pos.coords.latitude.toFixed(6);
    document.querySelector('[name=longitud]').value = pos.coords.longitude.toFixed(6);
  }, err => alert('Error obteniendo ubicacion: ' + err.message));
});

// CU-01 enviar
document.getElementById('form-reporte').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const msg = document.getElementById('msg-reportar');
  msg.className = 'msg';
  msg.textContent = 'Enviando...';
  try {
    const res = await fetch(API + '/api/reportes', { method: 'POST', body: fd });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'error');
    msg.className = 'msg ok';
    msg.textContent = `Reporte #${data.id} creado correctamente.`;
    e.target.reset();
  } catch (err) {
    msg.className = 'msg err';
    msg.textContent = 'Error: ' + err.message;
  }
});

// CU-02 listar
async function cargarReportes() {
  const estado = document.getElementById('filtro-estado').value;
  const severidad = document.getElementById('filtro-severidad').value;
  const params = new URLSearchParams();
  if (estado) params.set('estado', estado);
  if (severidad) params.set('severidad', severidad);
  const res = await fetch(`${API}/api/reportes?${params}`);
  const lista = await res.json();
  renderReportes(lista);
}

function renderReportes(lista) {
  const grid = document.getElementById('grid-reportes');
  if (!lista.length) { grid.innerHTML = '<p>No hay reportes que cumplan los filtros.</p>'; return; }
  grid.innerHTML = lista.map(r => `
    <div class="card">
      ${r.imagen ? `<img src="${API}/uploads/${r.imagen}" alt="bache ${r.id}" />` : '<div class="card-noimg">Sin imagen</div>'}
      <div><strong>#${r.id}</strong> <span class="badge ${r.severidad}">${r.severidad}</span> <span class="badge ${r.estado}">${r.estado}</span></div>
      <p>${escapeHtml(r.descripcion)}</p>
      <small>${escapeHtml(r.direccion || '')}<br>(${r.latitud}, ${r.longitud})</small>
      <small>Creado: ${r.creado_en}</small>
      <div class="acciones">
        ${accionesParaEstado(r)}
      </div>
    </div>
  `).join('');

  grid.querySelectorAll('button[data-id]').forEach(b => {
    b.addEventListener('click', () => cambiarEstado(parseInt(b.dataset.id), b.dataset.estado));
  });
}

function accionesParaEstado(r) {
  const transiciones = {
    pendiente: [['en_proceso', 'Tomar'], ['rechazado', 'Rechazar']],
    en_proceso: [['resuelto', 'Resolver'], ['rechazado', 'Rechazar']],
    resuelto: [],
    rechazado: []
  };
  return transiciones[r.estado].map(([est, txt]) =>
    `<button data-id="${r.id}" data-estado="${est}">${txt}</button>`).join('');
}

// CU-03 cambiar estado
async function cambiarEstado(id, estado) {
  const actor = prompt('Identificador del operador (ej. inspector1):') || 'inspector';
  const res = await fetch(`${API}/api/reportes/${id}/estado`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ estado, actor })
  });
  const data = await res.json();
  if (!res.ok) return alert('Error: ' + data.error);
  cargarReportes();
}

document.getElementById('btn-refrescar').addEventListener('click', cargarReportes);
document.getElementById('filtro-estado').addEventListener('change', cargarReportes);
document.getElementById('filtro-severidad').addEventListener('change', cargarReportes);

function escapeHtml(s) {
  return (s || '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;' }[c]));
}
