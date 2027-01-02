// Olimpiadas gatunas: minijuegos que corren en cada celular, con la misma semilla para todos. Aquí solo se juntan las marcas.
const { ErrorJuego, revolver } = require('../../base/util');

const MINIMO = 2;
const CUENTA = 4000; // 3, 2, 1
const GRACIA = 4000; // para que lleguen las marcas
const seg = (ms) => `${(ms / 1000).toFixed(2)} s`;
// El código de cada prueba está en publico/pruebas.js, con el mismo id. `mayor`: gana la marca más alta. `dura`: máximo en segundos.
const PRUEBAS = [
  { id: 'amasar', nombre: 'Amasa la cobija', como: 'Toca lo más rápido que puedas durante 10 segundos.', mayor: true, max: 400, dura: 11, texto: (v) => `${v} toques` },
  { id: 'reflejos', nombre: 'Reflejos de gato', como: 'Espera a que diga ¡YA! y toca. Son 3 intentos. Si te adelantas, te castigan.', max: 2000, dura: 24, texto: (v) => `${v} ms` },
  { id: 'siesta', nombre: 'Siesta exacta', como: 'Despierta justo en el segundo que te piden. El reloj se esconde a los 3 segundos.', max: 20000, dura: 21, texto: (v) => `falló por ${seg(v)}` },
  { id: 'memoria', nombre: 'Memoria de elefante', como: 'Repite la secuencia de gatos. Cada vez es más larga.', mayor: true, max: 50, dura: 45, texto: (v) => `${v} gatos seguidos` },
  { id: 'intruso', nombre: 'Gato infiltrado', como: 'Encuentra al gato diferente, cuantas veces puedas en 20 segundos.', mayor: true, max: 100, dura: 21, texto: (v) => `${v} encontrados` },
  { id: 'ratones', nombre: 'Cacería de ratones', como: 'Toca a los ratones. Al perro no: te quita 2 puntos.', mayor: true, max: 60, dura: 17, texto: (v) => `${v} puntos` },
  { id: 'orden', nombre: 'Gato ordenado', como: 'Toca los números del 1 al 16 en orden, lo más rápido posible.', max: 40000, dura: 41, texto: seg },
  { id: 'croquetas', nombre: 'Ojo de gato', como: 'Verás croquetas por un instante. Calcula cuántas eran. Son 3 platos.', max: 120, dura: 36, texto: (v) => `falló por ${v}` },
  { id: 'contrario', nombre: 'Gato contreras', como: 'Toca la flecha CONTRARIA a la que aparece. Cada error resta un punto.', mayor: true, max: 100, dura: 17, texto: (v) => `${v} puntos` },
  { id: 'centro', nombre: 'Salto preciso', como: 'Detén al gato justo en el centro. Son 3 saltos, cada vez más rápidos.', max: 150, dura: 24, texto: (v) => `falló por ${v}` },
];
const MEDALLAS = [3, 2, 1]; // puntos por oro, plata y bronce

class Partida {
  constructor() { this.jugadores = new Map(); this.vuelta = 0; this.limpiar(); }
  limpiar() {
    this.fase = 'intro'; // intro -> prueba -> resultado -> intro ... -> final
    this.n = 0;
    this.pruebas = revolver(PRUEBAS);
    for (const j of this.jugadores.values()) j.medallas = [0, 0, 0];
  }
  entra(persona) { this.jugadores.set(persona.id, { persona, medallas: [0, 0, 0] }); }
  termina() { clearTimeout(this.reloj); this.cerrada = true; }
  get prueba() { return this.pruebas[this.n]; }
  paso() { return `${this.vuelta}-${this.fase}-${this.n}`; }

