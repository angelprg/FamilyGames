// Subasta a ciegas: todos pujan en secreto por una caja. Solo una persona sabe qué trae... y puede mentir.
const { ErrorJuego, revolver } = require('../../base/util');

const MINIMO = 3;
const INICIALES = 100;
const SUELDO = 10; // croquetas al empezar cada caja, desde la segunda
const CAMBIO = 20; // croquetas que valen un atún al final
const SEG_PUJA = 60;
const SEG_BLANCO = 25;

const TESOROS = [['Ratón de cuerda', '🐭', 4], ['Sardinas', '🐟', 5], ['Lata premium', '🥫', 6], ['Salmón ahumado', '🍣', 8], ['Langosta', '🦞', 10], ['Pez de oro', '🏆', 12]]
  .map(([nombre, dibujo, atunes]) => ({ tipo: 'tesoro', nombre, dibujo, atunes, detalle: `+${atunes} atunes` }));
const TRAMPAS = [
  ...[['Pepino sorpresa', '🥒', -4], ['Aspiradora', '🌪️', -5], ['Tina con agua', '🛁', -6]].map(([nombre, dibujo, atunes]) => ({ tipo: 'trampa', nombre, dibujo, atunes, detalle: `${atunes} atunes` })),
  { tipo: 'trampa', nombre: 'Visita al veterinario', dibujo: '💉', croquetas: -40, detalle: 'pierdes 40 croquetas' },
  { tipo: 'trampa', nombre: 'Caja vacía', dibujo: '📦', atunes: 0, detalle: 'no trae nada' },
];
const CARTAS = [
  { efecto: 'robar', nombre: 'Pata larga', dibujo: '🐾', detalle: 'le robas 4 atunes a alguien', blanco: true },
  { efecto: 'bola', nombre: 'Bola de pelos', dibujo: '🧶', detalle: 'alguien pierde 40 croquetas', blanco: true },
  { efecto: 'cambiazo', nombre: 'Cambiazo', dibujo: '🔄', detalle: 'cambias tus croquetas por las de alguien', blanco: true },
  { efecto: 'doble', nombre: 'Hierba gatera', dibujo: '🌿', detalle: 'tu próximo tesoro vale doble' },
  { efecto: 'escudo', nombre: 'Siete vidas', dibujo: '🛡️', detalle: 'te salva de la próxima trampa o ataque' },
  { efecto: 'bono', nombre: 'Costal de croquetas', dibujo: '💰', detalle: '+60 croquetas' },
].map((c) => ({ tipo: 'carta', ...c }));
const publico = ({ tipo, nombre, dibujo, detalle }) => ({ tipo, nombre, dibujo, detalle });
const uno = (xs) => revolver(xs)[0];
const tomar = (xs, n) => { const r = []; while (r.length < n) r.push(...revolver(xs)); return r.slice(0, n); };

// Todos huelen el mismo número de cajas: el total es múltiplo de los jugadores.
function armarCajas(ids) {
  const vueltas = Math.max(1, Math.round(11 / ids.length)), total = ids.length * vueltas;
  const t = Math.round(total * 0.5), m = Math.round(total * 0.25);
  const cajas = revolver([...tomar(TESOROS, t), ...tomar(TRAMPAS, m), ...tomar(CARTAS, total - t - m)]);
  const narices = Array.from({ length: vueltas }, () => revolver(ids)).flat();
  return cajas.map((real, i) => {
    // Tres posibilidades a la vista, siempre con algo bueno y algo malo.
    const otras = [...(real.tipo === 'tesoro' ? [] : [uno(TESOROS)]), ...(real.tipo === 'trampa' ? [] : [uno(TRAMPAS)])];
    while (otras.length < 2) otras.push(uno([...TESOROS, ...TRAMPAS, ...CARTAS].filter((x) => x !== real && !otras.includes(x))));
    return { real, opciones: revolver([real, ...otras]), nariz: narices[i] };
  });
}

