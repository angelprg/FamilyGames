const test = require('node:test');
const assert = require('node:assert');
const { Partida } = require('./juego');
const { planear, repartir } = require('./reparto');

const nueva = (n) => {
  const g = new Partida(), ps = Array.from({ length: n }, (_, i) => ({ id: `j${i}`, token: 'secreto', nombre: `J${i}`, gato: i }));
  ps.forEach((p) => g.entra(p));
  g.vistaPantalla();
  return { g, ps };
};
const avanzar = (g) => g.accionPantalla('avanzar', { paso: g.paso() });
const abrir = (g) => { avanzar(g); g.inicio = Date.now() - 1; };
// Cumple un pedido del equipo e, como lo haría quien tiene el botón.
function cumplir(g, e) {
  const gente = [...g.cocinas[e].gente.values()], p = gente.find((x) => x.pedido).pedido;
  const quien = gente.find((x) => x.botones.some((b) => b.id === p.id));
  quien.ultimo = '';
  g.accion({ id: quien.id }, 'tocar', { id: p.id });
}

test('con 5: cada quien descansa una vez y hace pareja una vez con cada uno', () => {
  for (let k = 0; k < 20; k++) {
    const plan = planear(['a', 'b', 'c', 'd', 'e']);
    assert.equal(plan.length, 5);
    assert.equal(new Set(plan.flatMap((r) => r.fuera)).size, 5);
    const parejas = plan.flatMap((r) => r.equipos.map((e) => [...e].sort().join('')));
    assert.equal(new Set(parejas).size, 10);
  }
});

test('con cualquier número los equipos son iguales y todos juegan las mismas rondas', () => {
  for (let n = 4; n <= 12; n++) {
    const ids = Array.from({ length: n }, (_, i) => `x${String(i).padStart(2, '0')}`), plan = planear(ids);
    for (const r of plan) { assert.equal(r.equipos[0].length, r.equipos[1].length); assert.equal(r.equipos.flat().length + r.fuera.length, n); }
    assert.equal(new Set(ids.map((id) => plan.filter((r) => r.equipos.flat().includes(id)).length)).size, 1);
  }
});

test('las dos cocinas tienen botones distintos e igual de confusos', () => {
  const parecidos = (bs) => { let v = 0, c = 0; for (const a of bs) for (const b of bs) if (a !== b) { v += a.id.split('-')[0] === b.id.split('-')[0]; c += a.id.split('-')[1] === b.id.split('-')[1]; } return [v, c]; };
  for (const n of [2, 3, 6]) for (let k = 0; k < 30; k++) {
    const [a, b] = repartir(n, 6).map((e) => e.flat());
    assert.equal(new Set([...a, ...b].map((x) => x.texto)).size, n * 12);
    assert.deepEqual(parecidos(a), parecidos(b));
  }
});

test('partida completa de 5', () => {
  const { g, ps } = nueva(5);
  for (let r = 0; r < 5; r++) {
    assert.equal(g.fase, 'equipos');
    abrir(g);
    for (const e of [0, 1]) for (const c of g.cocinas[e].gente.values()) assert.ok(!c.botones.some((b) => b.id === c.pedido.id), 'el botón es de alguien más');
    assert.equal(g.total, 24);
    const gana = r % 2, j0 = g.cocinas[gana];
    cumplir(g, 1 - gana);
    while (g.fase === 'cocina') cumplir(g, gana);
    assert.equal(j0.hechos, 24);
    assert.equal(g.ganador, gana);
    for (const p of ps) assert.ok(!JSON.stringify(g.vistaCelular(p)).includes('secreto'));
    avanzar(g);
  }
  assert.equal(g.fase, 'final');
  const t = g.vistaPantalla().tabla;
  assert.equal(t.length, 5);
  assert.equal(t.reduce((s, x) => s + x.puntos, 0), 10);
  avanzar(g);
  assert.equal(g.fase, 'equipos');
  assert.deepEqual(g.puntos, {});
});

test('tocar de más quema las manos; el doble toque no castiga', () => {
  const { g } = nueva(4);
  avanzar(g);
  const c = g.cocinas[0], [a, b] = [...c.gente.values()];
  assert.throws(() => g.accion({ id: a.id }, 'tocar', { id: a.botones[0].id }), /cerrada/);
  g.inicio = Date.now() - 1;
  assert.throws(() => g.accion({ id: a.id }, 'tocar', { id: 'x' }));
  const pedido = a.pedido.id;
  g.accion({ id: b.id }, 'tocar', { id: pedido });
  g.accion({ id: b.id }, 'tocar', { id: pedido });
  assert.deepEqual([c.hechos, c.quemadas], [1, 0]);
  g.accion({ id: b.id }, 'tocar', { id: b.botones.find((x) => x.id !== pedido && x.id !== a.pedido.id).id });
  assert.equal(c.quemadas, 1);
  b.ultimo = '';
  g.accion({ id: b.id }, 'tocar', { id: a.pedido.id });
  assert.equal(c.hechos, 1, 'con las manos quemadas no cuenta');
  g.termina();
});

test('travesuras: solo quien descansa, con recarga, y a las dos cocinas', () => {
  const { g } = nueva(5);
  abrir(g);
  const t = g.ronda.fuera[0], c = g.ronda.equipos[0][0];
  assert.throws(() => g.accion({ id: c }, 'travesura', { cual: 'apagon' }));
  assert.throws(() => g.accion({ id: t }, 'travesura', { cual: 'bomba' }));
  g.accion({ id: t }, 'travesura', { cual: 'apagon' });
  assert.equal(g.broma.n, 0, 'aún recargando');
  g.recarga = 0;
  g.accion({ id: t }, 'travesura', { cual: 'apagon' });
  g.accion({ id: t }, 'travesura', { cual: 'huellas' });
  for (const e of [0, 1]) assert.deepEqual(g.vistaCelular({ id: g.ronda.equipos[e][0] }).broma, { n: 1, tipo: 'apagon' });
  g.termina();
});

test('quien llega tarde es travieso y entra en la siguiente partida; la pantalla siempre avanza', () => {
  const { g } = nueva(4);
  abrir(g);
  g.entra({ id: 'tarde', nombre: 'Tarde', gato: 0 });
  assert.equal(g.vistaCelular({ id: 'tarde' }).equipo, -1);
  while (g.fase !== 'final') avanzar(g);
  assert.equal(g.ganador, null);
  assert.equal(g.vistaCelular({ id: 'tarde' }).tabla.length, 4);
  avanzar(g);
  assert.equal(g.plan.length, 5);
});
