import { esc, COLORES, color, buscar, ficha, lista } from '/comun.js';
import { gato } from '/gatos.js';

export default function crear({ app, pie, boton, aviso, enviar, actualizar, animar }) {
  let e = null;
  const nombre = (id) => esc(buscar(e, id).nombre);

  function reglas() {
    color('');
    app.innerHTML = `<h1>Gato señalado</h1><h2>Sale una situación. Voten en su celular quién de ustedes haría eso.</h2><p>Gana quien termine con más señalamientos. No se vale votar por uno mismo.</p>`;
    pie.textContent = `${e.total} situaciones`;
    boton.textContent = 'Empezar';
  }
  function votar() {
    const r = e.ronda, pasado = Math.max(0, r.segundos - (r.limite - Date.now()) / 1000);
    color(COLORES[r.n % COLORES.length]);
    app.innerHTML = `<h2>${esc(r.tema)}</h2><h1 class="largo">${esc(r.texto)}</h1><div class="tiempo"><i style="animation-duration:${r.segundos}s;animation-delay:-${pasado}s"></i></div>
      <div class="nube">${r.votaron.map((id) => ficha(buscar(e, id), '<small>ya votó</small>')).join('')}</div>`;
    pie.textContent = `Situación ${r.n + 1} de ${e.total}`;
    boton.textContent = 'Revelar ya';
  }
  function revelar() {
    const r = e.ronda, s = r.senalados, max = r.cuenta[0]?.votos || 1;
    const titulo = s.length ? `${s.map((id) => gato(buscar(e, id).gato, 'triste')).join('')} ${lista(s.map(nombre))}` : r.cuenta.length ? 'No se pusieron de acuerdo' : 'Nadie votó';
    app.innerHTML = `<h2>${esc(r.texto)}</h2><h1>${titulo}</h1>
      <div class="barras">${r.cuenta.map((x) => `<div class="barra ${s.includes(x.id) ? 'gana' : ''}"><b>${gato(buscar(e, x.id).gato)} ${nombre(x.id)}</b><div><i style="width:${80 * x.votos / max}%"></i>${x.votos}</div></div>`).join('')}</div>`;
    pie.textContent = s.length > 1 ? 'Empate: un punto para cada quien.' : s.length ? 'Un punto por el señalamiento.' : 'Nadie suma.';
    boton.textContent = r.n + 1 < e.total ? 'Siguiente' : 'Ver quién ganó';
  }
  function final() {
    color('lila');
    const g = e.tabla.filter((x) => x.lugar === 1).map((x) => x.id);
    app.innerHTML = `<h2>${g.length > 1 ? 'Los gatos más señalados' : 'El gato más señalado'}</h2><h1 class="largo">${g.map((id) => gato(buscar(e, id).gato, 'feliz')).join('')} ${lista(g.map(nombre))}</h1>
      <div class="podio">${e.tabla.map((x) => `<div><span>${x.lugar}</span><span>${gato(buscar(e, x.id).gato)} ${nombre(x.id)} <small>${esc(x.titulo)}</small></span><span>${x.puntos} <small>· ${x.votos} ${x.votos === 1 ? 'voto' : 'votos'}</small></span></div>`).join('')}</div>`;
    pie.textContent = 'Si empatan, gana quien juntó más votos.';
    boton.textContent = 'Otra partida';
  }

  boton.onclick = async () => {
    boton.disabled = true;
    try { await enviar('avanzar', { paso: e.paso }); aviso(''); } catch (x) { aviso(x.codigo ? x.message : 'No pude avanzar, intenta otra vez'); }
    boton.disabled = false;
    actualizar();
  };
  return { pintar(vista) { e = vista; ({ reglas, votar, revelar, final })[e.fase](); animar(e.paso); } };
}
