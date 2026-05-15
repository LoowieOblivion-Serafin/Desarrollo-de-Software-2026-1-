const ReporteRepository = require('../repositories/ReporteRepository');
const EventBus = require('../patterns/EventBus');

class ReporteService {
  constructor() {
    this.repo = new ReporteRepository();
    this.bus = EventBus.getInstance();
  }

  crearReporte(datos) {
    const r = this.repo.crear(datos);
    this.bus.notify('reporte:creado', r);
    return r;
  }

  listarReportes(filtros) { return this.repo.listar(filtros); }
  obtenerReporte(id) { return this.repo.buscarPorId(id); }
  historial(id) { return this.repo.historial(id); }

  cambiarEstado(id, nuevoEstado, adminId, comentario) {
    const r = this.repo.cambiarEstado(id, nuevoEstado, adminId, comentario);
    this.bus.notify('reporte:cambio_estado', r);
    return r;
  }
}

module.exports = ReporteService;
