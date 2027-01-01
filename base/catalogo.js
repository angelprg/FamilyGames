// Encuentra los juegos: cada carpeta de juegos/ con un juego.js. Las que empiezan con _ se ignoran.
const fs = require('fs');
const path = require('path');
const CARPETA = path.join(__dirname, '..', 'juegos');

function cargar({ conPlantilla = false } = {}) {
  const juegos = new Map();
  for (const d of fs.readdirSync(CARPETA, { withFileTypes: true })) {
    if (!d.isDirectory() || !/^_?[a-z0-9-]+$/.test(d.name) || (d.name.startsWith('_') && !(conPlantilla && d.name === '_plantilla'))) continue;
    if (!fs.existsSync(path.join(CARPETA, d.name, 'juego.js'))) continue;
    try {
      const m = require(path.join(CARPETA, d.name, 'juego.js'));
      if (!m.nombre || typeof m.crear !== 'function') throw new Error('debe exportar { nombre, crear }');
      for (const f of ['celular.js', 'pantalla.js']) if (!fs.existsSync(path.join(CARPETA, d.name, 'publico', f))) throw new Error(`falta publico/${f}`);
      juegos.set(d.name, {
        id: d.name, nombre: m.nombre, descripcion: m.descripcion || '', minimo: m.minimo || 2, gato: m.gato || 0,
        estilo: fs.existsSync(path.join(CARPETA, d.name, 'publico', 'estilo.css')), crear: m.crear,
      });
    } catch (e) { console.error(`  ⚠️  El juego "${d.name}" no cargó, los demás siguen:`, e); } // un módulo roto no tumba la noche
  }
  return juegos;
}
module.exports = { cargar, CARPETA };
