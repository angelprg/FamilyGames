// Fuente falsa para las pruebas, con la forma de las respuestas de iTunes.
const { limpiar } = require('./musica');
const ARTISTAS = ['Los Michis', 'Gata Cattana Jr', 'The Purrfect', 'Miau Miau'];
function filas(id) {
  const discos = [], canciones = [];
  for (let d = 0; d < 6; d++) {
    const fecha = `${1995 + d * 3}-05-01T07:00:00Z`, collectionName = `Disco ${id}${'ABCDEF'[d]} (Deluxe)`;
    discos.push({ wrapperType: 'collection', artistId: id, collectionName, trackCount: 10, releaseDate: fecha });
    for (let c = 0; c < 8; c++) canciones.push({ wrapperType: 'track', artistId: id, trackName: `Canción ${id}-${d}${c} (Remastered)`, collectionName, releaseDate: fecha, previewUrl: `/falso-${id}-${d}${c}.m4a` });
  }
  return { discos, canciones };
}
module.exports = {
  filas,
  buscar: async (t) => ARTISTAS.map((nombre, i) => ({ id: i + 1, nombre, genero: 'Rock' })).filter((a) => a.nombre.toLowerCase().includes(t.toLowerCase())),
  cargar: async (id) => { const f = filas(id); return limpiar(id, f.canciones, f.discos); },
};
