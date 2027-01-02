const test = require('node:test');
const assert = require('node:assert');
const { crearCaso, cuantos, ESCENAS } = require('./caso');
const { Partida } = require('./juego');

const nueva = (n) => { const g = new Partida(), ps = Array.from({ length: n }, (_, i) => ({ id: `j${i}`, token: 'secreto', nombre: `J${i}`, gato: i })); ps.forEach((p) => g.entra(p)); g.vistaPantalla(); return { g, ps }; };
const avanzar = (g) => g.accionPantalla('avanzar', { paso: g.paso() });

test('todo caso tiene una sola solución y el culpable no es obvio', () => {
  for (let n = 4; n <= 12; n++) for (let k = 0; k < 300; k++) {
    const ids = Array.from({ length: n }, (_, i) => `x${i}`), c = crearCaso(ids), iguales = (id) => c.senas[id].every((v, s) => v === c.senas[c.culpable][s]);
    const solos = ids.filter((id) => cuantos(c, c.ruta[id][c.hora], c.hora) === 1);
    assert.deepEqual(solos.filter(iguales), [c.culpable]);
    assert.ok(solos.length >= 2, 'más de alguien sin coartada');
    assert.ok(ids.filter(iguales).length >= 2, 'más de alguien con las mismas señas');
    assert.deepEqual(ids.filter((id) => c.ruta[id][c.hora] === 0), [c.culpable]);
    assert.ok(c.coartada > 0 && cuantos(c, c.coartada, c.hora) === 0);
    for (const p of [0, 1, 2, 3]) {
      assert.ok(ids.some((id) => id !== c.culpable && c.pistas[id].includes(p)), 'cada dato lo sabe un inocente');
      assert.ok(ids.filter((id) => c.pistas[id].includes(p)).length >= 2);
    }
  }
  for (const e of ESCENAS) assert.equal(new Set(e.lugares).size, 7);
});
test('partida completa con 5: secretos privados, investigación y puntos', () => {
  const { g, ps } = nueva(5);
  avanzar(g);
  const malo = g.caso.culpable, buenos = ps.filter((p) => p.id !== malo);
  for (const p of ps) { const v = g.vistaCelular(p); assert.equal(v.secreto.culpable, p.id === malo); assert.equal(v.secreto.pistas.length, 1); if (p.id !== malo) assert.ok(!('coartada' in v.secreto)); }
  const v = JSON.stringify([g.vistaPantalla(), g.vistaCelular(buenos[0])]);
  assert.ok(!v.includes('"culpable":true') && !v.includes('"token"') && !v.includes('solucion'));
  for (const r of [1, 2]) {
    avanzar(g);
    assert.equal(g.fase, 'investigar');
    assert.throws(() => g.accion(ps[0], 'investigar', { ronda: r, lugar: 9, hora: 0 }));
    ps.forEach((p) => g.accion(p, 'investigar', { ronda: r, lugar: 0, hora: g.caso.hora }));
    assert.equal(g.ronda, r + 1);
  }
  assert.match(g.vistaCelular(ps[0]).secreto.hallazgos[0], /hubo 1 gato/);
  assert.equal(g.vistaCelular(ps[0]).secreto.pistas.length, 2);
  avanzar(g);
  assert.throws(() => g.accion(ps[0], 'acusar', { a: ps[0].id }));
  buenos.forEach((p, i) => g.accion(p, 'acusar', { a: i < 3 ? malo : buenos[0].id }));
  g.accion({ id: malo }, 'acusar', { a: buenos[1].id });
  assert.equal(g.fase, 'solucion');
  assert.ok(g.solucion.atrapado);
  assert.deepEqual([...buenos.map((p) => g.ganados[p.id]), g.ganados[malo]], [3, 3, 3, 1, 1]);
  avanzar(g);
  assert.equal(g.fase, 'intro');
  assert.equal(g.vistaPantalla().caso, 2);
});
test('sin votos escapa; quien llega tarde mira y entra al siguiente caso', () => {
  const { g } = nueva(4);
  avanzar(g);
  g.entra({ id: 'tarde', nombre: 'Tarde', gato: 0 });
  assert.equal(g.vistaCelular({ id: 'tarde' }).juega, false);
  assert.throws(() => g.accion({ id: 'tarde' }, 'acusar', { a: 'j0' }));
  for (let k = 0; g.fase !== 'solucion'; k++) { assert.ok(k < 9); avanzar(g); }
  assert.equal(g.solucion.atrapado, false);
  assert.equal(g.ganados[g.caso.culpable], 5);
  avanzar(g);
  assert.ok(g.caso.ids.includes('tarde'));
});