class Partida {
  constructor() { this.jugadores = new Map(); this.vuelta = 0; this.limpiar(); }
  limpiar() {
    this.fase = 'reglas'; // reglas -> puja -> (blanco) -> revelar -> puja ... -> final
    this.n = 0;
    this.cajas = null;
    for (const j of this.jugadores.values()) this.estrenar(j);
  }
  estrenar(j) { Object.assign(j, { croquetas: INICIALES, atunes: 0, doble: false, escudo: false }); }
  entra(persona) {
    const j = { id: persona.id, persona };
    this.estrenar(j);
    j.croquetas += this.n * SUELDO; // quien llega tarde trae lo mismo que habría ahorrado
    this.jugadores.set(persona.id, j);
  }
  termina() { clearTimeout(this.reloj); this.cerrada = true; }
  get caja() { return this.cajas[this.n]; }
  paso() { return `${this.vuelta}-${this.fase}-${this.n}`; }
  en(segundos, f) {
    this.limite = Date.now() + segundos * 1000;
    this.segundos = segundos;
    clearTimeout(this.reloj);
    this.reloj = setTimeout(() => { if (!this.cerrada) f(); }, segundos * 1000);
    this.reloj.unref?.();
  }

  accionPantalla(tipo, d) {
    if (tipo !== 'avanzar' || d.paso !== this.paso()) return; // un doble clic no se brinca nada
    if (this.fase === 'reglas') { this.cajas = armarCajas([...this.jugadores.keys()]); this.abrir(0); } else if (this.fase === 'puja') this.cerrar();
    else if (this.fase === 'blanco') this.atacar(null);
    else if (this.fase === 'revelar') { if (this.n + 1 < this.cajas.length) this.abrir(this.n + 1); else this.fase = 'final'; } else { this.vuelta++; this.limpiar(); }
  }
  abrir(n) {
    if (n) for (const j of this.jugadores.values()) j.croquetas += SUELDO;
    this.n = n;
    this.fase = 'puja';
    this.pujas = {};
    this.resultado = null;
    this.en(SEG_PUJA, () => this.cerrar());
  }
  accion({ id }, tipo, d) {
    if (tipo === 'pujar') {
      if (this.fase !== 'puja' || d.n !== this.n) throw new ErrorJuego('Ya se cerró la caja', 409);
      if (!Number.isInteger(d.cuanto) || d.cuanto < 0 || d.cuanto > this.jugadores.get(id).croquetas) throw new ErrorJuego('No te alcanza');
      if (id in this.pujas) return;
      this.pujas[id] = d.cuanto;
      if ([...this.jugadores.keys()].every((x) => x in this.pujas)) this.cerrar();
    }
    if (tipo === 'blanco') {
      if (this.fase !== 'blanco' || id !== this.resultado.gana) throw new ErrorJuego('Ya pasó', 409);
      if (d.a === id || !this.jugadores.has(d.a)) throw new ErrorJuego('Elige a alguien más');
      this.atacar(d.a);
    }
  }
  // Gana la puja más alta que nadie más haya repetido.
  cerrar() {
    clearTimeout(this.reloj);
    if (this.fase !== 'puja') return;
    const xs = Object.entries(this.pujas).filter(([, c]) => c > 0).sort((a, b) => b[1] - a[1]);
    const repetida = (c) => xs.filter((x) => x[1] === c).length > 1;
    const [gana = null, pago = 0] = xs.find(([, c]) => !repetida(c)) || [];
    this.resultado = { gana, pago, pujas: xs.map(([id, cuanto]) => ({ id, cuanto, cancelada: repetida(cuanto) })), blanco: null, nota: '' };
    this.fase = 'revelar';
    if (!gana) return;
    const j = this.jugadores.get(gana), { real } = this.caja;
    j.croquetas -= pago;
    if (real.blanco) { this.fase = 'blanco'; this.en(SEG_BLANCO, () => this.atacar(null)); return; }
    if (real.tipo === 'trampa') {
      if (j.escudo) { j.escudo = false; this.resultado.nota = 'Sus siete vidas le salvaron de la trampa.'; return; }
      j.atunes += real.atunes || 0;
      j.croquetas = Math.max(0, j.croquetas + (real.croquetas || 0));
    } else if (real.tipo === 'tesoro') {
      if (j.doble) this.resultado.nota = `Con la hierba gatera valió doble: +${real.atunes * 2} atunes.`;
      j.atunes += real.atunes * (j.doble ? 2 : 1);
      j.doble = false;
    } else if (real.efecto === 'bono') j.croquetas += 60; else j[real.efecto] = true;
  }
  atacar(a) { // null: no eligió a tiempo y le toca a alguien al azar
    clearTimeout(this.reloj);
    if (this.fase !== 'blanco') return;
    this.fase = 'revelar';
    const r = this.resultado, yo = this.jugadores.get(r.gana);
    r.blanco = a || uno([...this.jugadores.keys()].filter((id) => id !== r.gana));
    const el = this.jugadores.get(r.blanco), { efecto } = this.caja.real;
    if (el.escudo) { el.escudo = false; r.nota = 'Sus siete vidas detuvieron el ataque.'; return; }
    if (efecto === 'robar') { const x = Math.min(4, Math.max(0, el.atunes)); el.atunes -= x; yo.atunes += x; r.nota = x ? `Cambiaron de dueño ${x} atunes.` : 'Pero no tenía ni un atún.'; }
    if (efecto === 'bola') { const x = Math.min(40, el.croquetas); el.croquetas -= x; r.nota = `Perdió ${x} croquetas.`; }
    if (efecto === 'cambiazo') { [yo.croquetas, el.croquetas] = [el.croquetas, yo.croquetas]; r.nota = 'Intercambiaron todas sus croquetas.'; }
  }

