// Gato DJ: cada quien busca a su artista, suenan sus canciones y gana quien reconozca más.
const { ErrorJuego, revolver } = require('../../base/util');
const musica = require('./musica');
const { generar, alcanza } = require('./preguntas');

const MINIMO = 2;
const SEGUNDOS = 20;
const SEGUNDOS_AUDIO = 25;
const PLAN = ['audio', 'disco', 'audio', 'primero', 'audio']; // las 5 preguntas de cada quien
const POR_JUGADOR = PLAN.length;
const DE_TEXTO = ['popular', 'disco', 'intruso', 'anio', 'primero']; // de reserva, si falta algún dato
const AUDIO_CADUCA = 10 * 60e3;

class Partida {
  constructor(fuente = musica) {
    this.fuente = fuente;
    this.jugadores = new Map(); // id -> { persona, estado, artista, datos, aciertos, ... }
    this.fase = 'elegir'; // elegir -> pregunta <-> revelar -> final
    this.rondas = [];
    this.n = 0;
    this.vuelta = 0;
  }

  entra(persona) {
    this.jugadores.set(persona.id, { id: persona.id, persona, estado: 'nada', resultados: [], artista: null, datos: null, error: '', pedido: 0, juega: false, aciertos: 0, ms: 0, extras: 0 });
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
  soloAlElegir() { if (this.fase !== 'elegir') throw new ErrorJuego('El juego ya empezó', 409); }

  // Buscar, escoger entre los resultados y cargar. Tarda: el celular ve el avance en `estado`.
  enSegundoPlano(j, estado, tarea) {
    const pedido = ++j.pedido;
    Object.assign(j, { estado, error: '' });
    tarea().catch((e) => {
      if (!(e instanceof ErrorJuego)) console.error(e);
      return { estado: 'nada', artista: null, error: e instanceof ErrorJuego ? e.message : 'Algo falló, intenta otra vez' };
    }).then((r) => { if (j.pedido === pedido && this.fase === 'elegir') Object.assign(j, r); });
  }
  buscar(j, texto) {
    this.soloAlElegir();
    texto = String(texto ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);
    if (!texto) throw new ErrorJuego('Escribe un artista');
    Object.assign(j, { artista: null, datos: null });
    this.enSegundoPlano(j, 'buscando', async () => {
      const resultados = await this.fuente.buscar(texto);
      return resultados.length ? { estado: 'resultados', resultados } : { estado: 'nada', error: `No encontré “${texto}”. Revisa cómo se escribe` };
    });
  }
  elegir(j, id) {
    this.soloAlElegir();
    const a = j.resultados.find((x) => x.id === id);
    if (!a || j.estado !== 'resultados') throw new ErrorJuego('Busca tu artista otra vez');
    j.artista = { nombre: a.nombre, deezer: id };
    this.enSegundoPlano(j, 'cargando', async () => {
      const datos = await this.fuente.cargar(a);
      return alcanza(datos) ? { estado: 'listo', datos } : { estado: 'nada', artista: null, error: `Hay muy pocas canciones de ${a.nombre} en el catálogo. Elige otro` };
    });
  }
  cambiar(j) {
    this.soloAlElegir();
    j.pedido++; // lo que venga en camino ya no cuenta
    Object.assign(j, { estado: 'nada', artista: null, datos: null, error: '' });
  }
  fans() { return [...this.jugadores.values()].filter((j) => (this.fase === 'elegir' ? j.estado === 'listo' : j.juega)); }

  // ---------- Preguntas ----------
  empezar() {
    const fans = this.fans();
    if (fans.length < MINIMO) throw new ErrorJuego(`Se necesitan al menos ${MINIMO} con artista elegido`);
    this.usadas = new Map(); // artista -> claves de preguntas ya armadas, para que dos fans del mismo no repitan
    const rondas = [];
    for (const tipo of PLAN) {
      for (const j of revolver(fans)) {
        const p = this.armar(j, [tipo, ...DE_TEXTO, 'audio']);
        if (!p) throw new ErrorJuego(`No me alcanzaron los datos de ${j.artista.nombre}. Prueben con otro artista`);
        rondas.push({ fan: j.id, ...p });
      }
    }
    for (const j of this.jugadores.values()) Object.assign(j, { juega: fans.includes(j), aciertos: 0, ms: 0, extras: 0 });
    this.rondas = rondas;
    this.preguntar(0);
  }
  armar(j, tipos) {
    const { deezer } = j.artista;
    if (!this.usadas.has(deezer)) this.usadas.set(deezer, new Set());
    return generar(tipos, j, this.usadas.get(deezer), this.fans());
  }

  // Las direcciones de audio caducan, así que se piden una pregunta antes. Si falla, se cambia por una de texto.
  async pedirAudio(n) {
    const r = this.rondas[n];
    if (!r?.pista || (r.audio && Date.now() - r.audioDesde < AUDIO_CADUCA)) return;
    let url = null;
    try { url = await (r.pidiendo ||= this.fuente.audio(r.pista)); } catch (e) { console.error('  Sin audio:', e.message); }
    r.pidiendo = null;
    if (url) { Object.assign(r, { audio: url, audioDesde: Date.now() }); return; }
    const enCurso = this.fase === 'pregunta' && this.n === n;
    if (this.cerrada || this.rondas[n] !== r || (n === this.n && !enCurso) || Object.keys(r.respuestas || {}).length) return;
    const p = this.armar(this.jugadores.get(r.fan), DE_TEXTO);
    if (!p) return;
    this.rondas[n] = { fan: r.fan, ...p };
    if (enCurso) this.preguntar(n);
  }
  preguntar(n) {
    this.n = n;
    this.fase = 'pregunta';
    const segundos = this.ronda.pista ? SEGUNDOS_AUDIO : SEGUNDOS;
    Object.assign(this.ronda, { respuestas: {}, segundos, inicio: Date.now(), limite: Date.now() + segundos * 1000 });
    clearTimeout(this.reloj);
    this.reloj = setTimeout(() => this.revelar(), segundos * 1000);
    this.reloj.unref?.();
    this.pedirAudio(n);
    this.pedirAudio(n + 1);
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
    if (this.fase === 'revelar' || this.fase === 'final') v.tabla = this.tabla();
    if (this.fase === 'final') {
      const max = Math.max(...[...this.jugadores.values()].map((j) => j.extras));
      v.metiches = max ? { aciertos: max, ids: [...this.jugadores.values()].filter((j) => j.extras === max).map((j) => j.id) } : null;
    }
    return v;
  }
  vistaPantalla() {
    const v = this.base();
    if (v.ronda) Object.assign(v.ronda, { audio: this.ronda.audio || null, limite: this.ronda.limite, segundos: this.ronda.segundos });
    return v;
  }
  vistaCelular(persona) {
    const j = this.jugadores.get(persona.id), v = { ...this.base(), yo: j.id };
    if (this.fase === 'elegir') Object.assign(v, { estado: j.estado, miArtista: j.artista?.nombre || '', resultados: j.estado === 'resultados' ? j.resultados : [], error: j.error });
    if (v.ronda) v.ronda.miRespuesta = this.ronda.respuestas[j.id]?.opcion ?? null;
    return v;
  }
}

module.exports = {
  nombre: 'Gato DJ',
  descripcion: 'Busca a cualquier artista, suenan sus canciones y a ver quién las reconoce.',
  minimo: MINIMO,
  gato: 7,
  crear: () => new Partida(),
  Partida, // para las pruebas
};
