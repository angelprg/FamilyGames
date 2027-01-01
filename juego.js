// Reglas del juego, sin nada de red.
const { randomUUID } = require('crypto');
const BANCO = require('./preguntas');

const MEZCLA = { escala: 4, opcion: 3, abierta: 3 }; // 10 preguntas por partida
const MAX_RONDAS = 12;
const MIN_JUGADORES = 3;
const PUNTOS_ACIERTO = 100;
const PUNTOS_ENGANO = 25; // por cada persona que no te descubrió

const revolver = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const normal = (s) => String(s).toLowerCase().normalize('NFD').replace(/[^a-z0-9ñ ]/g, '').replace(/\s+/g, ' ').trim() || String(s).trim();
const agrupar = (ids, clave) => {
  const g = new Map();
  for (const id of ids) {
    const k = clave(id);
    if (!g.has(k)) g.set(k, []);
    g.get(k).push(id);
  }
  return [...g.values()];
};
class ErrorJuego extends Error {
  constructor(msg, codigo = 400) { super(msg); this.codigo = codigo; }
}

class Juego {
  constructor() {
    this.jugadores = new Map(); // id -> jugador
    this.usadas = new Set();
    this.partida = 0;
    this.nueva();
  }

  nueva() {
    this.partida++;
    this.fase = 'cuestionario'; // cuestionario -> votar <-> revelar -> final
    this.rondas = [];
    this.n = 0;
    this.preguntas = revolver(Object.entries(MEZCLA).flatMap(([tipo, k]) => {
      const todas = BANCO.filter((p) => p.tipo === tipo);
      let libres = todas.filter((p) => !this.usadas.has(p));
      if (libres.length < k) { todas.forEach((p) => this.usadas.delete(p)); libres = todas; }
      return revolver(libres).slice(0, k);
    }));
    this.preguntas.forEach((p) => this.usadas.add(p));
    for (const j of this.jugadores.values()) { j.respuestas = {}; j.puntos = 0; }
  }

  porToken(token) { return [...this.jugadores.values()].find((j) => j.token === token); }
  listo(j) { return this.preguntas.every((_, i) => i in j.respuestas); }
  listos() { return [...this.jugadores.values()].filter((j) => this.listo(j)).map((j) => j.id); }

  entrar(nombre, gato, soyYo) {
    nombre = String(nombre || '').replace(/\s+/g, ' ').trim().slice(0, 16);
    gato = Number.isInteger(gato) && gato >= 0 && gato < 12 ? gato : 0;
    if (!nombre) throw new ErrorJuego('Escribe tu nombre');
    const previo = [...this.jugadores.values()].find((j) => normal(j.nombre) === normal(nombre));
    if (previo) {
      if (!soyYo) throw new ErrorJuego(`Ya hay alguien que se llama ${previo.nombre}`, 409);
      return previo;
    }
    const j = { id: randomUUID().slice(0, 8), token: randomUUID(), nombre, gato, respuestas: {}, puntos: 0 };
    this.jugadores.set(j.id, j);
    return j;
  }

  sacar(id) {
    if (this.fase !== 'cuestionario') throw new ErrorJuego('Solo se puede antes de empezar');
    this.jugadores.delete(id);
  }

  responder(j, i, valor) {
    const p = this.preguntas[i];
    if (this.fase !== 'cuestionario' || !p) throw new ErrorJuego('El cuestionario ya cerró', 409);
    if (p.tipo === 'abierta') {
      valor = String(valor ?? '').replace(/\s+/g, ' ').trim().slice(0, 80);
      if (!valor) throw new ErrorJuego('Escribe algo');
    } else {
      const max = p.tipo === 'escala' ? 100 : p.ops.length - 1;
      if (!Number.isInteger(valor) || valor < 0 || valor > max) throw new ErrorJuego('Respuesta inválida');
    }
    j.respuestas[i] = valor;
  }

  empezar() {
    const ids = this.listos();
    if (ids.length < MIN_JUGADORES) throw new ErrorJuego(`Faltan jugadores: se necesitan ${MIN_JUGADORES} con el cuestionario completo`);
    const rondas = this.armarRondas(ids);
    if (!rondas.length) throw new ErrorJuego('Todos contestaron lo mismo. Prueben otra partida');
    this.rondas = rondas;
    this.n = 0;
    this.fase = 'votar';
  }

