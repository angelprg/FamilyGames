// La sala: quién está y qué juego corre. No sabe nada de las reglas de ningún juego.
const { randomUUID } = require('crypto');
const { ErrorJuego, normal } = require('./util');
const TOTAL_GATOS = 12; // los de public/gatos.js

class Sala {
  constructor(juegos) {
    this.juegos = juegos;
    this.jugadores = new Map(); // id -> { id, token, nombre, gato }
    this.sesion = 0;
    this.activo = null; // { id, nombre, estilo, sesion, partida }
  }

  porToken(token) {
    const j = [...this.jugadores.values()].find((x) => x.token === token);
    if (!j) throw new ErrorJuego('Vuelve a entrar', 401);
    return j;
  }
  datos(nombre, gato, yo) {
    nombre = String(nombre || '').replace(/\s+/g, ' ').trim().slice(0, 16);
    if (!nombre) throw new ErrorJuego('Escribe tu nombre');
    const otro = [...this.jugadores.values()].find((j) => j !== yo && normal(j.nombre) === normal(nombre));
    return { nombre, gato: Number.isInteger(gato) && gato >= 0 && gato < TOTAL_GATOS ? gato : 0, otro };
  }
  entrar(nombre, gato, soyYo) {
    const d = this.datos(nombre, gato);
    if (d.otro) {
      if (!soyYo) throw new ErrorJuego(`Ya hay alguien que se llama ${d.otro.nombre}`, 409);
      return d.otro;
    }
    const j = { id: randomUUID().slice(0, 8), token: randomUUID(), nombre: d.nombre, gato: d.gato };
    this.jugadores.set(j.id, j);
    this.activo?.partida.entra(j);
    return j;
  }
  editar(j, nombre, gato) {
    const d = this.datos(nombre, gato, j);
    if (d.otro) throw new ErrorJuego(`Ya hay alguien que se llama ${d.otro.nombre}`);
    j.nombre = d.nombre; j.gato = d.gato;
  }
  sacar(id) {
    if (this.activo) throw new ErrorJuego('Solo se puede sacar gente desde el menú', 409);
    this.jugadores.delete(id);
  }

  elegir(id) {
    if (this.activo) return; // doble clic
    const juego = this.juegos.get(id);
    if (!juego) throw new ErrorJuego('Ese juego no existe', 404);
    if (this.jugadores.size < juego.minimo) throw new ErrorJuego(`${juego.nombre} necesita al menos ${juego.minimo} jugadores`);
    const partida = juego.crear();
    for (const j of this.jugadores.values()) partida.entra(j);
    this.activo = { id, nombre: juego.nombre, estilo: juego.estilo, sesion: ++this.sesion, partida };
  }
  menu() {
    const p = this.activo?.partida;
    this.activo = null;
    p?.termina?.();
  }
  accion(sesion, jugador, tipo, datos) {
    if (!this.activo || this.activo.sesion !== sesion) throw new ErrorJuego('Ese juego ya terminó', 409);
    const p = this.activo.partida;
    if (jugador) p.accion(jugador, String(tipo), Object(datos)); else p.accionPantalla(String(tipo), Object(datos));
  }

  vista(yo) {
    const a = this.activo;
    return {
      jugadores: [...this.jugadores.values()].map(({ id, nombre, gato }) => ({ id, nombre, gato })),
      juego: a && { id: a.id, nombre: a.nombre, estilo: a.estilo, sesion: a.sesion, vista: yo ? a.partida.vistaCelular(yo) : a.partida.vistaPantalla() },
      ...(yo ? { yo: yo.id } : { juegos: [...this.juegos.values()].map(({ crear, estilo, ...j }) => j) }),
    };
  }
}
module.exports = { Sala };
