// Errores que sí se le muestran a la persona. Cualquier otro sale como "Algo falló".
class ErrorJuego extends Error {
  constructor(msg, codigo = 400) { super(msg); this.codigo = codigo; }
}
const revolver = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
// Para comparar textos sin que importen acentos, mayúsculas ni signos.
const normal = (s) => String(s).toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim() || String(s).trim();
module.exports = { ErrorJuego, revolver, normal };
