// Cocina de gatos: dos cocinas compiten. El pedido te sale a ti, pero el botón lo tiene alguien de tu equipo.
const { ErrorJuego, revolver } = require('../../base/util');
const { planear, repartir } = require('./reparto');

const MINIMO = 4;
const POR_COCINERO = 12; // pedidos por persona en cada ronda
const BOTONES = [4, 5, 6]; // por ronda; de la tercera en adelante, 6
const CUENTA = 4000;
const LIMITE = 180e3;
const CASTIGO = 2000; // manos quemadas por tocar algo que nadie pidió
const DOBLE_TOQUE = 1000;
const RECARGA = 7000; // entre travesuras
const SOLAS = 15e3; // sin travieso, las travesuras salen solas
const TRAVESURAS = ['revolver', 'huellas', 'maullidos', 'apagon'];

class Partida {
  constructor() {
    this.personas = new Map();
    this.vuelta = 0;
    this.limpiar();
  }
  limpiar() {
    this.fase = 'espera'; // equipos -> cocina -> resultado -> equipos ... -> final
    this.n = 0;
    this.puntos = {};
    this.platillos = {};
    this.plan = null;
  }
  // El reparto se hace al ver la primera pantalla, cuando ya entraron todos.
  preparar() {
    if (this.plan) return;
    this.plan = planear([...this.personas.keys()]);
    this.fase = 'equipos';
  }
  entra(persona) { this.personas.set(persona.id, persona); } // a media partida: ayuda con las travesuras
  termina() { this.parar(); this.cerrada = true; }
  parar() { clearTimeout(this.reloj); clearInterval(this.solas); }

  get ronda() { return this.plan[this.n]; }
  equipoDe(id) { return this.ronda.equipos.findIndex((e) => e.includes(id)); }
  traviesos() { return [...this.personas.keys()].filter((id) => this.equipoDe(id) < 0); }
  paso() { return `${this.vuelta}-${this.fase}-${this.n}`; }

  accionPantalla(tipo, d) {
    this.preparar();
    if (tipo !== 'avanzar' || d.paso !== this.paso()) return; // un doble clic no se brinca nada
    if (this.fase === 'equipos') this.cocinar();
    else if (this.fase === 'cocina') this.cerrar();
    else if (this.fase === 'resultado') { if (this.n + 1 < this.plan.length) { this.n++; this.fase = 'equipos'; } else this.fase = 'final'; }
    else { this.vuelta++; this.limpiar(); this.preparar(); }
  }
  accion(persona, tipo, d) {
    this.preparar();
    if (tipo === 'tocar') return this.tocar(persona.id, d.id);
    if (tipo === 'travesura') return this.travesura(persona.id, d.cual);
  }

  // ---------- Cocinar ----------
  cocinar() {
    const { equipos } = this.ronda, tam = equipos[0].length;
    const botones = repartir(tam, BOTONES[Math.min(this.n, BOTONES.length - 1)]);
    this.total = tam * POR_COCINERO;
    this.cocinas = equipos.map((ids, e) => ({
      hechos: 0, dados: 0, quemadas: 0,
      gente: new Map(ids.map((id, j) => [id, { id, botones: botones[e][j], pedido: null, anterior: '', quemado: 0, ultimo: '', ultimoEn: 0 }])),
    }));
    for (const c of this.cocinas) for (const g of c.gente.values()) this.pedir(c, g);
    this.fase = 'cocina';
    this.inicio = Date.now() + CUENTA;
    this.broma = { n: 0, tipo: '' };
    this.recarga = this.inicio + RECARGA;
    this.ganador = null;
    this.parar();
    this.reloj = setTimeout(() => this.cerrar(), CUENTA + LIMITE);
    this.reloj.unref?.();
    this.solas = setInterval(() => { if (!this.traviesos().length) this.bromear(revolver(TRAVESURAS)[0]); }, SOLAS);
    this.solas.unref?.();
  }
  // El botón siempre lo tiene alguien más del equipo.
  pedir(cocina, g) {
    g.pedido = null;
    if (cocina.dados >= this.total) return;
    const activos = [...cocina.gente.values()].map((x) => x.pedido?.id);
    const opciones = [...cocina.gente.values()].filter((x) => x !== g).flatMap((x) => x.botones).filter((b) => !activos.includes(b.id) && b.id !== g.anterior);
    const b = revolver(opciones)[0];
    g.pedido = { n: ++cocina.dados, id: b.id, texto: b.texto };
    g.anterior = b.id;
  }
  tocar(id, boton) {
    const e = this.equipoDe(id), ahora = Date.now();
    if (this.fase !== 'cocina' || e < 0 || ahora < this.inicio) throw new ErrorJuego('La cocina está cerrada', 409);
    const cocina = this.cocinas[e], yo = cocina.gente.get(id);
    if (!yo.botones.some((b) => b.id === boton)) throw new ErrorJuego('Ese botón no es tuyo');
    if (ahora < yo.quemado || (boton === yo.ultimo && ahora - yo.ultimoEn < DOBLE_TOQUE)) return;
    const quien = [...cocina.gente.values()].find((g) => g.pedido?.id === boton);
    if (!quien) { yo.quemado = ahora + CASTIGO; cocina.quemadas++; return; }
    Object.assign(yo, { ultimo: boton, ultimoEn: ahora });
    cocina.hechos++;
    this.pedir(cocina, quien);
    if (cocina.hechos >= this.total) this.cerrar();
  }

