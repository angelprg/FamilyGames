const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { Partida, PRUEBAS } = require('./juego');

const nueva = (n) => { const g = new Partida(), ps = Array.from({ length: n }, (_, i) => ({ id: `j${i}`, token: 'secreto', nombre: `J${i}`, gato: i })); ps.forEach((p) => g.entra(p)); return { g, ps }; };
const avanzar = (g) => g.accionPantalla('avanzar', { paso: g.paso() });
const abrir = (g, id) => { g.pruebas[g.n] = PRUEBAS.find((p) => p.id === id); avanzar(g); g.inicio = 0; };
const marcar = (g, ps, xs) => xs.forEach((valor, i) => g.accion(ps[i], 'marca', { n: g.n, valor }));

test('cada prueba tiene su código en el celular', () => {
  const js = fs.readFileSync(path.join(__dirname, 'publico/pruebas.js'), 'utf8');
  for (const p of PRUEBAS) assert.ok(js.includes(`\n  ${p.id}(`), p.id);
});
test('medallas: más alto o más bajo según la prueba, empates comparten y sin marca no hay medalla', () => {
  const { g, ps } = nueva(5);
  abrir(g, 'amasar');
  marcar(g, ps, [50, 70, 70, 0, null]);
  assert.equal(g.fase, 'resultado');
  assert.deepEqual(ps.map((p) => g.tablero.find((x) => x.id === p.id).lugar), [3, 1, 1, null, null]);
  avanzar(g); abrir(g, 'reflejos');
  marcar(g, ps, [200, 300, 400, 0, 500]);
  assert.deepEqual(ps.map((p) => g.tablero.find((x) => x.id === p.id).lugar), [2, 3, 4, 1, 5]);
  assert.deepEqual(g.tabla().map((x) => [x.id, x.puntos]), [['j1', 4], ['j0', 3], ['j3', 3], ['j2', 3], ['j4', 0]].sort((a, b) => g.tabla().findIndex((x) => x.id === a[0]) - g.tabla().findIndex((x) => x.id === b[0])));
  assert.ok(!JSON.stringify([g.vistaPantalla(), g.vistaCelular(ps[0])]).includes('secreto'));
});
test('marcas: se validan, la primera cuenta y no se aceptan antes de tiempo', () => {
  const { g, ps } = nueva(2);
  avanzar(g);
  assert.throws(() => marcar(g, ps, [1]));
  g.inicio = 0;
  for (const mala of ['9', NaN, undefined, {}]) assert.throws(() => marcar(g, ps, [mala]));
  marcar(g, ps, [1e9]);
  assert.equal(g.marcas.j0, g.prueba.max);
  marcar(g, ps, [1]);
  assert.equal(g.marcas.j0, g.prueba.max);
  g.termina();
});
test('la pantalla siempre puede llegar al final y todos reciben la misma semilla', () => {
  const { g, ps } = nueva(3);
  for (let k = 0; k < 10; k++) { avanzar(g); assert.equal(g.vistaCelular(ps[0]).semilla, g.vistaCelular(ps[1]).semilla); avanzar(g); avanzar(g); }
  assert.equal(g.fase, 'final');
  avanzar(g);
  assert.equal(g.fase, 'intro');
});
test('si alguien no responde, la prueba se cierra sola', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const { g } = nueva(2);
  avanzar(g); t.mock.timers.tick(60000);
  assert.equal(g.fase, 'resultado');
});
