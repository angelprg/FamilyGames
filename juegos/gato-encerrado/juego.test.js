const test = require('node:test');
const assert = require('node:assert');
const { Juego } = require('./juego');

let serie = 0;
const meter = (g, nombre) => { const id = `j${serie++}`; g.entra({ id, nombre, gato: 0 }); return g.jugadores.get(id); };
const contestar = (g, j) => g.preguntas.forEach((p, i) => g.responder(j, i, p.tipo === 'abierta' ? `r${Math.floor(Math.random() * 6)}` : Math.floor(Math.random() * (p.tipo === 'escala' ? 101 : 4))));

test('partidas completas con grupos de distintos tamaños', () => {
  for (let k = 0; k < 400; k++) {
    const g = new Juego();
    const js = Array.from({ length: 3 + (k % 10) }, (_, i) => meter(g, `P${i}`));
    js.forEach((j) => contestar(g, j));
    const tarde = k % 3 === 0 ? meter(g, 'Tarde') : null;
    g.avanzar(g.paso());
    assert.ok(g.rondas.length >= 1 && g.rondas.length <= 12);
    while (g.fase !== 'final') {
      const r = g.ronda;
      assert.ok(r.sujetos.length >= 1 && r.sujetos.length <= js.length / 2);
      if (k % 5) for (const j of [...js, ...(tarde ? [tarde] : [])]) {
        if (g.fase === 'votar' && !g.esAutor(r, j.id)) g.votar(j, g.n, js[Math.floor(Math.random() * js.length)].id);
      }
      const v = g.vista(js[0]);
      if (g.fase === 'votar') { assert.ok(!v.ronda.sujetos); g.avanzar(g.paso()); }
      g.avanzar(g.paso());
    }
    const w = g.vista(js[0]).wrapped;
    assert.equal(Object.keys(w.personas).length, js.length);
    Object.values(w.personas).forEach((p) => assert.ok(p.titulo && p.gemelo));
    g.avanzar(g.paso());
    assert.equal(g.fase, 'cuestionario');
    assert.equal(js[0].puntos, 0);
  }
});

test('un doble clic no se brinca rondas', () => {
  const g = new Juego();
  ['a', 'b', 'c'].forEach((n) => contestar(g, meter(g, n)));
  const paso = g.paso();
  g.avanzar(paso); g.avanzar(paso);
  assert.equal(g.fase, 'votar');
});

test('puntos: acierto 100, autor 25 por cada engañado', () => {
  const g = new Juego();
  const [a, b, c, d] = ['a', 'b', 'c', 'd'].map((n) => meter(g, n));
  const ids = [a, b, c, d].map((j) => j.id);
  g.rondas = [{ tipo: 'abierta', i: 9, sujetos: [a.id], opciones: ids, votos: {} }];
  g.fase = 'votar';
  assert.throws(() => g.votar(a, 0, b.id));
  g.votar(b, 0, a.id); g.votar(c, 0, d.id); g.votar(d, 0, c.id);
  assert.equal(g.fase, 'revelar');
  assert.deepEqual([a, b, c, d].map((j) => j.puntos), [50, 100, 0, 0]);
});
