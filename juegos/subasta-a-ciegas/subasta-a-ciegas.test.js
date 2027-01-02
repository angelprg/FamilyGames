const test = require('node:test');
const assert = require('node:assert');
const { Partida, armarCajas } = require('./juego');

const nueva = (n) => { const g = new Partida(), ps = Array.from({ length: n }, (_, i) => ({ id: `j${i}`, token: 'secreto', nombre: `J${i}`, gato: i })); ps.forEach((p) => g.entra(p)); return { g, ps }; };
const avanzar = (g) => g.accionPantalla('avanzar', { paso: g.paso() });
const pujar = (g, ps, xs) => xs.forEach((cuanto, i) => g.accion(ps[i], 'pujar', { n: g.n, cuanto }));
const con = (n, real) => { const x = nueva(n); avanzar(x.g); x.g.caja.real = real; return x; };
const j = (g, i) => g.jugadores.get(`j${i}`);

test('cajas: todos huelen lo mismo y siempre hay algo bueno y algo malo entre tres opciones', () => {
  for (let n = 3; n <= 12; n++) for (let k = 0; k < 20; k++) {
    const ids = Array.from({ length: n }, (_, i) => `x${i}`), cajas = armarCajas(ids);
    assert.ok(cajas.length >= 8 && cajas.length <= 14);
    assert.equal(new Set(ids.map((id) => cajas.filter((c) => c.nariz === id).length)).size, 1);
    for (const c of cajas) {
      assert.equal(new Set(c.opciones.map((o) => o.nombre)).size, 3);
      assert.ok(c.opciones.includes(c.real) && c.opciones.some((o) => o.tipo === 'tesoro') && c.opciones.some((o) => o.tipo === 'trampa'));
    }
  }
});
test('solo quien huele sabe qué trae, y nadie ve pujas ni croquetas ajenas', () => {
  const { g, ps } = nueva(5);
  avanzar(g);
  for (const p of ps) assert.equal('olor' in g.vistaCelular(p), g.caja.nariz === p.id);
  pujar(g, ps, [37]);
  const v = g.vistaPantalla();
  assert.deepEqual(v.pujaron, ['j0']);
  assert.ok(!('caja' in v) && !('olor' in v) && !JSON.stringify(v).includes('37') && !JSON.stringify(v).includes('secreto') && !JSON.stringify(v).includes('"croquetas"'));
  g.termina();
});
test('gana la puja más alta sin repetir; solo paga quien gana', () => {
  const { g, ps } = con(4, { tipo: 'tesoro', atunes: 8 });
  assert.throws(() => pujar(g, ps, [101]));
  assert.throws(() => pujar(g, ps, [-1]));
  assert.throws(() => pujar(g, ps, [1.5]));
  pujar(g, ps, [50, 50, 20, 0]);
  assert.equal(g.fase, 'revelar');
  assert.equal(g.resultado.gana, 'j2');
  assert.deepEqual([j(g, 0).croquetas, j(g, 2).croquetas, j(g, 2).atunes], [100, 80, 8]);
  avanzar(g);
  assert.equal(j(g, 2).croquetas, 90);
  g.caja.real = { tipo: 'tesoro', atunes: 8 };
  pujar(g, ps, [5, 5, 0, 0]);
  assert.equal(g.resultado.gana, null);
});
test('efectos: doble, escudo, trampas y ataques', () => {
  const { g, ps } = con(3, { tipo: 'carta', efecto: 'doble' });
  pujar(g, ps, [1, 0, 0]); avanzar(g);
  g.caja.real = { tipo: 'tesoro', atunes: 5 }; pujar(g, ps, [1, 0, 0]); avanzar(g);
  assert.equal(j(g, 0).atunes, 10); assert.equal(j(g, 0).doble, false);
  g.caja.real = { tipo: 'carta', efecto: 'escudo' }; pujar(g, ps, [1, 0, 0]); avanzar(g);
  g.caja.real = { tipo: 'trampa', atunes: -6 }; pujar(g, ps, [1, 0, 0]); avanzar(g);
  assert.equal(j(g, 0).atunes, 10);
  g.caja.real = { tipo: 'trampa', atunes: -6 }; pujar(g, ps, [1, 0, 0]); avanzar(g);
  assert.equal(j(g, 0).atunes, 4);
  g.caja.real = { tipo: 'carta', efecto: 'robar', blanco: true }; pujar(g, ps, [0, 1, 0]);
  assert.equal(g.fase, 'blanco');
  assert.throws(() => g.accion(ps[0], 'blanco', { a: 'j1' }));
  assert.throws(() => g.accion(ps[1], 'blanco', { a: 'j1' }));
  g.accion(ps[1], 'blanco', { a: 'j0' });
  assert.deepEqual([j(g, 0).atunes, j(g, 1).atunes], [0, 4]); avanzar(g);
  g.caja.real = { tipo: 'carta', efecto: 'cambiazo', blanco: true }; pujar(g, ps, [0, 0, 100]);
  const antes = [j(g, 0).croquetas, j(g, 2).croquetas];
  g.accion(ps[2], 'blanco', { a: 'j0' });
  assert.deepEqual([j(g, 2).croquetas, j(g, 0).croquetas], antes); avanzar(g);
  g.caja.real = { tipo: 'carta', efecto: 'bola', blanco: true }; pujar(g, ps, [1, 0, 0]); avanzar(g);
  assert.ok(g.resultado.blanco && g.resultado.blanco !== 'j0', 'si no elige, va al azar');
});
test('partidas al azar: nadie queda con croquetas negativas y siempre termina', () => {
  for (let k = 0; k < 200; k++) {
    const { g, ps } = nueva(3 + (k % 5));
    for (let t = 0; g.fase !== 'final'; t++) {
      assert.ok(t < 100);
      if (g.fase === 'puja') ps.forEach((p) => g.fase === 'puja' && Math.random() < 0.9 && g.accion(p, 'pujar', { n: g.n, cuanto: Math.floor(Math.random() * (g.jugadores.get(p.id).croquetas + 1)) }));
      if (g.fase !== 'puja' || Math.random() < 1) avanzar(g);
      for (const x of g.jugadores.values()) assert.ok(x.croquetas >= 0 && Number.isInteger(x.atunes));
    }
    assert.equal(g.tabla()[0].lugar, 1);
    avanzar(g);
    assert.equal(g.fase, 'reglas');
  }
});
