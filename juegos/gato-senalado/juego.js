// Gato señalado: sale una situación absurda y todos votan quién de la familia haría eso. Gana a quien más señalen.
const path = require('path');
const { ErrorJuego, revolver } = require('../../base/util');
const TEMAS = require('./situaciones');
const { Memoria } = require('./memoria');

const MINIMO = 3;
const SEGUNDOS = 20;
const POR_TEMA = 2; // situaciones de cada tema por partida: 2 x 6 temas = 12 rondas

const enDisco = new Memoria(path.join(__dirname, 'usadas.json'));

class Partida {
  constructor(memoria = enDisco) {
    this.memoria = memoria;
    this.jugadores = new Map(); // id -> { persona, puntos, votos, porTema }
    this.vuelta = 0;
    this.limpiar();
  }
  limpiar() {
    this.fase = 'reglas'; // reglas -> votar <-> revelar -> final
    this.n = 0;
    this.rondas = revolver(TEMAS.flatMap((tema) => this.memoria.elegir(tema.situaciones, POR_TEMA).map((texto) => ({ tema, texto })))).map((r) => ({ ...r, votos: {} }));
    for (const j of this.jugadores.values()) Object.assign(j, { puntos: 0, votos: 0, porTema: {} });
  }
  entra(persona) { this.jugadores.set(persona.id, { persona, puntos: 0, votos: 0, porTema: {} }); }
  termina() { clearTimeout(this.reloj); this.cerrada = true; }

  get ronda() { return this.rondas[this.n]; }
  paso() { return `${this.vuelta}-${this.fase}-${this.n}`; }

  accionPantalla(tipo, d) {
    if (tipo !== 'avanzar' || d.paso !== this.paso()) return; // un doble clic no se brinca nada
    if (this.fase === 'reglas') this.preguntar(0);
    else if (this.fase === 'votar') this.revelar();
    else if (this.fase === 'revelar') { if (this.n + 1 < this.rondas.length) this.preguntar(this.n + 1); else this.fase = 'final'; }
    else { this.vuelta++; this.limpiar(); }
  }
  preguntar(n) {
    this.n = n;
    this.fase = 'votar';
    this.memoria.anotar(this.ronda.texto);
    this.limite = Date.now() + SEGUNDOS * 1000;
    clearTimeout(this.reloj);
    this.reloj = setTimeout(() => this.revelar(), SEGUNDOS * 1000);
    this.reloj.unref?.();
  }
  accion(persona, tipo, d) {
    if (tipo !== 'votar') return;
    if (this.fase !== 'votar' || d.n !== this.n) throw new ErrorJuego('Se acabó el tiempo', 409);
    if (!this.jugadores.has(d.por)) throw new ErrorJuego('Voto inválido');
    if (d.por === persona.id) throw new ErrorJuego('No puedes votar por ti');
    const { votos } = this.ronda;
    if (votos[persona.id]) return; // el primero es el que cuenta
    votos[persona.id] = d.por;
    if ([...this.jugadores.keys()].every((id) => votos[id])) this.revelar();
  }
  revelar() {
    clearTimeout(this.reloj);
    if (this.fase !== 'votar' || this.cerrada) return;
    this.fase = 'revelar';
    const r = this.ronda, cuenta = {};
    for (const id of Object.values(r.votos)) cuenta[id] = (cuenta[id] || 0) + 1;
    const max = Math.max(0, ...Object.values(cuenta)), arriba = Object.keys(cuenta).filter((id) => cuenta[id] === max);
    // Si empatan, todos suman; pero con un voto para cada quien no hubo acuerdo.
    r.senalados = max === 1 && arriba.length > 1 ? [] : arriba;
    r.cuenta = Object.entries(cuenta).map(([id, votos]) => ({ id, votos })).sort((a, b) => b.votos - a.votos);
    for (const { id, votos } of r.cuenta) {
      const j = this.jugadores.get(id);
      j.votos += votos;
      j.porTema[r.tema.id] = (j.porTema[r.tema.id] || 0) + votos;
      if (r.senalados.includes(id)) j.puntos++;
    }
  }

  // ---------- Vistas ----------
  // Desempate: votos totales. Si también empatan, comparten lugar.
  tabla() {
    const xs = [...this.jugadores].map(([id, j]) => {
      const [tema] = Object.entries(j.porTema).sort((a, b) => b[1] - a[1])[0] || [];
      return { id, puntos: j.puntos, votos: j.votos, titulo: TEMAS.find((t) => t.id === tema)?.titulo || 'Gato invisible' };
    });
    const gana = (a, b) => a.puntos > b.puntos || (a.puntos === b.puntos && a.votos > b.votos);
    return xs.map((x) => ({ ...x, lugar: 1 + xs.filter((y) => gana(y, x)).length })).sort((a, b) => a.lugar - b.lugar);
  }
  base() {
    const v = { fase: this.fase, paso: this.paso(), total: this.rondas.length, jugadores: [...this.jugadores.values()].map(({ persona: { id, nombre, gato } }) => ({ id, nombre, gato })) };
    if (this.fase === 'votar' || this.fase === 'revelar') {
      const r = this.ronda;
      v.ronda = { n: this.n, tema: r.tema.nombre, texto: r.texto, votaron: Object.keys(r.votos) };
      // Solo cuántos votos, nunca quién votó por quién.
      if (this.fase === 'revelar') Object.assign(v.ronda, { senalados: r.senalados, cuenta: r.cuenta });
    }
    if (this.fase === 'final') v.tabla = this.tabla();
    return v;
  }
  vistaPantalla() {
    const v = this.base();
    if (this.fase === 'votar') Object.assign(v.ronda, { limite: this.limite, segundos: SEGUNDOS });
    return v;
  }
  vistaCelular({ id }) {
    const v = { ...this.base(), yo: id };
    if (v.ronda) v.ronda.miVoto = this.ronda.votos[id] || null;
    if (this.fase === 'votar') Object.assign(v.ronda, { falta: Math.max(0, this.limite - Date.now()), segundos: SEGUNDOS }); // relativo: el reloj del celular puede estar mal
    return v;
  }
}

module.exports = {
  nombre: 'Gato señalado',
  descripcion: 'Situaciones absurdas e incómodas. Voten quién de ustedes haría eso.',
  minimo: MINIMO,
  gato: 0,
  crear: () => new Partida(),
  Partida, // para las pruebas
};
