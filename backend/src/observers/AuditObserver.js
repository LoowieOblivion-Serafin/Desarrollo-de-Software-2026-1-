// Observer: auditoria de cambios de estado por admin (log JSON estructurado).
const fs = require('fs');
const path = require('path');

class AuditObserver {
  constructor() {
    this.file = path.join(__dirname, '..', '..', 'auditoria.log');
  }
  update(evento, payload) {
    if (evento !== 'reporte:cambio_estado') return;
    const linea = JSON.stringify({
      ts: new Date().toISOString(),
      evento,
      reporte_id: payload.id,
      nuevo_estado: payload.estado,
      admin_revisor_id: payload.admin_revisor_id,
      admin_revisor_codigo: payload.admin_revisor_codigo
    }) + '\n';
    fs.appendFileSync(this.file, linea);
  }
}

module.exports = AuditObserver;