  accionPantalla(tipo, d) {
    if (tipo !== 'avanzar' || d.paso !== this.paso()) return; // un doble clic no se brinca nada
    if (this.fase === 'intro') this.empezar();
    else if (this.fase === 'prueba') this.cerrar();
    else if (this.fase === 'resultado') { if (this.n + 1 < this.pruebas.length) { this.n++; this.fase = 'intro'; } else this.fase = 'final'; }
    else { this.vuelta++; this.limpiar(); }
  }
  empezar() {
    this.fase = 'prueba';
    this.semilla = Math.floor(Math.random() * 2 ** 31);
    this.marcas = {};
    this.inicio = Date.now() + CUENTA;
    clearTimeout(this.reloj);
    this.reloj = setTimeout(() => this.cerrar(), CUENTA + this.prueba.dura * 1000 + GRACIA);
    this.reloj.unref?.();
  }
  accion({ id }, tipo, d) {
    if (tipo !== 'marca') return;
    if (this.fase !== 'prueba' || d.n !== this.n || Date.now() < this.inicio) throw new ErrorJuego('Esa prueba ya terminó', 409);
    if (d.valor !== null && !Number.isFinite(d.valor)) throw new ErrorJuego('Marca inválida');
    if (id in this.marcas) return;
    this.marcas[id] = d.valor === null ? null : Math.round(Math.min(this.prueba.max, Math.max(0, d.valor)));
    if ([...this.jugadores.keys()].every((x) => x in this.marcas)) this.cerrar();
  }
  cerrar() {
    clearTimeout(this.reloj);
    if (this.fase !== 'prueba' || this.cerrada) return;
    this.fase = 'resultado';
    const { mayor, texto } = this.prueba, vale = (v) => v !== null && v !== undefined && !(mayor && v === 0);
    const xs = [...this.jugadores.keys()].map((id) => ({ id, v: this.marcas[id] }));
    this.tablero = xs.map(({ id, v }) => ({
      id, lugar: vale(v) ? 1 + xs.filter((x) => vale(x.v) && (mayor ? x.v > v : x.v < v)).length : null, marca: vale(v) ? texto(v) : 'sin marca',
    })).sort((a, b) => (a.lugar ?? 99) - (b.lugar ?? 99));
    for (const x of this.tablero) if (x.lugar && x.lugar <= 3) this.jugadores.get(x.id).medallas[x.lugar - 1]++;
  }

  // Desempate como en los Juegos Olímpicos: más oros, luego más platas.
  tabla() {
    const xs = [...this.jugadores].map(([id, { medallas }]) => ({ id, medallas, puntos: medallas.reduce((s, m, i) => s + m * MEDALLAS[i], 0) }));
    const clave = (x) => x.puntos * 1e4 + x.medallas[0] * 100 + x.medallas[1];
    return xs.map((x) => ({ ...x, lugar: 1 + xs.filter((y) => clave(y) > clave(x)).length })).sort((a, b) => a.lugar - b.lugar);
  }
  base() {
    const { id, nombre, como } = this.prueba;
    const v = { fase: this.fase, paso: this.paso(), n: this.n, total: this.pruebas.length, prueba: { id, nombre, como }, tabla: this.tabla(),
      jugadores: [...this.jugadores.values()].map(({ persona: p }) => ({ id: p.id, nombre: p.nombre, gato: p.gato })) };
    if (this.fase === 'prueba') v.listos = Object.keys(this.marcas);
    if (this.fase === 'resultado') v.tablero = this.tablero;
    return v;
  }
  vistaPantalla() { return this.fase === 'prueba' ? { ...this.base(), inicio: this.inicio } : this.base(); }
  vistaCelular({ id }) {
    const v = { ...this.base(), yo: id };
    return this.fase === 'prueba' ? { ...v, semilla: this.semilla, falta: Math.max(0, this.inicio - Date.now()) } : v; // relativo: el reloj del celular puede estar mal
  }
}
module.exports = { nombre: 'Olimpiadas gatunas', descripcion: 'Diez pruebas rápidas de reflejos, memoria y puntería. ¡Por el oro!', minimo: MINIMO, gato: 2, crear: () => new Partida(), Partida, PRUEBAS };
