// El mejor fan: cada quien elige su artista y contesta preguntas sobre él. Gana quien acierte más.
const { ErrorJuego, revolver } = require('../../base/util');
const ARTISTAS = require('./artistas');

const MINIMO = 2;
const SEGUNDOS = 20;
const POR_JUGADOR = 5;

// Preguntas que ya salieron, para no repetir entre partidas mientras el servidor siga prendido.
const usadas = new Set();
function sacar(artista, yaEnEsta) {
  const nuevas = artista.preguntas.filter((p) => !yaEnEsta.has(p));
  let libres = nuevas.filter((p) => !usadas.has(p));
  if (!libres.length) {
    artista.preguntas.forEach((p) => usadas.delete(p));
    libres = nuevas.length ? nuevas : artista.preguntas; // solo se repite con más de cinco fans del mismo artista
  }
  const p = revolver(libres)[0];
  usadas.add(p);
  yaEnEsta.add(p);
  const opciones = revolver([p.buena, ...p.malas]);
  return { texto: p.texto, opciones, correcta: opciones.indexOf(p.buena) };
}

class Partida {
  constructor() {
    this.jugadores = new Map(); // id -> { persona, artista, aciertos, ... }
    this.fase = 'elegir'; // elegir -> pregunta <-> revelar -> final
    this.rondas = [];
    this.n = 0;
    this.vuelta = 0;
  }

  entra(persona) {
    this.jugadores.set(persona.id, { id: persona.id, persona, artista: null, juega: false, aciertos: 0, ms: 0, extras: 0 });
  }
  termina() { clearTimeout(this.reloj); this.cerrada = true; }

  accion(persona, tipo, d) {
    const j = this.jugadores.get(persona.id);
    if (tipo === 'elegir') return this.elegir(j, d.id);
    if (tipo === 'responder') return this.responder(j, d.n, d.opcion);
  }
  accionPantalla(tipo, d) {
    if (tipo !== 'avanzar' || d.paso !== this.paso()) return; // un doble clic no se brinca nada
    if (this.fase === 'elegir') this.empezar();
    else if (this.fase === 'pregunta') this.revelar();
    else if (this.fase === 'revelar') { if (this.n + 1 < this.rondas.length) this.preguntar(this.n + 1); else this.fase = 'final'; }
    else this.otra();
  }
  paso() { return `${this.vuelta}-${this.fase}-${this.n}`; }

  // ---------- Elegir artista ----------
  elegir(j, id) {
    if (this.fase !== 'elegir') throw new ErrorJuego('El juego ya empezó', 409);
    const artista = ARTISTAS[id];
    if (!artista && id !== null) throw new ErrorJuego('Ese artista no está en la lista');
    j.artista = artista || null; // null: quiere cambiar
  }
  fans() { return [...this.jugadores.values()].filter((j) => (this.fase === 'elegir' ? j.artista : j.juega)); }

  // ---------- Preguntas ----------
  empezar() {
    const fans = this.fans();
    if (fans.length < MINIMO) throw new ErrorJuego(`Se necesitan al menos ${MINIMO} con artista elegido`);
    const rondas = [], yaEnEsta = new Set();
    for (let k = 0; k < POR_JUGADOR; k++) for (const j of revolver(fans)) rondas.push({ fan: j.id, ...sacar(j.artista, yaEnEsta) });
    for (const j of this.jugadores.values()) Object.assign(j, { juega: fans.includes(j), aciertos: 0, ms: 0, extras: 0 });
    this.rondas = rondas;
    this.preguntar(0);
  }
  preguntar(n) {
    this.n = n;
    this.fase = 'pregunta';
    Object.assign(this.ronda, { respuestas: {}, inicio: Date.now(), limite: Date.now() + SEGUNDOS * 1000 });
    clearTimeout(this.reloj);
    this.reloj = setTimeout(() => this.revelar(), SEGUNDOS * 1000);
    this.reloj.unref?.();
  }
  get ronda() { return this.rondas[this.n]; }

