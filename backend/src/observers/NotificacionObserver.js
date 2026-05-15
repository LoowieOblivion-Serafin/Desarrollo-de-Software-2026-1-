// Observer concreto: simula envio de notificacion al ciudadano (consola).
class NotificacionObserver {
  update(evento, payload) {
    if (evento === 'reporte:cambio_estado') {
      console.log(`[notificacion] Reporte #${payload.id} cambio a "${payload.estado}". Avisar a ${payload.reportante ?? 'reportante anonimo'}.`);
    } else if (evento === 'reporte:creado') {
      console.log(`[notificacion] Nuevo reporte #${payload.id} registrado en (${payload.latitud}, ${payload.longitud}).`);
    }
  }
}

module.exports = NotificacionObserver;
