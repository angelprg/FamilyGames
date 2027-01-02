// ¿Quién se comió el atún?: cada celular trae pistas distintas, se interroga en voz alta y una persona miente.
const { ErrorJuego, revolver } = require('../../base/util');
const { HORAS, ESCENAS, SENAS, crearCaso, cuantos, textoPista } = require('./caso');

const MINIMO = 4;
const PLATICA = [240, 240, 180]; // segundos sugeridos; la pantalla decide cuándo seguir
const SEG_INVESTIGAR = 60;
const SEG_ACUSAR = 60;

class Partida {
  constructor() {
    this.jugadores = new Map(); // id -> { persona, puntos }
    this.casos = 0;
    this.escenas = revolver(ESCENAS);
    this.fase = 'intro';
    this.ronda = 0;
    this.caso = null;
  }
  entra(persona) { this.jugadores.set(persona.id, { persona, puntos: 0 }); } // a medio caso: mira y entra al siguiente
  termina() { clearTimeout(this.reloj); this.cerrada = true; }
  paso() { return `${this.casos}-${this.fase}-${this.ronda}`; }
  // El caso se arma al pedir la primera vista, cuando ya entraron todos.
  preparar() {
    if (this.caso) return;
    this.caso = crearCaso([...this.jugadores.keys()], this.escenas[this.casos % this.escenas.length]);
    this.hallazgos = Object.fromEntries(this.caso.ids.map((id) => [id, []]));
  }
  en(segundos, f) {
    this.limite = Date.now() + segundos * 1000;
    this.segundos = segundos;
    clearTimeout(this.reloj);
    if (!f) return;
    this.reloj = setTimeout(() => { if (!this.cerrada) f(); }, segundos * 1000);
    this.reloj.unref?.();
  }

  // intro -> platica 1 -> investigar -> platica 2 -> investigar -> platica 3 -> acusar -> solucion -> otro caso
  accionPantalla(tipo, d) {
    this.preparar();
    if (tipo !== 'avanzar' || d.paso !== this.paso()) return; // un doble clic no se brinca nada
    if (this.fase === 'intro') this.platicar(1);
    else if (this.fase === 'platica') { if (this.ronda < PLATICA.length) this.investigar(); else this.acusar(); } else if (this.fase === 'investigar') this.platicar(this.ronda + 1);
    else if (this.fase === 'acusar') this.resolver();
    else { this.casos++; this.caso = null; this.ronda = 0; this.fase = 'intro'; this.preparar(); }
  }
  platicar(ronda) { this.ronda = ronda; this.fase = 'platica'; this.en(PLATICA[ronda - 1]); }
  investigar() { this.fase = 'investigar'; this.hechos = {}; this.en(SEG_INVESTIGAR, () => this.platicar(this.ronda + 1)); }
  acusar() { this.fase = 'acusar'; this.hechos = {}; this.en(SEG_ACUSAR, () => this.resolver()); }

