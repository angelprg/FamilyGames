// Datos de artistas desde el catálogo público de iTunes: gratis y sin clave.
// Lo demás del juego solo conoce buscar() y cargar(), así que se puede cambiar de fuente aquí.
const { ErrorJuego, normal } = require('../../base/util');
const PAIS = 'MX';
const API = 'https://itunes.apple.com';

const cache = new Map();
let cola = Promise.resolve();
const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms));

// iTunes limita las consultas por minuto: van de una en una, con reintentos y memoria.
function pedir(ruta) {
  if (!cache.has(ruta)) {
    const p = cola.then(async () => {
      for (let intento = 0; ; intento++) {
        let r;
        try { r = await fetch(API + ruta, { signal: AbortSignal.timeout(12000) }); } catch { /* sin red: abajo se reintenta */ }
        if (r?.ok) return (await r.json()).results;
        if (intento === 2) throw new ErrorJuego(r ? 'El catálogo de música está saturado. Espera un minuto e intenta otra vez' : 'La compu no pudo conectarse al catálogo de música. Revisa su internet');
        await dormir(r ? 6000 : 1000);
      }
    });
    cola = p.catch(() => {});
    cache.set(ruta, p);
    p.catch(() => cache.delete(ruta));
  }
  return cache.get(ruta);
}

async function buscar(texto) {
  const r = await pedir(`/search?term=${encodeURIComponent(texto)}&entity=musicArtist&attribute=artistTerm&limit=8&country=${PAIS}`);
  return r.filter((a) => a.artistId).map((a) => ({ id: a.artistId, nombre: a.artistName, genero: a.primaryGenreName || '' })).slice(0, 6);
}

async function cargar(id) {
  const [canciones, discos] = await Promise.all(['song', 'album'].map((e) => pedir(`/lookup?id=${id}&entity=${e}&limit=200&country=${PAIS}`)));
  return limpiar(id, canciones, discos);
}

// "OK Computer (Deluxe Edition) [Remastered]" -> "OK Computer"
const corto = (s) => s.replace(/\s*[([].*?[)\]]/g, '').replace(/\s+-\s+(single|ep|remaster.*|deluxe.*|\d{4}.*|live.*|en vivo.*)$/i, '').trim() || s;
const RARO = /\b(live|en vivo|vivo|directo|unplugged|karaoke|instrumental|remix(es|ed)?|mix|demos?|commentary|acoustic|ac[uú]stic[oa]|tribute|tributo|cover|session|sesi[oó]n|interview|intro|interlude|skit)\b/i;
const COMPILADO = /\b(greatest|hits|best of|lo mejor|[eé]xitos|antolog[ií]a|anthology|collection|colecci[oó]n|essentials?|esencial|singles|b-sides|rarities|box set|soundtrack|motion picture|banda sonora|playlist|christmas|navidad|a[nñ]os)\b/i;
const A_UN_ANIO = 400 * 864e5;

function limpiar(id, filasCanciones, filasDiscos) {
  const pistas = filasCanciones.filter((c) => c.wrapperType === 'track' && c.artistId === id && c.trackName && !RARO.test(c.trackName));
  const masVieja = new Map(); // disco -> fecha de su canción más vieja
  for (const c of pistas) {
    const k = normal(corto(c.collectionName || '')), t = Date.parse(c.releaseDate);
    if (t) masVieja.set(k, Math.min(t, masVieja.get(k) ?? Infinity));
  }
  const discos = new Map();
  for (const d of filasDiscos) {
    const n = d.collectionName || '', fecha = Date.parse(d.releaseDate);
    if (d.wrapperType !== 'collection' || d.artistId !== id || !fecha || d.trackCount < 6) continue;
    if (/ - (single|ep)$/i.test(n) || RARO.test(n) || COMPILADO.test(n)) continue;
    const titulo = corto(n), k = normal(titulo), previo = discos.get(k);
    if (!previo || fecha < previo.fecha) discos.set(k, { k, titulo, fecha, anio: new Date(fecha).getUTCFullYear() });
  }
  // Canciones mucho más viejas que su disco: es reedición o recopilación y su fecha no es de fiar.
  for (const [k, d] of discos) if (d.fecha - (masVieja.get(k) ?? d.fecha) > A_UN_ANIO) discos.delete(k);

  const canciones = new Map();
  for (const c of pistas) {
    const titulo = corto(c.trackName), k = normal(titulo), disco = normal(corto(c.collectionName || ''));
    if (!canciones.has(k)) canciones.set(k, { k, titulo, audio: null, discos: new Set() });
    const x = canciones.get(k);
    x.audio ||= c.previewUrl || null;
    if (discos.has(disco)) x.discos.add(disco);
  }
  return {
    canciones: [...canciones.values()].map((c) => ({ ...c, discos: [...c.discos] })),
    discos: [...discos.values()],
  };
}

module.exports = { buscar, cargar, limpiar };
