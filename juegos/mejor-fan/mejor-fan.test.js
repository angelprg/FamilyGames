const test = require('node:test');
const assert = require('node:assert');
const { Partida } = require('./juego');
const ARTISTAS = require('./artistas');

function lista(elecciones) {
  const g = new Partida(), ps = elecciones.map((_, i) => ({ id: `j${i}`, token: 'secreto', nombre: `J${i}`, gato: i % 12 }));
  ps.forEach((p, i) => { g.entra(p); if (elecciones[i] !== null) g.accion(p, 'elegir', { id: elecciones[i] }); });
  return { g, ps };
}
const avanzar = (g) => g.accionPantalla('avanzar', { paso: g.paso() });

test('todas las preguntas están bien escritas', () => {
  assert.equal(ARTISTAS.length, 13);
  for (const a of ARTISTAS) {
    assert.equal(a.preguntas.length, 25, a.nombre);
    assert.equal(new Set(a.preguntas.map((p) => p.texto)).size, 25, a.nombre);
    for (const p of a.preguntas) assert.ok(p.malas.length === 3 && new Set([p.buena, ...p.malas]).size === 4 && [p.buena, ...p.malas].every(Boolean), `${a.nombre}: ${p.texto}`);
  }
});

test('partida completa: gana el que más acierta, 5 preguntas por fan', () => {
  const { g, ps } = lista([0, 1, null]);
  avanzar(g);
  assert.equal(g.rondas.length, 10);
  while (g.fase !== 'final') {
    const r = g.ronda, mala = (r.correcta + 1) % 4;
    assert.equal(g.vistaCelular(ps[0]).ronda.correcta, undefined);
    assert.equal(g.vistaPantalla().ronda.correcta, undefined);
    g.accion(ps[0], 'responder', { n: g.n, opcion: r.correcta });
    g.accion(ps[1], 'responder', { n: g.n, opcion: mala });
    g.accion(ps[1], 'responder', { n: g.n, opcion: r.correcta }); // ya no cuenta
    g.accion(ps[2], 'responder', { n: g.n, opcion: mala });
    assert.equal(g.fase, 'revelar');
    avanzar(g);
  }
  const v = g.vistaPantalla();
  assert.deepEqual(v.tabla.map((x) => [x.id, x.aciertos]), [['j0', 5], ['j1', 0]]);
  assert.deepEqual(v.metiches, { aciertos: 5, ids: ['j0'] });
  assert.ok(!JSON.stringify(v).includes('secreto'));
  avanzar(g); avanzar(g);
  assert.equal(g.fase, 'pregunta');
  g.termina();
});

test('mismo artista: no se repiten preguntas en una partida ni entre partidas seguidas', () => {
  const textos = [];
  for (let k = 0; k < 2; k++) { const { g } = lista([5, 5]); avanzar(g); textos.push(...g.rondas.map((r) => r.texto)); g.termina(); }
  assert.equal(new Set(textos).size, 20);
  for (let k = 0; k < 20; k++) { const { g } = lista([5, 5, 5, 5, 5]); avanzar(g); assert.equal(new Set(g.rondas.map((r) => r.texto)).size, 25); g.termina(); }
  const { g } = lista(Array(8).fill(5)); avanzar(g); assert.equal(g.rondas.length, 40); g.termina();
});

test('se acaba el tiempo y la pantalla puede seguir sin respuestas', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { g } = lista([0, 1]);
  avanzar(g);
  t.mock.timers.tick(20000);
  assert.equal(g.fase, 'revelar');
});

test('elegir: se puede cambiar, y se necesitan dos', () => {
  const { g, ps } = lista([0, 1]);
  g.accion(ps[0], 'elegir', { id: null });
  assert.equal(g.vistaCelular(ps[0]).miArtista, '');
  assert.throws(() => avanzar(g), /al menos 2/);
  assert.throws(() => g.accion(ps[0], 'elegir', { id: 99 }));
});
