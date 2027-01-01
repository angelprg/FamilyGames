// Plantilla mínima: todos votan y se muestra el resultado. Copia esta carpeta para empezar un juego.
const { ErrorJuego } = require('../../base/util');

class Partida {
  constructor() { this.votos = {}; this.cerrado = false; }

  // Se llama por cada jugador al empezar, y por cada quien que llegue tarde.
  entra(jugador) { this.votos[jugador.id] = null; }

  // Algo que hizo un celular.
  accion(jugador, tipo, datos) {
    if (tipo !== 'votar') return;
    if (this.cerrado) throw new ErrorJuego('Ya se cerró la votación', 409);
    if (!['gatos', 'perros'].includes(datos.por)) throw new ErrorJuego('Voto inválido');
    this.votos[jugador.id] = datos.por;
  }

  // Algo que se hizo en la pantalla principal.
  accionPantalla(tipo) {
    if (tipo === 'cerrar') this.cerrado = true;
    if (tipo === 'otra') { this.cerrado = false; for (const id in this.votos) this.votos[id] = null; }
  }

  // Lo que se manda a cada lado. No incluyas secretos: cualquiera puede ver lo que llega a su celular.
  vistaPantalla() {
    const v = Object.values(this.votos);
    return { cerrado: this.cerrado, faltan: v.filter((x) => !x).length, ...(this.cerrado && { gatos: v.filter((x) => x === 'gatos').length, perros: v.filter((x) => x === 'perros').length }) };
  }
  vistaCelular(jugador) { return { cerrado: this.cerrado, miVoto: this.votos[jugador.id] }; }
}

module.exports = { nombre: 'Plantilla', descripcion: 'Ejemplo para programar un juego nuevo.', minimo: 2, gato: 1, crear: () => new Partida() };
