const test = require('node:test');
const assert = require('node:assert');
const { Partida } = require('./juego');
const fs = require('fs');
const os = require('os');
const path = require('path');
const TEMAS = require('./situaciones');
const { Memoria } = require('./memoria');

const nueva = (n) => {
  const g = new Partida(new Memoria()), ps = Array.from({ length: n }, (_, i) => ({ id: `j${i}`, token: 'secreto', nombre: `J${i}`, gato: i }));
  ps.forEach((p) => g.entra(p));
  return { g, ps };
};
const avanzar = (g) => g.accionPantalla('avanzar', { paso: g.paso() });
const votar = (g, ps, votos) => votos.forEach((v, i) => v !== null && g.accion(ps[i], 'votar', { n: g.n, por: `j${v}` }));

test('situaciones: 6 temas de 50, sin repetir y todas preguntan algo', () => {
  assert.deepEqual(TEMAS.map((t) => t.situaciones.length), Array(6).fill(50));
  const todas = TEMAS.flatMap((t) => t.situaciones);
  assert.equal(new Set(todas).size, 300);
  for (const s of todas) assert.ok(/\?$/.test(s) && /qui[eé]n/i.test(s) && s.length <= 120, s);
});

test('partida completa: 2 de cada tema, votos anónimos y gana a quien más señalan', () => {
  const { g, ps } = nueva(5);
  avanzar(g);
  const temas = {};
  for (let k = 0; k < 12; k++) {
    temas[g.ronda.tema.id] = (temas[g.ronda.tema.id] || 0) + 1;
    assert.throws(() => g.accion(ps[0], 'votar', { n: g.n, por: 'j0' }), /por ti/);
    assert.throws(() => g.accion(ps[0], 'votar', { n: g.n, por: 'x' }));
    votar(g, ps, [1, 0, 1, 1]);
    assert.equal(g.fase, 'votar');
    const v = JSON.stringify([g.vistaPantalla(), g.vistaCelular(ps[4])]);
    assert.ok(!v.includes('"cuenta"') && !v.includes('secreto'));
    votar(g, ps, [null, null, null, null, 2]);
    assert.equal(g.fase, 'revelar');
    assert.deepEqual(g.vistaPantalla().ronda.senalados, ['j1']);
    avanzar(g);
  }
  assert.deepEqual(Object.values(temas), Array(6).fill(2));
  assert.equal(g.fase, 'final');
  const t = g.vistaPantalla().tabla;
  assert.deepEqual([t[0].id, t[0].puntos, t[0].votos], ['j1', 12, 36]);
  assert.equal(t.at(-1).titulo, 'Gato invisible');
  avanzar(g);
  assert.equal(g.jugadores.get('j1').puntos, 0);
});

test('empates: todos suman, salvo si hubo un voto para cada quien', () => {
  const { g, ps } = nueva(4);
  avanzar(g);
  votar(g, ps, [1, 0, 1, 0]);
  assert.deepEqual([...g.ronda.senalados].sort(), ['j0', 'j1']);
  avanzar(g);
  votar(g, ps, [1, 2, 3, 0]);
  assert.deepEqual(g.ronda.senalados, []);
  assert.deepEqual([...g.jugadores.values()].map((j) => j.puntos), [1, 1, 0, 0]);
});

test('sin votos también avanza, y quien llega tarde vota y puede ser señalado', () => {
  const { g, ps } = nueva(3);
  avanzar(g); avanzar(g);
  assert.deepEqual(g.vistaPantalla().ronda.cuenta, []);
  avanzar(g);
  g.entra({ id: 'j3', nombre: 'Tarde', gato: 0 });
  votar(g, ps, [3, 3, 3]);
  assert.equal(g.fase, 'votar');
  g.accion({ id: 'j3' }, 'votar', { n: g.n, por: 'j0' });
  assert.deepEqual(g.ronda.senalados, ['j3']);
});

test('se acaba el tiempo: se revela solo', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const { g, ps } = nueva(3);
  avanzar(g);
  votar(g, ps, [1]);
  t.mock.timers.tick(20000);
  assert.equal(g.fase, 'revelar');
  assert.deepEqual(g.ronda.senalados, ['j1']);
});

test('25 partidas sin repetir, aunque se reinicie el servidor; luego vuelven las más viejas', () => {
  const archivo = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'gato-')), 'usadas.json'), vistas = [];
  for (let k = 0; k < 40; k++) {
    const g = new Partida(new Memoria(archivo)); // como si se reiniciara
    avanzar(g);
    while (g.fase !== 'final') { if (g.fase === 'votar') vistas.push(g.ronda.texto); avanzar(g); }
  }
  assert.equal(new Set(vistas.slice(0, 300)).size, 300);
  for (let k = 300; k < vistas.length; k++) assert.ok(!vistas.slice(k - 120, k).includes(vistas[k]), 'volvió muy pronto');
  fs.writeFileSync(archivo, 'dañado');
  assert.deepEqual(new Memoria(archivo).usadas, []);
});
