// Patron: REPOSITORY
// Intencion: ofrecer abstraccion tipo coleccion sobre el DAO, encapsulando reglas de negocio simples.
// Asi el servicio no habla SQL ni con la BD directamente.
const ReporteDAO = require('../dao/ReporteDAO');

const ESTADOS_VALIDOS = ['pendiente', 'en_proceso', 'resuelto', 'rechazado'];
const TRANSICIONES = {
  pendiente:  ['en_proceso', 'rechazado'],
  en_proceso: ['resuelto', 'rechazado'],
  resuelto:   [],
  rechazado:  []
};

class ReporteRepository {
  constructor() { this.dao = new ReporteDAO(); }

  crear(datos) {
    if (!datos.descripcion || datos.descripcion.length < 5) throw new Error('descripcion invalida');
    if (typeof datos.latitud !== 'number' || typeof datos.longitud !== 'number') throw new Error('coordenadas invalidas');
    if (!['baja','media','alta'].includes(datos.severidad)) throw new Error('severidad invalida');
    return this.dao.insertar(datos);
  }

  buscarPorId(id) { return this.dao.obtenerPorId(id); }
  listar(filtros) { return this.dao.listar(filtros); }
  historial(id) { return this.dao.historial(id); }

  cambiarEstado(id, nuevoEstado, actor) {
    if (!ESTADOS_VALIDOS.includes(nuevoEstado)) throw new Error('estado invalido');
    const r = this.dao.obtenerPorId(id);
    if (!r) throw new Error('reporte no existe');
    if (!TRANSICIONES[r.estado].includes(nuevoEstado))
      throw new Error(`transicion no permitida ${r.estado} -> ${nuevoEstado}`);
    return this.dao.actualizarEstado(id, nuevoEstado, actor);
  }
}

module.exports = ReporteRepository;