  // Solo sirven respuestas de la mitad del grupo o menos; si no, adivinar no tiene chiste.
  armarRondas(ids) {
    const resp = (id, i) => this.jugadores.get(id).respuestas[i];
    const sirve = (g) => g.length <= ids.length / 2;
    const veces = Object.fromEntries(ids.map((id) => [id, 0]));
    const rondas = [];
    const agregar = (p, i, sujetos, extra) => {
      sujetos.forEach((id) => veces[id]++);
      rondas.push({ tipo: p.tipo, i, sujetos, opciones: ids, votos: {}, ...extra });
    };
    const deTipo = (tipo) => this.preguntas.map((p, i) => [p, i]).filter(([p]) => p.tipo === tipo);

    for (const [p, i] of deTipo('escala')) {
      const vals = ids.map((id) => resp(id, i));
      const lados = revolver([
        ['¿Quién es más fan de…?', Math.max(...vals)],
        ['¿Quién soporta menos…?', Math.min(...vals)],
      ]);
      for (const [arriba, v] of lados) {
        const sujetos = ids.filter((id) => resp(id, i) === v);
        if (sirve(sujetos)) { agregar(p, i, sujetos, { arriba, titulo: p.texto }); break; }
      }
    }
    for (const [p, i] of deTipo('opcion')) {
      const g = revolver(agrupar(ids, (id) => resp(id, i)).filter(sirve))[0];
      if (g) agregar(p, i, g, { arriba: p.texto, titulo: `“${p.ops[resp(g[0], i)]}”` });
    }
    // Las abiertas van al final para darle su ronda a quien menos ha salido.
    for (let vuelta = 0; vuelta < 2; vuelta++) {
      for (const [p, i] of deTipo('abierta')) {
        const yaSalio = rondas.filter((r) => r.i === i).flatMap((r) => r.sujetos);
        const g = revolver(agrupar(ids, (id) => normal(resp(id, i))))
          .filter((x) => sirve(x) && !yaSalio.includes(x[0]))
          .sort((a, b) => veces[a[0]] - veces[b[0]])[0];
        if (g) agregar(p, i, g, { arriba: p.texto, titulo: `“${resp(g[0], i)}”` });
      }
    }
    return revolver(rondas.slice(0, MAX_RONDAS));
  }

  get ronda() { return this.rondas[this.n]; }
  // En las escalas nadie sabe si ganó, así que votan todos. En las demás, los autores ya lo saben.
  esAutor(r, id) { return r.tipo !== 'escala' && r.sujetos.includes(id); }
  votantes(r) { return [...this.jugadores.keys()].filter((id) => !this.esAutor(r, id)); }

  votar(j, n, porQuien) {
    const r = this.ronda;
    if (this.fase !== 'votar' || n !== this.n) throw new ErrorJuego('Esta ronda ya cerró', 409);
    if (this.esAutor(r, j.id)) throw new ErrorJuego('Es tu respuesta, no puedes votar');
    if (!r.opciones.includes(porQuien)) throw new ErrorJuego('Voto inválido');
    r.votos[j.id] = porQuien;
    if (this.votantes(r).every((id) => r.votos[id])) this.revelar();
  }

  revelar() {
    const r = this.ronda;
    this.fase = 'revelar';
    r.ganados = {};
    let enganados = 0;
    for (const [id, voto] of Object.entries(r.votos)) {
      if (r.sujetos.includes(voto)) r.ganados[id] = PUNTOS_ACIERTO;
      else enganados++;
    }
    if (r.tipo !== 'escala' && enganados) r.sujetos.forEach((id) => { r.ganados[id] = enganados * PUNTOS_ENGANO; });
    for (const [id, pts] of Object.entries(r.ganados)) this.jugadores.get(id).puntos += pts;
  }

  // `desde` evita que un doble clic se brinque una ronda.
  avanzar(desde) {
    if (desde !== this.paso()) return;
    if (this.fase === 'cuestionario') this.empezar();
    else if (this.fase === 'votar') this.revelar();
    else if (this.fase === 'revelar') {
      if (this.n + 1 < this.rondas.length) { this.n++; this.fase = 'votar'; } else this.fase = 'final';
    } else this.nueva();
  }
  paso() { return `${this.partida}-${this.fase}-${this.n}`; }

  // ---------- Wrapped ----------
  parecido(a, b) {
    let suma = 0, k = 0;
    this.preguntas.forEach((p, i) => {
      if (p.tipo === 'abierta') return;
      const x = a.respuestas[i], y = b.respuestas[i];
      suma += p.tipo === 'escala' ? 1 - Math.abs(x - y) / 100 : x === y ? 1 : 0;
      k++;
    });
    return Math.round((suma / k) * 100);
  }