  accion({ id }, tipo, d) {
    this.preparar();
    if (!this.caso.ids.includes(id)) throw new ErrorJuego('Entras en el siguiente caso', 409);
    if (tipo === 'investigar') {
      if (this.fase !== 'investigar' || d.ronda !== this.ronda) throw new ErrorJuego('Ya se acabó el tiempo', 409);
      const { lugar, hora } = d;
      if (!Number.isInteger(lugar) || !this.caso.escena.lugares[lugar] || !Number.isInteger(hora) || !HORAS[hora]) throw new ErrorJuego('Elige un lugar y una hora');
      if (this.hechos[id]) return;
      this.hechos[id] = true;
      const n = cuantos(this.caso, lugar, hora);
      this.hallazgos[id].push(`${this.caso.escena.lugares[lugar]} a las ${HORAS[hora]}: ${n === 0 ? 'no hubo nadie' : n === 1 ? 'hubo 1 gato' : `hubo ${n} gatos`}.`);
    } else if (tipo === 'acusar') {
      if (this.fase !== 'acusar') throw new ErrorJuego('Ya se acabó el tiempo', 409);
      if (d.a === id || !this.caso.ids.includes(d.a)) throw new ErrorJuego('Acusa a alguien más');
      if (this.hechos[id]) return;
      this.hechos[id] = d.a;
    } else return;
    if (!this.caso.ids.every((x) => this.hechos[x])) return;
    if (this.fase === 'investigar') this.platicar(this.ronda + 1); else this.resolver();
  }
  // Inocentes: 2 puntos si acusan bien, y 1 más si entre todos atrapan al culpable. Culpable: 1 por cada inocente que se equivocó, y 2 más si escapa.
  resolver() {
    clearTimeout(this.reloj);
    if (this.fase !== 'acusar') return;
    this.fase = 'solucion';
    const { culpable, ids } = this.caso, inocentes = ids.filter((id) => id !== culpable), votos = {};
    for (const id of inocentes) if (this.hechos[id]) votos[this.hechos[id]] = (votos[this.hechos[id]] || 0) + 1; // el voto del culpable no cuenta
    const mios = votos[culpable] || 0;
    const atrapado = mios > 0 && Object.entries(votos).every(([id, v]) => id === culpable || v < mios);
    this.ganados = {};
    for (const id of inocentes) this.ganados[id] = (this.hechos[id] === culpable ? 2 : 0) + (atrapado ? 1 : 0);
    this.ganados[culpable] = inocentes.filter((id) => this.hechos[id] !== culpable).length + (atrapado ? 0 : 2);
    for (const id of ids) this.jugadores.get(id).puntos += this.ganados[id];
    this.solucion = { culpable, atrapado, hora: HORAS[this.caso.hora], votos: Object.entries(votos).map(([id, v]) => ({ id, votos: v })).sort((a, b) => b.votos - a.votos) };
  }

  tabla() {
    const xs = [...this.jugadores].map(([id, j]) => ({ id, puntos: j.puntos, ganados: this.ganados[id] ?? 0 }));
    return xs.map((x) => ({ ...x, lugar: 1 + xs.filter((y) => y.puntos > x.puntos).length })).sort((a, b) => a.lugar - b.lugar);
  }
  rutaDe(id) {
    const { ids, ruta, escena } = this.caso;
    return HORAS.map((hora, h) => ({ hora, lugar: escena.lugares[ruta[id][h]], con: ids.filter((x) => x !== id && ruta[x][h] === ruta[id][h]) }));
  }
  base() {
    this.preparar();
    const { escena, ids, senas } = this.caso;
    const v = {
      fase: this.fase, paso: this.paso(), caso: this.casos + 1, ronda: this.ronda, rondas: PLATICA.length, titulo: escena.titulo, robo: escena.robo, lugares: escena.lugares, horas: HORAS,
      sospechosos: ids.map((id) => ({ id, senas: SENAS.map((s, k) => `${s.nombre} ${s.valores[senas[id][k]]}`) })),
      jugadores: [...this.jugadores.values()].map(({ persona: p }) => ({ id: p.id, nombre: p.nombre, gato: p.gato })),
    };
    if (this.fase === 'investigar' || this.fase === 'acusar') v.listos = Object.keys(this.hechos);
    if (this.fase === 'solucion') Object.assign(v, { solucion: { ...this.solucion, rutas: ids.map((id) => ({ id, ruta: this.rutaDe(id) })) }, tabla: this.tabla() });
    return v;
  }
  vistaPantalla() {
    const v = this.base();
    return ['platica', 'investigar', 'acusar'].includes(this.fase) ? { ...v, limite: this.limite, segundos: this.segundos } : v;
  }
  vistaCelular({ id }) {
    const v = { ...this.base(), yo: id, juega: this.caso.ids.includes(id) };
    if (!v.juega || this.fase === 'solucion') return v;
    const c = this.caso, culpable = c.culpable === id;
    v.secreto = {
      culpable, ruta: this.rutaDe(id),
      ...(culpable && { coartada: `Di que a las ${HORAS[c.hora]} estabas en: ${c.escena.lugares[c.coartada]}. No había nadie ahí.` }),
      pistas: c.pistas[id].slice(0, this.ronda).map((p) => textoPista(c, p)), hallazgos: this.hallazgos[id],
    };
    return v;
  }
}
module.exports = { nombre: '¿Quién se comió el atún?', descripcion: 'Un misterio para interrogarse en voz alta. Una persona miente. ¿Quién?', minimo: MINIMO, gato: 6, crear: () => new Partida(), Partida };
