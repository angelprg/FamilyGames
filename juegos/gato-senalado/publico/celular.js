import { esc, buscar, lista } from '/comun.js';
import { gato } from '/gatos.js';

export default function crear({ app, pintar, aviso, enviar, actualizar }) {
  let e = null, antes = '';
  const nombre = (id) => esc(buscar(e, id).nombre);

  function reglas() {
    pintar(`<div class="gatote">${gato(buscar(e, e.yo).gato, 'guino')}</div><h1>¿Quién haría eso?</h1><p>Vas a ver situaciones absurdas. Vota rápido por quien creas que las haría.</p><p>Solo se verá cuántos votos hubo, no quién votó por quién.</p>`, 'naranja');
  }
  function votar() {
    const r = e.ronda;
    if (r.miVoto) return pintar(`<p>Señalaste a</p><div class="gatote">${gato(buscar(e, r.miVoto).gato, 'guino')}</div><h1>${nombre(r.miVoto)}</h1><p>Guárdate el secreto. Faltan los demás.</p>`, 'menta');
    pintar(`<h1 class="medio">${esc(r.texto)}</h1><div class="tiempo"><i style="animation-duration:${r.segundos}s;animation-delay:-${r.segundos - r.falta / 1000}s"></i></div>
      <div class="ops gente">${e.jugadores.filter((j) => j.id !== e.yo).map((j) => `<button data-id="${j.id}">${gato(j.gato)}${esc(j.nombre)}</button>`).join('')}</div>`, 'naranja');
    app.querySelectorAll('.ops button').forEach((b) => b.onclick = async () => {
      app.querySelectorAll('.ops button').forEach((x) => { x.disabled = true; });
      try { await enviar('votar', { n: r.n, por: b.dataset.id }); aviso(''); } catch (x) {
        antes = ''; // se repinta con los botones activos
        if (x.codigo !== 409) aviso(x.codigo ? x.message : 'No se pudo enviar. Revisa el wifi e intenta otra vez');
      }
      actualizar();
    });
  }
  function revelar() {
    const r = e.ronda, mios = r.cuenta.find((x) => x.id === e.yo)?.votos || 0, soy = r.senalados.includes(e.yo), yo = buscar(e, e.yo);
    pintar(`<div class="gatote">${gato(yo.gato, soy ? 'triste' : 'feliz')}</div><h1>${soy ? '¡Te señalaron!' : r.senalados.length ? `Fue ${lista(r.senalados.map(nombre))}` : 'No hubo acuerdo'}</h1>
      <p>${mios ? `Recibiste ${mios} ${mios === 1 ? 'voto' : 'votos'}.${soy ? ' Ganas un punto.' : ''}` : 'Nadie votó por ti.'}</p>`, soy ? 'rosa' : 'lima');
  }
  function final() {
    const yo = buscar(e, e.yo), x = e.tabla.find((t) => t.id === e.yo);
    pintar(`<p><b>${esc(yo.nombre)}, tu familia dice que eres</b></p><div class="tarjeta"><div class="gatote">${gato(yo.gato, x.lugar === 1 ? 'feliz' : 'guino')}</div><h1>${esc(x.titulo)}</h1>
      <dl><div><dt>Veces que te señalaron</dt><dd>${x.puntos} de ${e.total}</dd></div><div><dt>Votos en total</dt><dd>${x.votos}</dd></div><div><dt>Lugar</dt><dd>${x.lugar}</dd></div></dl></div>`, 'lila');
  }

  return {
    pintar(vista) {
      e = vista;
      const clave = JSON.stringify([e.paso, e.ronda?.miVoto, e.jugadores]);
      if (clave === antes) return;
      antes = clave;
      ({ reglas, votar, revelar, final })[e.fase]();
    },
  };
}
