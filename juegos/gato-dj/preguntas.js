// Arma preguntas de opción múltiple con los datos en línea de un artista.
const { revolver } = require('../../base/util');

const hacer = (clave, texto, buena, malas, extra) => {
  const opciones = revolver([buena, ...malas]);
  return { clave, texto, opciones, correcta: opciones.indexOf(buena), ...extra };
};

// Cada tipo regresa una pregunta nueva o null si no hay datos suficientes.
const TIPOS = {
  audio({ canciones }, libre) {
    // Vienen de más a menos escuchada: suenan las 50 primeras, que un fan sí conoce.
    const c = revolver(canciones.slice(0, 50)).find((x) => x.pista && libre(`c:${x.k}`));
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

// Regresa la primera pregunta que se pueda armar, en el orden de `tipos`, o null.
// fan: { artista: { nombre, deezer }, datos }; usadas: Set para no repetir; otros: los demás fans con datos.
function generar(tipos, fan, usadas, otros) {
  const ajenos = otros.filter((x) => x.artista.deezer !== fan.artista.deezer).map((x) => ({ nombre: x.artista.nombre, datos: x.datos }));
  for (const t of tipos) {
    const p = TIPOS[t](fan.datos, (k) => !usadas.has(k), ajenos, fan.artista.deezer);
    if (!p) continue;
    usadas.add(p.clave);
    return { ...p, texto: typeof p.texto === 'function' ? p.texto(fan.artista.nombre) : p.texto };
  }
  return null;
}
const alcanza = (datos) => datos.canciones.filter((c) => c.pista).length >= 12;
module.exports = { generar, alcanza };
