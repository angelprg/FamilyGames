// Todo lo que hace pareja la competencia: quién cocina con quién y qué botones toca.
const { revolver } = require('../../base/util');

const VERBOS = ['Pica', 'Hornea', 'Fríe', 'Lava', 'Revuelve', 'Congela', 'Lame', 'Huele', 'Abraza', 'Persigue'];
const COSAS = [['el atún', '🐟'], ['el pollo', '🍗'], ['el queso', '🧀'], ['el camarón', '🍤'], ['la leche', '🥛'], ['la zanahoria', '🥕'], ['el huevo', '🥚'],
  ['el arroz', '🍚'], ['el pan', '🍞'], ['el elote', '🌽'], ['el chile', '🌶️'], ['el aguacate', '🥑'], ['la galleta', '🍪'], ['la papa', '🥔']];

// Con impares descansa una persona distinta en cada ronda, así que los equipos siempre son iguales.
// Regresa [{ equipos: [[ids], [ids]], fuera: [ids] }], repitiendo compañeros lo menos posible.
function planear(ids) {
  const n = ids.length, impar = n % 2, total = impar ? n : n === 4 ? 3 : 5, mitad = (n - impar) / 2;
  let mejor = null, costo = Infinity;
  for (let k = 0; k < 2000; k++) {
    const orden = revolver(ids), juntos = {}, rondas = [];
    let c = 0;
    for (let r = 0; r < total; r++) {
      const fuera = impar ? [orden[r]] : [], x = revolver(ids.filter((id) => !fuera.includes(id)));
      const equipos = [x.slice(0, mitad), x.slice(mitad)];
      for (const e of equipos) for (const a of e) for (const b of e) if (a < b) c += (juntos[a + b] = (juntos[a + b] || 0) + 1) ** 2;
      rondas.push({ equipos, fuera });
    }
    if (c < costo) { costo = c; mejor = rondas; }
  }
  return mejor;
}

// Las dos cocinas reciben botones distintos pero con los mismos parecidos entre sí: cada botón de una
// es el "espejo" del de la otra (mismo salto de verbo y de cosa). Regresa [equipo][cocinero][botones].
function repartir(cocineros, porCabeza) {
  const V = VERBOS.length / 2, C = COSAS.length / 2, pares = [];
  for (let v = 0; v < V; v++) for (let c = 0; c < COSAS.length; c++) pares.push(revolver([[v, c], [v + V, (c + C) % COSAS.length]]));
  const boton = ([v, c]) => ({ id: `${v}-${c}`, texto: `${VERBOS[v]} ${COSAS[c][0]}`, dibujo: COSAS[c][1] });
  const elegidos = revolver(pares).slice(0, cocineros * porCabeza);
  return [0, 1].map((e) => Array.from({ length: cocineros }, (_, j) => elegidos.slice(j * porCabeza, (j + 1) * porCabeza).map((p) => boton(p[e]))));
}
module.exports = { planear, repartir };
