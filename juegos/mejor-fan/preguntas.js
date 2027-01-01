// Arma preguntas de opción múltiple con los datos de un artista.
const { revolver } = require('../../base/util');

const hacer = (clave, texto, buena, malas, extra) => {
  const opciones = revolver([buena, ...malas]);
  return { clave, texto, opciones, correcta: opciones.indexOf(buena), ...extra };
};

// Cada tipo regresa una pregunta nueva o null si no hay datos suficientes.
const TIPOS = {
  audio({ canciones }, libre) {
    const c = revolver(canciones).find((x) => x.pista && libre(`c:${x.k}`));
    const malas = c && revolver(canciones.filter((x) => x !== c)).slice(0, 3);
    return malas?.length === 3 ? hacer(`c:${c.k}`, '¿Qué canción está sonando?', c.titulo, malas.map((x) => x.titulo), { pista: c.pista }) : null;
  },
  disco({ canciones, discos }, libre) {
    for (const c of revolver(canciones)) {
      if (c.discos.length !== 1 || !libre(`c:${c.k}`)) continue;
      const d = discos.find((x) => x.k === c.discos[0]);
      if (!d || d.k.includes(c.k) || c.k.includes(d.k)) continue; // el título delata
      const malas = revolver(discos.filter((x) => x !== d)).slice(0, 3);
      if (malas.length === 3) return hacer(`c:${c.k}`, `¿En qué disco viene “${c.titulo}”?`, d.titulo, malas.map((x) => x.titulo));
    }
    return null;
  },
  primero({ discos }, libre) {
    for (const d of revolver(discos)) {
      if (!libre(`p:${d.k}`)) continue;
      const malas = revolver(discos.filter((x) => x.anio > d.anio)).slice(0, 3);
      if (malas.length === 3) return hacer(`p:${d.k}`, '¿Cuál de estos discos salió primero?', d.titulo, malas.map((x) => x.titulo), { nota: `Salió en ${d.anio}` });
    }
    return null;
  },
  intruso({ canciones }, libre, otros, yo) {
    const propias = new Set(canciones.map((c) => c.k));
    const ajena = revolver(otros.flatMap((o) => o.datos.canciones.filter((c) => !c.con.includes(yo)).map((c) => ({ ...c, de: o.nombre })))).find((c) => !propias.has(c.k) && libre(`i:${c.k}`));
    const malas = revolver(canciones).slice(0, 3);
    return ajena && malas.length === 3 ? hacer(`i:${ajena.k}`, (nombre) => `¿Cuál de estas canciones NO es de ${nombre}?`, ajena.titulo, malas.map((x) => x.titulo), { nota: `Es de ${ajena.de}` }) : null;
  },
  popular({ canciones }, libre) {
    // La buena debe ganar con claridad para que no sea volado.
    for (const c of revolver(canciones)) {
      if (!libre(`r:${c.k}`)) continue;
      const malas = revolver(canciones.filter((x) => x.rango < c.rango * 0.85)).slice(0, 3);
      if (malas.length === 3) return hacer(`r:${c.k}`, '¿Cuál de estas es la más escuchada en Deezer?', c.titulo, malas.map((x) => x.titulo));
    }
    return null;
  },
  anio({ discos }, libre) {
    const d = revolver(discos).find((x) => libre(`a:${x.k}`));
    if (!d) return null;
    const tope = new Date().getUTCFullYear();
    const malas = revolver([-9, -6, -4, -2, 2, 4, 6, 9].map((n) => d.anio + n).filter((a) => a <= tope)).slice(0, 3);
    return hacer(`a:${d.k}`, `¿En qué año salió el disco “${d.titulo}”?`, String(d.anio), malas.map(String));
  },
};
const ORDEN = ['audio', 'disco', 'primero', 'intruso', 'anio'];

// fans: [{ id, artista: { id, nombre }, datos }]. Todos reciben los mismos tipos, en el mismo orden, mientras haya datos.
function armar(fans) {
  const usadas = new Map(); // por artista, para que dos fans del mismo no repitan pregunta
  const rondas = [];
  for (const tipo of ORDEN) {
    for (const f of revolver(fans)) {
      if (!usadas.has(f.artista.id)) usadas.set(f.artista.id, new Set());
      const u = usadas.get(f.artista.id);
      const otros = fans.filter((x) => x.artista.id !== f.artista.id).map((x) => ({ nombre: x.artista.nombre, datos: x.datos }));
      let p = null;
      for (const t of [tipo, 'popular', 'audio', 'disco', 'intruso']) if ((p = TIPOS[t](f.datos, (k) => !u.has(k), otros, f.artista.id))) break;
      if (!p) return null;
      u.add(p.clave);
      rondas.push({ ...p, texto: typeof p.texto === 'function' ? p.texto(f.artista.nombre) : p.texto, fan: f.id });
    }
  }
  return rondas;
}
const alcanza = (datos) => datos.canciones.filter((c) => c.pista).length >= 12;
module.exports = { armar, alcanza, POR_JUGADOR: ORDEN.length };