  tabla() {
    const fin = this.fase === 'final';
    const xs = [...this.jugadores.values()].map((j) => ({ id: j.id, atunes: j.atunes, extra: fin ? Math.floor(j.croquetas / CAMBIO) : 0, croquetas: j.croquetas }));
    const clave = (x) => (x.atunes + x.extra) * 1e6 + (fin ? x.croquetas : 0);
    return xs.map(({ croquetas, ...x }) => ({ ...x, total: x.atunes + x.extra, lugar: 1 + xs.filter((y) => clave(y) > clave({ ...x, croquetas })).length })).sort((a, b) => a.lugar - b.lugar);
  }
  // Los atunes son públicos; las croquetas de cada quien, no.
  base() {
    const v = { fase: this.fase, paso: this.paso(), tabla: this.tabla(), cambio: CAMBIO, jugadores: [...this.jugadores.values()].map(({ persona: p }) => ({ id: p.id, nombre: p.nombre, gato: p.gato })) };
    if (!this.cajas || this.fase === 'final') return v;
    Object.assign(v, { n: this.n, total: this.cajas.length, nariz: this.caja.nariz, opciones: this.caja.opciones.map(publico) });
    if (this.fase === 'puja') v.pujaron = Object.keys(this.pujas);
    else Object.assign(v, { resultado: this.resultado, caja: publico(this.caja.real) });
    return v;
  }
  vistaPantalla() {
    const v = this.base();
    return ['puja', 'blanco'].includes(this.fase) ? { ...v, limite: this.limite, segundos: this.segundos } : v;
  }
  vistaCelular({ id }) {
    const j = this.jugadores.get(id), v = { ...this.base(), yo: id, croquetas: j.croquetas, doble: j.doble, escudo: j.escudo };
    if (this.fase === 'puja') Object.assign(v, { yaPuje: id in this.pujas, ...(this.caja.nariz === id && { olor: publico(this.caja.real) }) });
    return v;
  }
}
module.exports = { nombre: 'Subasta a ciegas', descripcion: 'Pujen en secreto por cajas misteriosas. Alguien sabe qué traen… y puede mentir.', minimo: MINIMO, gato: 4, crear: () => new Partida(), Partida, armarCajas };
