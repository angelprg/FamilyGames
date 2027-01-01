import { esc, COLORES, color, buscar, ficha, ranking, lugar, lista } from '/comun.js';
import { gato } from '/gatos.js';

export default function crear({ app, pie, boton: sig, aviso, enviar, actualizar, animar }) {
let e = null;
const q = (id) => buscar(e, id);

function cuestionario() {
  color('');
  const listos = e.jugadores.filter((j) => j.listo).length, faltan = e.jugadores.length - listos;
  app.innerHTML = `<h1>Gato encerrado</h1><h2>Contesta las ${e.totalPreguntas} preguntas en tu celular y no le enseñes a nadie.</h2>
    <div class="nube">${e.jugadores.map((j) => `<span class="ficha ${j.listo ? '' : 'falta'}">${gato(j.gato)}<b>${esc(j.nombre)}</b><small>${j.listo ? '✓' : `${j.hechas}/${e.totalPreguntas}`}</small></span>`).join('')}</div>`;
  pie.textContent = listos < e.minimo ? `Se necesitan al menos ${e.minimo} con el cuestionario completo. Van ${listos}.` : faltan ? `${faltan > 1 ? 'Faltan' : 'Falta'} ${faltan} por terminar. Si empiezas ya, podrán votar pero no saldrán en las rondas.` : 'Ya están todos.';
  sig.textContent = 'Empezar las rondas';
  sig.disabled = listos < e.minimo;
}
const titulo = (r) => `<h2>${esc(r.arriba)}</h2><h1 class="${r.titulo.length > 22 ? 'largo' : ''}">${esc(r.titulo)}</h1>`;

function votar() {
  const r = e.ronda;
  color(COLORES[r.n % COLORES.length]);
  app.innerHTML = `${titulo(r)}<h2>${r.tipo === 'escala' ? 'Voten en su celular' : '¿Quién lo contestó? Voten en su celular'}</h2>
    <div class="nube">${r.votaron.map((id) => ficha(q(id), '<small>ya votó</small>')).join('')}</div>`;
  pie.textContent = `Ronda ${r.n + 1} de ${r.total} · ${r.votaron.length} de ${r.votantes} votos`;
  sig.textContent = 'Revelar ya';
}

function revelar() {
  const r = e.ronda;
  const nombres = lista(r.sujetos.map((id) => `${gato(q(id).gato)} ${esc(q(id).nombre)}`));
  let detalle = '';
  if (r.tipo === 'escala') {
    detalle = `<div class="barras">${[...r.valores].sort((a, b) => b.v - a.v).map(({ id, v }) => `<div class="barra ${r.sujetos.includes(id) ? 'gana' : ''}"><b>${gato(q(id).gato)} ${esc(q(id).nombre)}</b><div><i style="width:${v * 0.9}%"></i>${v}</div></div>`).join('')}</div>`;
  } else if (r.valores) {
    detalle = `<div class="nube">${r.valores.filter((x) => !r.sujetos.includes(x.id)).map(({ id, v }) => ficha(q(id), `<small>${esc(v)}</small>`)).join('')}</div>`;
  }
  const votos = Object.entries(r.votos).map(([de, a]) => { const ok = r.sujetos.includes(a); return `<span class="${ok ? '' : 'mal'}">${ok ? '✓' : '✗'} ${esc(q(de).nombre)} votó por ${esc(q(a).nombre)}</span>`; }).join('');
  app.innerHTML = `<h2>${esc(r.arriba)} ${esc(r.titulo)}</h2><h1 class="${r.sujetos.length > 1 ? 'largo' : ''}">${nombres}</h1>${detalle}<div class="votos">${votos || 'Nadie votó.'}</div>`;
  const top = ranking(e)[0];
  pie.textContent = top.puntos ? `Va ganando ${top.nombre} con ${top.puntos} puntos` : '';
  sig.textContent = r.n + 1 < r.total ? 'Siguiente ronda' : 'Ver el Wrapped';
}

function final() {
  const w = e.wrapped;
  color('lila');
  app.innerHTML = `<h1 class="largo">El Wrapped de la familia</h1><div class="final"><section><h2>Quién conoce mejor a los demás</h2>
    <div class="podio">${ranking(e).map((j) => `<div><span>${lugar(e, j)}</span><span>${gato(j.gato)} ${esc(j.nombre)}</span><span>${j.puntos}</span></div>`).join('')}</div></section>
    <section><h2>Almas gemelas</h2><p>${ficha(q(w.gemelos.a))} ${ficha(q(w.gemelos.b))} coinciden en ${w.gemelos.pct}%</p>
    <h2>Polos opuestos</h2><p>${ficha(q(w.opuestos.a))} ${ficha(q(w.opuestos.b))} coinciden en ${w.opuestos.pct}%</p>
    <h2>Los títulos de hoy</h2><div class="titulos">${Object.entries(w.personas).map(([id, p]) => `<p>${p.titulo[0]} <b>${esc(q(id).nombre)}</b>, ${p.titulo[1]}</p>`).join('')}</div></section></div>`;
  pie.textContent = 'Cada quien tiene su tarjeta en el celular.';
  sig.textContent = 'Otra partida';
}

sig.onclick = async () => {
  const faltan = e.jugadores.filter((j) => !j.listo).length;
  if (e.fase === 'cuestionario' && faltan && !confirm(`${faltan > 1 ? 'Faltan' : 'Falta'} ${faltan} por terminar. ¿Empezar sin esas respuestas?`)) return;
  sig.disabled = true;
  try { await enviar('avanzar', { paso: e.paso }); aviso(''); } catch (x) { aviso(x.codigo ? x.message : 'No pude avanzar, intenta otra vez'); }
  sig.disabled = false;
  actualizar();
};
return { pintar(vista) { e = vista; sig.disabled = false; ({ cuestionario, votar, revelar, final })[e.fase](); animar(e.paso); } };
}
