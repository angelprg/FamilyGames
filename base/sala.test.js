const test = require('node:test');
const assert = require('node:assert');
const { Sala } = require('./sala');
const { cargar } = require('./catalogo');

test('todos los juegos cumplen el contrato', () => {
  const juegos = cargar({ conPlantilla: true });
  assert.ok(juegos.has('gato-encerrado') && juegos.has('_plantilla'));
  for (const id of juegos.keys()) {
    const s = new Sala(juegos);
    assert.throws(() => s.elegir(id), /necesita/);
    const js = Array.from({ length: Math.max(4, juegos.get(id).minimo) }, (_, i) => s.entrar(`J${i}`, i));
    s.elegir(id);
    const tarde = s.entrar('Tarde', 2);
    for (const v of [s.vista(), s.vista(js[0]), s.vista(tarde)]) assert.ok(JSON.stringify(v.juego.vista));
    assert.ok(!JSON.stringify([s.vista(), s.vista(js[0])]).includes(js[1].token), 'no se filtran tokens');
    s.menu();
    assert.equal(s.vista().juego, null);
  }
});

test('registro: nombres repetidos, perfil y sacar', () => {
  const s = new Sala(cargar({ conPlantilla: true }));
  const a = s.entrar(' José ', 3);
  assert.throws(() => s.entrar('jose', 1), { codigo: 409 });
  assert.equal(s.entrar('jose', 1, true), a);
  const b = s.entrar('Ana', 99);
  assert.equal(b.gato, 0);
  assert.throws(() => s.editar(b, 'JOSE', 1));
  s.editar(b, 'Anita', 4);
  assert.equal(b.nombre, 'Anita');
  s.elegir('_plantilla');
  assert.throws(() => s.sacar(a.id));
  const vieja = s.activo.sesion;
  s.menu(); s.elegir('_plantilla');
  assert.throws(() => s.accion(vieja, a, 'votar', { por: 'gatos' }), { codigo: 409 });
  s.menu(); s.sacar(a.id);
  assert.throws(() => s.porToken(a.token), { codigo: 401 });
});
