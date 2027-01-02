// Arma un caso nuevo que siempre se puede resolver.
// La lógica: a la hora del robo el culpable estaba A SOLAS en el lugar del robo. Entre quienes estaban a solas
// a esa hora, es la única persona que tiene las tres señas. Quien tenía compañía queda libre de sospecha.
const { revolver } = require('../../base/util');

const HORAS = ['7:00', '8:00', '9:00'];
// El primer lugar es donde se cometió el robo.
const ESCENAS = [
  { titulo: 'La cena de la abuela', robo: 'Desapareció el atún premium que la abuela guardaba para la cena.', lugares: ['Cocina', 'Sala', 'Jardín', 'Azotea', 'Biblioteca', 'Cochera', 'Lavandería'] },
  { titulo: 'El crucero Miau del Mar', robo: 'Desapareció el atún gigante del buffet del capitán.', lugares: ['Buffet', 'Alberca', 'Cubierta', 'Camarote', 'Cine', 'Gimnasio', 'Cuarto de máquinas'] },
  { titulo: 'Noche en el museo', robo: 'Alguien se comió el atún egipcio de tres mil años. Sabía raro, pero se lo acabó.', lugares: ['Sala egipcia', 'Dinosaurios', 'Tienda', 'Cafetería', 'Armaduras', 'Bodega', 'Patio'] },
  { titulo: 'La boda de los Bigotes', robo: 'El pastel de bodas era de atún. Era.', lugares: ['Carpa del pastel', 'Pista de baile', 'Capilla', 'Fuente', 'Estacionamiento', 'Mesa de dulces', 'Terraza'] },
  { titulo: 'Campamento Garra', robo: 'Se robaron la última lata de atún y faltan tres días de campamento.', lugares: ['Tienda de víveres', 'Fogata', 'Lago', 'Cabaña', 'Muelle', 'Mirador', 'Cancha'] },
  { titulo: 'Estación espacial Gato-9', robo: 'Desapareció el único atún con gravedad del sistema solar.', lugares: ['Despensa', 'Puente de mando', 'Invernadero', 'Laboratorio', 'Dormitorios', 'Hangar', 'Observatorio'] },
  { titulo: 'El castillo del conde Miáucula', robo: 'El conde despertó con hambre y su atún ya no estaba.', lugares: ['Comedor', 'Torre', 'Cripta', 'Salón de baile', 'Calabozo', 'Establo', 'Puente levadizo'] },
  { titulo: 'La gran final', robo: 'Se comieron el atún de la suerte del equipo justo antes del partido.', lugares: ['Vestidor', 'Cancha', 'Gradas', 'Palco', 'Taquilla', 'Enfermería', 'Puesto de tortas'] },
];
const SENAS = [
  { nombre: 'Collar', valores: ['rojo', 'azul'], pista: (v) => `Había un hilo de collar ${v}: quien robó lleva collar ${v}.` },
  { nombre: 'Cola', valores: ['esponjada', 'lisa'], pista: (v) => `Se vio la sombra de una cola ${v}: quien robó tiene la cola ${v}.` },
  { nombre: 'Patas', valores: ['con botitas', 'descalzas'], pista: (v) => `Por las huellas en el piso, quien robó traía las patas ${v}.` },
];

// Cada dato lo recibe más de una persona, y al menos una inocente, para que una mentira se pueda cachar.
function repartirPistas(ids, culpable) {
  const n = ids.length, llenar = (xs, cuantos) => Array.from({ length: cuantos }, (_, i) => xs[i % xs.length]);
  for (;;) {
    const s = revolver([0, 1, 2]), horas = n >= 6 ? 3 : 2;
    const primera = revolver(llenar(s, n)), segunda = revolver([...Array(horas).fill(3), ...llenar([s[1], s[2], s[0]], n - horas)]);
    const inocentes = new Set(ids.flatMap((id, i) => (id === culpable ? [] : [primera[i], segunda[i]])));
    const veces = [0, 1, 2, 3].map((p) => [...primera, ...segunda].filter((x) => x === p).length);
    if (inocentes.size === 4 && veces.every((x) => x > 1) && primera.every((p, i) => p !== segunda[i])) return Object.fromEntries(ids.map((id, i) => [id, [primera[i], segunda[i]]]));
  }
}

function crearCaso(ids, escena = revolver(ESCENAS)[0]) {
  const [culpable, ...inocentes] = revolver(ids);
  const cuantosSolos = Math.min(2, inocentes.length - 2);
  const solos = inocentes.slice(0, cuantosSolos), resto = inocentes.slice(cuantosSolos);
  const grupos = Array.from({ length: Math.min(3, Math.floor(resto.length / 2)) }, () => []);
  resto.forEach((id, i) => grupos[i % grupos.length].push(id));

  // Señas: resto[0] es idéntico al culpable, pero tiene coartada. Quienes estaban a solas fallan en una sola seña.
  const moneda = () => Math.floor(Math.random() * 2), orden = revolver([0, 1, 2]), senas = {};
  for (const id of ids) senas[id] = [moneda(), moneda(), moneda()];
  senas[resto[0]] = [...senas[culpable]];
  solos.forEach((id, i) => { senas[id] = senas[culpable].map((v, k) => (k === orden[i] ? 1 - v : v)); });

  const hora = Math.floor(Math.random() * HORAS.length), ruta = Object.fromEntries(ids.map((id) => [id, HORAS.map(() => Math.floor(Math.random() * 7))]));
  const libres = revolver([1, 2, 3, 4, 5, 6]);
  ruta[culpable][hora] = 0;
  for (const g of [...solos.map((id) => [id]), ...grupos]) { const l = libres.pop(); for (const id of g) ruta[id][hora] = l; }
  return { escena, ids: [...ids], culpable, hora, senas, ruta, coartada: libres[0], pistas: repartirPistas(ids, culpable) };
}
const cuantos = (c, lugar, hora) => c.ids.filter((id) => c.ruta[id][hora] === lugar).length;
const textoPista = (c, p) => (p === 3 ? `Alguien oyó abrir la lata: el robo fue a las ${HORAS[c.hora]}.` : SENAS[p].pista(SENAS[p].valores[c.senas[c.culpable][p]]));
module.exports = { HORAS, ESCENAS, SENAS, crearCaso, cuantos, textoPista };
