// Patron: DECORATOR
// Envuelve el servicio y agrega logging sin modificar la clase original.
class LoggingServiceDecorator {
  constructor(servicio) { this.servicio = servicio; }

  _log(metodo, args, resultado) {
    console.log(`[decorator] ${metodo}(${JSON.stringify(args)}) -> ok`);
  }

  crearReporte(datos) {
    const r = this.servicio.crearReporte(datos);
    this._log('crearReporte', { id: r.id });
    return r;
  }
  listarReportes(filtros) {
    const r = this.servicio.listarReportes(filtros);
    this._log('listarReportes', { count: r.length });
    return r;
  }
  cambiarEstado(id, estado, actor) {
    const r = this.servicio.cambiarEstado(id, estado, actor);
    this._log('cambiarEstado', { id, estado });
    return r;
  }
  obtenerReporte(id) { return this.servicio.obtenerReporte(id); }
  historial(id) { return this.servicio.historial(id); }
}

module.exports = LoggingServiceDecorator;