  wrapped() {
    const lista = this.rondas[0].opciones.map((id) => this.jugadores.get(id));
    const datos = new Map();
    for (const j of lista) {
      const votadas = this.rondas.filter((r) => r.votos[j.id]);
      const aciertos = votadas.filter((r) => r.sujetos.includes(r.votos[j.id])).length;
      const sobreMi = this.rondas.filter((r) => r.sujetos.includes(j.id));
      const conoce = new Map();
      let intentos = 0, descubierto = 0;
      for (const r of sobreMi) for (const [v, voto] of Object.entries(r.votos)) {
        if (v === j.id) continue;
        intentos++;
        if (r.sujetos.includes(voto)) descubierto++;
        if (voto === j.id) conoce.set(v, (conoce.get(v) || 0) + 1);
      }
      const esc = this.preguntas.map((p, i) => ({ p, v: j.respuestas[i] })).filter((x) => x.p.tipo === 'escala').sort((a, b) => b.v - a.v);
      const prom = esc.reduce((s, x) => s + x.v, 0) / esc.length;
      const gemelo = lista.filter((x) => x !== j).map((x) => ({ id: x.id, pct: this.parecido(j, x) })).sort((a, b) => b.pct - a.pct)[0];
      const fan = [...conoce].sort((a, b) => b[1] - a[1])[0];
      datos.set(j.id, {
        aciertos, votadas: votadas.length, gemelo,
        teConoce: fan ? { id: fan[0], veces: fan[1] } : null,
        ama: { cosa: esc[0].p.texto, v: esc[0].v },
        odia: { cosa: esc.at(-1).p.texto, v: esc.at(-1).v },
        m: {
          detective: votadas.length ? aciertos / votadas.length : 0,
          misterio: intentos ? 1 - descubierto / intentos : 0.5,
          libro: intentos ? descubierto / intentos : 0.5,
          entusiasta: prom,
          exigente: -prom,
          intenso: esc.reduce((s, x) => s + Math.abs(x.v - 50), 0),
          zen: -esc.reduce((s, x) => s + Math.abs(x.v - 50), 0),
          unico: -lista.filter((x) => x !== j).reduce((s, x) => s + this.parecido(j, x), 0),
        },
      });
    }
    // Cada quien recibe el título en el que más se despega del promedio, sin repetir mientras alcancen.
    const pares = [];
    for (const t of Object.keys(TITULOS)) {
      const xs = lista.map((j) => datos.get(j.id).m[t]);
      const media = xs.reduce((a, b) => a + b, 0) / xs.length;
      const desv = Math.sqrt(xs.reduce((a, b) => a + (b - media) ** 2, 0) / xs.length) || 1;
      lista.forEach((j, k) => pares.push({ id: j.id, t, z: (xs[k] - media) / desv }));
    }
    pares.sort((a, b) => b.z - a.z);
    const tomados = new Set();
    for (const { id, t } of pares) if (!datos.get(id).titulo && !tomados.has(t)) { datos.get(id).titulo = TITULOS[t]; tomados.add(t); }
    for (const { id, t } of pares) if (!datos.get(id).titulo) datos.get(id).titulo = TITULOS[t];

    const parejas = lista.flatMap((a, i) => lista.slice(i + 1).map((b) => ({ a: a.id, b: b.id, pct: this.parecido(a, b) }))).sort((x, y) => y.pct - x.pct);
    const personas = {};
    for (const [id, { m, ...d }] of datos) personas[id] = d;
    return { personas, gemelos: parejas[0], opuestos: parejas.at(-1) };
  }

  // ---------- Lo que ve cada pantalla ----------
  vista(yo) {
    const v = {
      partida: this.partida, fase: this.fase, paso: this.paso(), minimo: MIN_JUGADORES, totalPreguntas: this.preguntas.length,
      jugadores: [...this.jugadores.values()].map((j) => ({
        id: j.id, nombre: j.nombre, gato: j.gato, puntos: j.puntos, hechas: Object.keys(j.respuestas).length, listo: this.listo(j),
      })),
    };
    if (yo) {
      v.yo = yo.id;
      if (this.fase === 'cuestionario') { v.preguntas = this.preguntas; v.respuestas = yo.respuestas; }
    }
    if (this.fase === 'votar' || this.fase === 'revelar') {
      const r = this.ronda;
      v.ronda = {
        n: this.n, total: this.rondas.length, tipo: r.tipo, arriba: r.arriba, titulo: r.titulo, opciones: r.opciones,
        votaron: Object.keys(r.votos), votantes: this.votantes(r).length,
      };
      if (yo) Object.assign(v.ronda, { esTuya: this.esAutor(r, yo.id), miVoto: r.votos[yo.id] || null });
      if (this.fase === 'revelar') {
        Object.assign(v.ronda, { sujetos: r.sujetos, votos: r.votos, ganados: r.ganados });
        // En las abiertas no: la misma pregunta puede volver a salir con otra persona.
        if (r.tipo !== 'abierta') {
          const p = this.preguntas[r.i];
          v.ronda.valores = r.opciones.map((id) => {
            const x = this.jugadores.get(id).respuestas[r.i];
            return { id, v: p.tipo === 'escala' ? x : p.ops[x] };
          });
        }
      }
    }
    if (this.fase === 'final') v.wrapped = this.wrapped();
    return v;
  }
}

const TITULOS = {
  detective: ['🔎', 'Gato detective', 'No se te va una. Ya sabes demasiado.'],
  misterio: ['🌙', 'Gato de medianoche', 'Ni tu familia te tiene descifrado.'],
  libro: ['🐾', 'Gato panza arriba', 'Se te nota todo. Te leen de corrido.'],
  entusiasta: ['🧶', 'Gato con estambre', 'A casi todo le dices que sí.'],
  exigente: ['🧐', 'Gato de paladar fino', 'Impresionarte cuesta trabajo.'],
  intenso: ['🔥', 'Gato con garras', 'Lo amas o lo odias. No hay más.'],
  zen: ['💤', 'Gato de sillón', 'Ni fu ni fa, y en paz con todos.'],
  unico: ['🐈', 'Gato callejero', 'Tus gustos andan por su propia azotea.'],
};

module.exports = { Juego, ErrorJuego };
