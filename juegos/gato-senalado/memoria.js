// Recuerda qué situaciones ya salieron, aunque se reinicie el servidor. Borra usadas.json para empezar de cero.
const fs = require('fs');
const { revolver } = require('../../base/util');

class Memoria {
  constructor(archivo = null) {
    this.archivo = archivo;
    this.usadas = []; // de la más vieja a la más reciente
    try { const x = JSON.parse(fs.readFileSync(archivo, 'utf8')); if (Array.isArray(x)) this.usadas = x; } catch {} // aún no existe o está dañado
  }
  // Primero las que nunca han salido; si no alcanzan, vuelven las que salieron hace más tiempo.
  elegir(todas, cuantas) {
    const nuevas = revolver(todas.filter((s) => !this.usadas.includes(s))).slice(0, cuantas);
    if (nuevas.length === cuantas) return nuevas;
    const viejas = this.usadas.filter((s) => todas.includes(s)).slice(0, Math.ceil(todas.length / 2));
    return [...nuevas, ...revolver(viejas).slice(0, cuantas - nuevas.length)];
  }
  anotar(s) {
    this.usadas = [...this.usadas.filter((x) => x !== s), s];
    if (this.archivo) try { fs.writeFileSync(this.archivo, JSON.stringify(this.usadas)); } catch (e) { console.error('  No pude guardar qué situaciones ya salieron:', e.message); }
  }
}
module.exports = { Memoria };
