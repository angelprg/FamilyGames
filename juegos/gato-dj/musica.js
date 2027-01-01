// Datos de artistas, gratis y sin clave. El resto del juego solo conoce buscar(), cargar() y audio().
// - Deezer: artistas, sus 100 canciones más populares y fragmentos de 30 segundos.
// - MusicBrainz: discos de estudio con su fecha original. Las de Deezer suelen ser de reediciones.
const { ErrorJuego, normal } = require('../../base/util');
const DEEZER = 'https://api.deezer.com';
const MUSICBRAINZ = 'https://musicbrainz.org/ws/2';

const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms));
const cache = new Map();
const recordar = (clave, hacer) => {
  if (!cache.has(clave)) { const p = hacer(); cache.set(clave, p); p.catch(() => cache.delete(clave)); }
  return cache.get(clave);
};

async function deezer(ruta) {
  for (let intento = 0; ; intento++) {
    let d = null;
    try { d = await (await fetch(DEEZER + ruta, { signal: AbortSignal.timeout(10000) })).json(); } catch { /* sin red: abajo se reintenta */ }
    if (d && !d.error) return d;
    if (intento === 2) throw new ErrorJuego(d ? 'El catálogo de música está saturado. Espera unos segundos e intenta otra vez' : 'La compu no pudo conectarse al catálogo de música. Revisa su internet');
    await dormir(d ? 3000 : 800);
  }
}

// MusicBrainz pide máximo una consulta por segundo y a ratos rechaza: van en fila, y la que falla se vuelve a formar.
let fila = Promise.resolve();
async function musicbrainz(ruta) {
  for (let intento = 1; ; intento++) {
    const turno = fila.then(async () => {
      try { return await fetch(MUSICBRAINZ + ruta, { headers: { 'user-agent': 'Gatoteca/1.0', accept: 'application/json' }, signal: AbortSignal.timeout(10000) }); } finally { await dormir(1100); }
    });
    fila = turno.catch(() => {});
    const r = await turno.catch((e) => ({ status: e.message }));
    if (r.ok) return r.json();
    if (intento === 10) throw new Error(`MusicBrainz respondió ${r.status}`);
    await dormir(1000);
  }
}

// "OK Computer (Deluxe Edition) [Remastered]" -> "OK Computer"
const corto = (s) => s.replace(/\s*[([].*?[)\]]/g, '').replace(/\s+-\s+(single|ep|remaster.*|deluxe.*|\d{4}.*|live.*|en vivo.*)$/i, '').trim() || s;
const clave = (s) => normal(corto(s));
const RARO = /\b(live|en vivo|en directo|unplugged|karaoke|instrumental|remix(es|ed)?|demos?|commentary|acoustic|ac[uú]stic[oa]|interview|interlude|skit)\b/i;

async function buscar(texto) {
  const r = await recordar(`b:${normal(texto)}`, () => deezer(`/search/artist?limit=10&q=${encodeURIComponent(texto)}`));
  return r.data.filter((a) => a.nb_fan >= 100).slice(0, 5).map((a) => ({ id: a.id, nombre: a.name, detalle: `${a.nb_fan.toLocaleString('es-MX')} fans` }));
}

// Regresa en cuanto hay canciones. Los discos llegan después al mismo objeto; mientras, `revisando` es true.
const cargar = ({ id, nombre }) => recordar(`c:${id}`, async () => {
  const [pistas, albumes] = await Promise.all([deezer(`/artist/${id}/top?limit=100`), deezer(`/artist/${id}/albums?limit=200`)]);
  const datos = { ...limpiar(id, pistas.data, albumes.data, []), revisando: true };
  estudio(nombre)
    .then((grupos) => Object.assign(datos, limpiar(id, pistas.data, albumes.data, grupos)))
    .catch((e) => { console.error(`  Sin datos de discos de ${nombre}:`, e.message); cache.delete(`c:${id}`); })
    .finally(() => { datos.revisando = false; });
  return datos;
});

async function estudio(nombre) {
  const q = `artist:"${nombre.replace(/["\\]/g, ' ')}" AND primarytype:album AND status:official AND NOT secondarytype:*`;
  const r = await musicbrainz(`/release-group?fmt=json&limit=100&query=${encodeURIComponent(q)}`);
  // Puede haber varios artistas con ese nombre: nos quedamos con el que tiene más discos.
  const porArtista = new Map();
  for (const g of r['release-groups']) {
    const a = g['artist-credit']?.[0]?.artist;
    if (!a || normal(a.name) !== normal(nombre)) continue;
    porArtista.set(a.id, [...(porArtista.get(a.id) || []), g]);
  }
  return [...porArtista.values()].sort((x, y) => y.length - x.length)[0] || [];
}

function limpiar(id, pistas, albumes, grupos) {
  const discos = new Map();
  for (const g of grupos) {
    const anio = Number((g['first-release-date'] || '').slice(0, 4)), k = clave(g.title);
    if (g['primary-type'] !== 'Album' || g['secondary-types']?.length || !anio || RARO.test(g.title)) continue;
    if (!discos.has(k) || anio < discos.get(k).anio) discos.set(k, { k, titulo: corto(g.title), anio });
  }
  // Si casi ningún disco coincide, MusicBrainz habla de otro artista con el mismo nombre.
  const enDeezer = new Set(albumes.map((a) => clave(a.title)));
  if ([...discos.keys()].filter((k) => enDeezer.has(k)).length < 2) discos.clear();

  const canciones = new Map();
  for (const p of pistas) {
    if (p.artist.id !== id || RARO.test(p.title)) continue;
    const titulo = corto(p.title_short || p.title), k = normal(titulo), disco = clave(p.album.title);
    if (!canciones.has(k)) canciones.set(k, { k, titulo, pista: p.preview ? p.id : null, rango: p.rank, con: (p.contributors || []).map((x) => x.id), discos: [] });
    const c = canciones.get(k);
    if (discos.has(disco) && !c.discos.includes(disco)) c.discos.push(disco);
  }
  return { canciones: [...canciones.values()], discos: [...discos.values()] };
}

// Las direcciones de audio de Deezer caducan en minutos: se piden justo antes de tocarlas.
const audio = async (pista) => (await deezer(`/track/${pista}`)).preview || null;

module.exports = { buscar, cargar, audio, limpiar };
