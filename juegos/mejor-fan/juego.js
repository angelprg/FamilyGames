// El mejor fan: cada quien elige su artista y contesta preguntas sobre él. Gana quien acierte más.
const { ErrorJuego } = require('../../base/util');
const musica = require('./musica');
const { armar, alcanza, POR_JUGADOR } = require('./preguntas');

const MINIMO = 2;
const SEGUNDOS = 25;

class Partida {
  constructor(fuente = musica) {
    this.fuente = fuente;
    this.jugadores = new Map(); // id -> { persona, estado, resultados, artista, datos, ... }
    this.fase = 'elegir'; // elegir -> pregunta <-> revelar -> final
    this.rondas = [];
    this.n = 0;
    this.vuelta = 0;
  }

  entra(persona) {
    this.jugadores.set(persona.id, { id: persona.id, persona, estado: 'nada', resultados: [], artista: null, datos: null, error: '', pedido: 0, aciertos: 0, ms: 0, extras: 0 });
  }
  termina() { clearTimeout(this.reloj); this.cerrada = true; }

  accion(persona, tipo, d) {
    const j = this.jugadores.get(persona.id);
    if (tipo === 'buscar') return this.buscar(j, d.texto);
    if (tipo === 'elegir') return this.elegir(j, d.id);
    if (tipo === 'cambiar') return this.cambiar(j);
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
  // Las consultas tardan: se guarda el avance en `estado` y el celular lo ve en su siguiente vista.
  enSegundoPlano(j, estado, tarea) {
    const pedido = ++j.pedido;
    Object.assign(j, { estado, error: '' });
    tarea().then((r) => r, (e) => {
      if (!(e instanceof ErrorJuego)) console.error(e);
      return { estado: 'nada', error: e instanceof ErrorJuego ? e.message : 'Algo falló, intenta otra vez' };
    }).then((r) => { if (j.pedido === pedido && this.fase === 'elegir') Object.assign(j, r); });
  }
  soloAlElegir() { if (this.fase !== 'elegir') throw new ErrorJuego('El juego ya empezó', 409); }
  buscar(j, texto) {
    this.soloAlElegir();
    texto = String(texto ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);
    if (!texto) throw new ErrorJuego('Escribe un artista');
    j.artista = j.datos = null;
    this.enSegundoPlano(j, 'buscando', async () => {
      const resultados = await this.fuente.buscar(texto);
      return resultados.length ? { estado: 'resultados', resultados } : { estado: 'nada', error: `No encontré “${texto}”. Revisa cómo se escribe` };
    });
  }
  elegir(j, id) {
    this.soloAlElegir();
    const artista = j.resultados.find((a) => a.id === id);
    if (!artista || j.estado !== 'resultados') throw new ErrorJuego('Busca tu artista otra vez');
    j.artista = artista;
    this.enSegundoPlano(j, 'cargando', async () => {
      const datos = await this.fuente.cargar(artista);
      return alcanza(datos) ? { estado: 'listo', datos } : { estado: 'nada', artista: null, error: `Hay muy pocas canciones de ${artista.nombre} en el catálogo. Elige otro` };
    });
  }
  cambiar(j) {
    this.soloAlElegir();
    j.pedido++;
    Object.assign(j, { estado: 'nada', artista: null, datos: null, error: '' });
  }
  fans() { return [...this.jugadores.values()].filter((j) => (this.fase === 'elegir' ? j.estado === 'listo' : j.juega)); }

  // ---------- Preguntas ----------
  empezar() {
    const fans = this.fans();
    if (fans.length < MINIMO) throw new ErrorJuego(`Se necesitan al menos ${MINIMO} con artista elegido`);
    const rondas = armar(fans);
    if (!rondas) throw new ErrorJuego('No me alcanzaron los datos de algún artista. Prueben con otro');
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
    const r = this.ronda;
    if (r.pista) this.fuente.audio(r.pista).then((url) => { r.audio = url; }, (e) => console.error('  Sin audio:', e.message));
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
      jugadores: [...this.jugadores.values()].map((j) => ({ id: j.id, nombre: j.persona.nombre, gato: j.persona.gato, listo: j.estado === 'listo', artista: j.artista?.nombre || '' })),
    };
    if (this.fase === 'pregunta' || this.fase === 'revelar') {
      const r = this.ronda, fan = this.jugadores.get(r.fan);
      v.ronda = { n: this.n, total: this.rondas.length, fan: r.fan, artista: fan.artista.nombre, texto: r.texto, opciones: r.opciones, conAudio: !!r.pista, contestaron: Object.keys(r.respuestas) };
      if (this.fase === 'revelar') Object.assign(v.ronda, { correcta: r.correcta, nota: r.nota || '', respuestas: Object.fromEntries(Object.entries(r.respuestas).map(([id, x]) => [id, x.opcion])) });
    }
    if (this.fase === 'elegir') v.revisando = this.fans().filter((j) => j.datos.revisando).length;
    if (this.fase === 'revelar' || this.fase === 'final') v.tabla = this.tabla();
    if (this.fase === 'final') {
      const max = Math.max(...[...this.jugadores.values()].map((j) => j.extras));
      v.metiches = max ? { aciertos: max, ids: [...this.jugadores.values()].filter((j) => j.extras === max).map((j) => j.id) } : null;
    }
    return v;
  }
  vistaPantalla() {
    const v = this.base();
    if (v.ronda) Object.assign(v.ronda, { audio: this.ronda.audio || null, limite: this.ronda.limite, segundos: SEGUNDOS });
    return v;
  }
  vistaCelular(persona) {
    const j = this.jugadores.get(persona.id), v = { ...this.base(), yo: j.id };
    if (this.fase === 'elegir') v.eleccion = { estado: j.estado, resultados: j.estado === 'resultados' ? j.resultados : [], artista: j.artista?.nombre || '', error: j.error };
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
