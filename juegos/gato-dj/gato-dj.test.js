const test = require('node:test');
const assert = require('node:assert');
const { Partida } = require('./juego');
const { limpiar } = require('./musica');
const falsa = require('./falsa');

console.error = () => {};
const espera = () => new Promise((ok) => setTimeout(ok, 5));
async function lista(textos, fuente = falsa) {
  const g = new Partida(fuente), ps = textos.map((_, i) => ({ id: `j${i}`, token: 'secreto', nombre: `J${i}`, gato: i }));
  ps.forEach((p) => g.entra(p));
  for (const [i, t] of textos.entries()) if (t) { g.accion(ps[i], 'buscar', { texto: t }); await espera(); g.accion(ps[i], 'elegir', { id: g.vistaCelular(ps[i]).resultados[0].id }); }
  await espera();
  return { g, ps };
}
const avanzar = (g) => g.accionPantalla('avanzar', { paso: g.paso() });

test('partida completa: 3 canciones y 2 de discos por fan, y el audio solo va a la pantalla', async () => {
  const { g, ps } = await lista(['michis', 'purrfect', null]);
  avanzar(g); await espera();
  assert.equal(g.rondas.length, 10);
  for (const id of ['j0', 'j1']) assert.equal(g.rondas.filter((r) => r.fan === id && r.pista).length, 3);
  assert.ok(g.vistaPantalla().ronda.audio);
  while (g.fase !== 'final') {
    const r = g.ronda, mala = (r.correcta + 1) % 4, v = g.vistaCelular(ps[0]).ronda;
    assert.equal(v.correcta, undefined); assert.equal(v.audio, undefined); assert.equal(v.conAudio, !!r.pista);
    assert.equal(g.vistaPantalla().ronda.correcta, undefined);
    assert.equal(new Set(r.opciones).size, 4);
    g.accion(ps[0], 'responder', { n: g.n, opcion: r.correcta });
    g.accion(ps[1], 'responder', { n: g.n, opcion: mala });
    g.accion(ps[2], 'responder', { n: g.n, opcion: mala });
    assert.equal(g.fase, 'revelar');
    avanzar(g);
  }
  const v = g.vistaPantalla();
  assert.deepEqual(v.tabla.map((x) => [x.id, x.aciertos]), [['j0', 5], ['j1', 0]]);
  assert.ok(!JSON.stringify(v).includes('secreto'));
  avanzar(g); avanzar(g);
  assert.equal(g.fase, 'pregunta');
  g.termina();
});

test('mismo artista para tres: no se repiten preguntas', async () => {
  for (let k = 0; k < 20; k++) { const { g } = await lista(['michis', 'michis', 'michis']); avanzar(g); assert.equal(new Set(g.rondas.map((r) => r.clave)).size, 15); g.termina(); }
});

test('si el audio falla, la pregunta se cambia por una de texto', async () => {
  const { g } = await lista(['michis', 'purrfect'], { ...falsa, audio: async () => { throw new Error('no'); } });
  avanzar(g); await espera();
  while (g.fase !== 'final') {
    assert.ok(!g.ronda.pista && g.ronda.opciones.length === 4);
    avanzar(g); await espera(); avanzar(g); await espera();
  }
  assert.equal(g.rondas.length, 10);
});

test('sin datos de discos igual salen 5 preguntas por fan', async () => {
  const { g } = await lista(['michis', 'purrfect'], { ...falsa, cargar: async (a) => ({ ...(await falsa.cargar(a)), discos: [] }) });
  avanzar(g);
  assert.equal(g.rondas.length, 10);
  g.termina();
});

test('búsqueda: errores visibles, cancelar, y se necesitan dos', async () => {
  const { g, ps } = await lista(['michis', null]);
  assert.throws(() => avanzar(g), /al menos 2/);
  g.accion(ps[1], 'buscar', { texto: 'zzz' }); await espera();
  assert.match(g.vistaCelular(ps[1]).error, /No encontré/);
  g.accion(ps[1], 'buscar', { texto: 'michis' }); g.accion(ps[1], 'cambiar', {}); await espera();
  assert.equal(g.vistaCelular(ps[1]).estado, 'nada');
  assert.throws(() => g.accion(ps[1], 'elegir', { id: 1 }));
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
