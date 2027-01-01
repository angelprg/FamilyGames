// Fuente falsa para las pruebas, con la forma de las respuestas de Deezer y MusicBrainz.
const { limpiar } = require('./musica');
const ARTISTAS = ['Los Michis', 'Gata Cattana Jr', 'The Purrfect', 'Miau Miau'];
module.exports = {
  buscar: async (t) => ARTISTAS.map((nombre, i) => ({ id: i + 1, nombre, detalle: '9 fans' })).filter((a) => a.nombre.toLowerCase().includes(t.toLowerCase())),
  cargar: async ({ id }) => {
    const grupos = [], pistas = [];
    for (let d = 0; d < 6; d++) {
      const title = `Disco ${id}${'ABCDEF'[d]}`;
      grupos.push({ title, 'primary-type': 'Album', 'secondary-types': [], 'first-release-date': `${1995 + d * 3}-05-01` });
      for (let c = 0; c < 8; c++) pistas.push({ id: id * 100 + d * 10 + c, title: `Canción ${id}-${d}${c} (Remastered)`, rank: 1000 * (d * 8 + c + 1), preview: 'x', artist: { id }, album: { title: `${title} (Deluxe)` } });
    }
    return limpiar(id, pistas, grupos, grupos);
  },
  audio: async (pista) => `/falso-${pista}.mp3`,
};