  // ---------- Travesuras: siempre les caen a las dos cocinas a la vez ----------
  travesura(id, cual) {
    if (this.fase !== 'cocina' || this.equipoDe(id) >= 0) throw new ErrorJuego('Ahorita no puedes hacer travesuras', 409);
    if (!TRAVESURAS.includes(cual)) throw new ErrorJuego('Esa travesura no existe');
    if (Date.now() >= this.recarga) this.bromear(cual);
  }
  bromear(tipo) {
    this.broma = { n: this.broma.n + 1, tipo };
    this.recarga = Date.now() + RECARGA;
    if (tipo !== 'revolver') return;
    for (const c of this.cocinas) for (const g of c.gente.values()) g.botones = revolver(g.botones);
  }

  cerrar() {
    this.parar();
    if (this.fase !== 'cocina' || this.cerrada) return;
    this.fase = 'resultado';
    this.tardo = Math.max(0, Date.now() - this.inicio);
    const [a, b] = this.cocinas.map((c) => c.hechos);
    this.ganador = a === b ? null : a > b ? 0 : 1; // empate: nadie suma
    this.cocinas.forEach((c, e) => {
      for (const id of c.gente.keys()) {
        this.platillos[id] = (this.platillos[id] || 0) + c.hechos;
        if (this.ganador === e) this.puntos[id] = (this.puntos[id] || 0) + 1;
      }
    });
  }

  // ---------- Vistas ----------
  // Desempate: platillos que sacaron tus equipos. Si también empatan, comparten lugar.
  tabla() {
    const xs = [...new Set(this.plan.flatMap((r) => r.equipos.flat()))].map((id) => ({ id, puntos: this.puntos[id] || 0, platillos: this.platillos[id] || 0 }));
    const gana = (a, b) => a.puntos > b.puntos || (a.puntos === b.puntos && a.platillos > b.platillos);
    return xs.map((x) => ({ ...x, lugar: 1 + xs.filter((y) => gana(y, x)).length })).sort((a, b) => a.lugar - b.lugar);
  }
  base() {
    this.preparar();
    const v = {
      fase: this.fase, paso: this.paso(), ronda: this.n + 1, rondas: this.plan.length, equipos: this.ronda.equipos, traviesos: this.traviesos(),
      jugadores: [...this.personas.values()].map(({ id, nombre, gato }) => ({ id, nombre, gato })),
    };
    if (this.fase === 'cocina' || this.fase === 'resultado') Object.assign(v, { total: this.total, cocinas: this.cocinas.map(({ hechos, quemadas }) => ({ hechos, quemadas })), broma: this.broma });
    if (this.fase === 'resultado') Object.assign(v, { ganador: this.ganador, segundos: Math.round(this.tardo / 1000) });
    if (this.fase === 'resultado' || this.fase === 'final') v.tabla = this.tabla();
    return v;
  }
  vistaPantalla() {
    const v = this.base();
    if (this.fase === 'cocina') Object.assign(v, { inicio: this.inicio, limite: this.inicio + LIMITE });
    return v;
  }
  vistaCelular({ id }) {
    const v = { ...this.base(), yo: id, equipo: this.equipoDe(id) }, ahora = Date.now();
    if (this.fase !== 'cocina') return v;
    v.falta = Math.max(0, this.inicio - ahora); // relativo: el reloj del celular puede estar mal
    if (v.equipo < 0) { v.recarga = Math.max(0, this.recarga - ahora); return v; }
    const g = this.cocinas[v.equipo].gente.get(id);
    return { ...v, botones: g.botones, pedido: g.pedido && { n: g.pedido.n, texto: g.pedido.texto }, quemado: Math.max(0, g.quemado - ahora) };
  }
}

module.exports = {
  nombre: 'Cocina de gatos',
  descripcion: 'Dos cocinas, puros gritos. Gana el equipo que saque más rápido sus pedidos.',
  minimo: MINIMO,
  gato: 3,
  crear: () => new Partida(),
  Partida, // para las pruebas
};