  responder(j, n, opcion) {
    const r = this.ronda;
    if (this.fase !== 'pregunta' || n !== this.n) throw new ErrorJuego('Se acabó el tiempo', 409);
    if (!Number.isInteger(opcion) || !(opcion in r.opciones)) throw new ErrorJuego('Respuesta inválida');
    if (r.respuestas[j.id]) return; // la primera es la que cuenta
    r.respuestas[j.id] = { opcion, ms: Date.now() - r.inicio };
    if ([...this.jugadores.keys()].every((id) => r.respuestas[id])) this.revelar();
  }
  revelar() {
    clearTimeout(this.reloj);
    if (this.fase !== 'pregunta' || this.cerrada) return;
    this.fase = 'revelar';
    const r = this.ronda;
    for (const [id, x] of Object.entries(r.respuestas)) {
      if (x.opcion !== r.correcta) continue;
      const j = this.jugadores.get(id);
      if (id === r.fan) { j.aciertos++; j.ms += x.ms; } else j.extras++;
    }
  }
  otra() {
    this.vuelta++;
    this.fase = 'elegir';
    this.rondas = [];
    this.n = 0;
  }

  // ---------- Vistas ----------
  // Empate en aciertos: gana quien contestó más rápido.
  tabla() {
    return this.fans().sort((a, b) => b.aciertos - a.aciertos || a.ms - b.ms)
      .map((j) => ({ id: j.id, artista: j.artista.nombre, aciertos: j.aciertos, segundos: Math.round(j.ms / 100) / 10 }));
  }
  base() {
    const v = {
      fase: this.fase, paso: this.paso(), minimo: MINIMO, porJugador: POR_JUGADOR,
      jugadores: [...this.jugadores.values()].map((j) => ({ id: j.id, nombre: j.persona.nombre, gato: j.persona.gato, listo: !!j.artista, artista: j.artista?.nombre || '' })),
    };
    if (this.fase === 'pregunta' || this.fase === 'revelar') {
      const r = this.ronda, fan = this.jugadores.get(r.fan);
      v.ronda = { n: this.n, total: this.rondas.length, fan: r.fan, artista: fan.artista.nombre, texto: r.texto, opciones: r.opciones, contestaron: Object.keys(r.respuestas) };
      if (this.fase === 'revelar') Object.assign(v.ronda, { correcta: r.correcta, respuestas: Object.fromEntries(Object.entries(r.respuestas).map(([id, x]) => [id, x.opcion])) });
    }
    if (this.fase === 'revelar' || this.fase === 'final') v.tabla = this.tabla();
    if (this.fase === 'final') {
      const max = Math.max(...[...this.jugadores.values()].map((j) => j.extras));
      v.metiches = max ? { aciertos: max, ids: [...this.jugadores.values()].filter((j) => j.extras === max).map((j) => j.id) } : null;
    }
    return v;
  }
  vistaPantalla() {
    const v = this.base();
    if (v.ronda) Object.assign(v.ronda, { limite: this.ronda.limite, segundos: SEGUNDOS });
    return v;
  }
  vistaCelular(persona) {
    const j = this.jugadores.get(persona.id), v = { ...this.base(), yo: j.id };
    if (this.fase === 'elegir') Object.assign(v, { artistas: ARTISTAS.map(({ id, nombre }) => ({ id, nombre })), miArtista: j.artista?.nombre || '' });
    if (v.ronda) v.ronda.miRespuesta = this.ronda.respuestas[j.id]?.opcion ?? null;
    return v;
  }
}

module.exports = {
  nombre: 'El mejor fan',
  descripcion: 'Elige a tu artista favorito y demuestra que nadie le sabe como tú.',
  minimo: MINIMO,
  gato: 10,
  crear: () => new Partida(),
  Partida, // para las pruebas
};
