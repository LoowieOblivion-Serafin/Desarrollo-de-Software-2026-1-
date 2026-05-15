// Patron: DECORATOR - agrega logging al servicio sin tocar su clase.
class LoggingServiceDecorator {
  constructor(servicio) { this.servicio = servicio; }
  _log(metodo, datos) { console.log(`[decorator] ${metodo} ${JSON.stringify(datos)}`); }

  crearReporte(datos) {
    const r = this.servicio.crearReporte(datos);
    this._log('crearReporte', { id: r.id, usuario_id: r.usuario_id });
    return r;
  }
  listarReportes(filtros) {
    const r = this.servicio.listarReportes(filtros);
    this._log('listarReportes', { count: r.length, filtros });
    return r;
  }
  cambiarEstado(id, estado, adminId, comentario) {
    const r = this.servicio.cambiarEstado(id, estado, adminId, comentario);
    this._log('cambiarEstado', { id, estado, adminId });
    return r;
  }
  obtenerReporte(id) { return this.servicio.obtenerReporte(id); }
  historial(id) { return this.servicio.historial(id); }
}

module.exports = LoggingServiceDecorator;
