const test = require('node:test');
const assert = require('node:assert');
const { Partida } = require('./juego');
const { limpiar } = require('./musica');
const { armar } = require('./preguntas');
const falsa = require('./falsa');

const espera = () => new Promise((ok) => setTimeout(ok, 5));
async function lista(textos) {
  const g = new Partida(falsa), ps = textos.map((_, i) => ({ id: `j${i}`, token: 'secreto', nombre: `J${i}`, gato: i }));
  ps.forEach((p) => g.entra(p));
  for (const [i, t] of textos.entries()) if (t) { g.accion(ps[i], 'buscar', { texto: t }); await espera(); g.accion(ps[i], 'elegir', { id: g.vistaCelular(ps[i]).eleccion.resultados[0].id }); }
  await espera();
  return { g, ps };
}
const avanzar = (g) => g.accionPantalla('avanzar', { paso: g.paso() });

test('partida completa: gana el que más acierta, 5 preguntas por fan', async () => {
  const { g, ps } = await lista(['michis', 'purrfect', null]);
  avanzar(g);
  assert.equal(g.rondas.length, 10);
  while (g.fase !== 'final') {
    const r = g.ronda, v = g.vistaCelular(ps[0]);
    assert.equal(v.ronda.correcta, undefined);
    assert.equal(v.ronda.audio, undefined);
    assert.equal(new Set(r.opciones).size, 4);
    const mala = (r.correcta + 1) % 4;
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
  avanzar(g);
  assert.equal(g.fase, 'elegir');
  avanzar(g);
  assert.equal(g.fase, 'pregunta');
  g.termina();
});

test('mismo artista para todos: no se repiten preguntas', async () => {
  for (let k = 0; k < 50; k++) {
    const datos = await falsa.cargar({ id: 1 });
    const r = armar(['a', 'b', 'c'].map((id) => ({ id, artista: { id: 1, nombre: 'X' }, datos })));
    assert.equal(r.length, 15);
    assert.equal(new Set(r.map((x) => x.clave)).size, 15);
  }
});

test('se acaba el tiempo y la pantalla puede seguir sin respuestas', async (t) => {
  const { g } = await lista(['michis', 'purrfect']);
  t.mock.timers.enable({ apis: ['setTimeout'] });
  avanzar(g);
  t.mock.timers.tick(25000);
  assert.equal(g.fase, 'revelar');
});

test('errores de búsqueda se muestran y se puede cancelar', async () => {
  const { g, ps } = await lista([null, null]);
  assert.throws(() => avanzar(g), /al menos 2/);
  g.accion(ps[0], 'buscar', { texto: 'zzz' }); await espera();
  assert.match(g.vistaCelular(ps[0]).eleccion.error, /No encontré/);
  g.accion(ps[0], 'buscar', { texto: 'michis' }); g.accion(ps[0], 'cambiar', {}); await espera();
  assert.equal(g.vistaCelular(ps[0]).eleccion.estado, 'nada');
  assert.throws(() => g.accion(ps[0], 'elegir', { id: 1 }));
});

test('sin datos de discos igual salen 5 preguntas por fan', async () => {
  const d = async (id) => ({ ...(await falsa.cargar({ id })), discos: [] });
  const r = armar([{ id: 'a', artista: { id: 1, nombre: 'X' }, datos: await d(1) }, { id: 'b', artista: { id: 2, nombre: 'Y' }, datos: await d(2) }]);
  assert.equal(r.length, 10);
  assert.ok(!r.some((x) => /disco/.test(x.texto)));
});

test('limpieza: solo discos de estudio con su fecha original', () => {
  const g = (title, a, ...sec) => ({ title, 'primary-type': 'Album', 'secondary-types': sec, 'first-release-date': a });
  const p = (title, disco, artista = 1) => ({ id: 9, title, rank: 5, preview: 'x', artist: { id: artista }, album: { title: disco } });
  const pistas = [p('Uno', 'Bueno (Deluxe)'), p('Uno (Live)', 'En Vivo'), p('Dos', 'Éxitos'), p('Ajena', 'Otro', 2)];
  const grupos = [g('Bueno', '1976-10-11'), g('Viejo', '1980'), g('Éxitos', '1990', 'Compilation'), g('Sin fecha', '')];
  const r = limpiar(1, pistas, [{ title: 'Bueno' }, { title: 'Viejo (Remastered)' }], grupos);
  assert.deepEqual(r.discos.map((x) => [x.titulo, x.anio]), [['Bueno', 1976], ['Viejo', 1980]]);
  assert.deepEqual(r.canciones.map((x) => [x.titulo, x.discos]), [['Uno', ['bueno']], ['Dos', []]]);
  assert.deepEqual(limpiar(1, pistas, [{ title: 'Nada que ver' }], grupos).discos, [], 'otro artista con el mismo nombre');
});
