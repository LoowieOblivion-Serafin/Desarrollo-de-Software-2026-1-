// Observer concreto: registra eventos en archivo log.
const fs = require('fs');
const path = require('path');

class LogObserver {
  constructor() {
    this.logFile = path.join(__dirname, '..', '..', 'eventos.log');
  }
  update(evento, payload) {
    const linea = `[${new Date().toISOString()}] ${evento} ${JSON.stringify(payload)}\n`;
    fs.appendFileSync(this.logFile, linea);
  }
}

module.exports = LogObserver;
