// Patron: OBSERVER
// Sujeto observable que notifica a observers suscritos cuando ocurre un evento.
class EventBus {
  constructor() {
    if (EventBus._instance) return EventBus._instance;
    this.observers = new Map(); // evento -> [observer.update]
    EventBus._instance = this;
  }

  subscribe(evento, observer) {
    if (!this.observers.has(evento)) this.observers.set(evento, []);
    this.observers.get(evento).push(observer);
  }

  notify(evento, payload) {
    const subs = this.observers.get(evento) ?? [];
    for (const obs of subs) {
      try { obs.update(evento, payload); }
      catch (e) { console.error(`[observer] error en ${evento}:`, e.message); }
    }
  }

  static getInstance() {
    if (!EventBus._instance) new EventBus();
    return EventBus._instance;
  }
}

module.exports = EventBus;
