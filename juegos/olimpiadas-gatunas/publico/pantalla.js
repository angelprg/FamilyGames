import { $, esc, COLORES, color, buscar, ficha, lista } from '/comun.js';
import { gato } from '/gatos.js';

const MEDALLA = ['🥇', '🥈', '🥉'];
export default function crear({ app, pie, boton, aviso, enviar, actualizar, animar }) {
  let e = null;
  const quien = (id) => { const j = buscar(e, id); return `${gato(j.gato)} ${esc(j.nombre)}`; };
  const medallero = () => `<div class="nube">${e.tabla.map((x) => ficha(buscar(e, x.id), `<small>${x.medallas.map((m, i) => (m ? `${MEDALLA[i]}${m}` : '')).join(' ') || '—'}</small>`)).join('')}</div>`;

  function intro() {
    color(COLORES[e.n % COLORES.length]);
    app.innerHTML = `<h2>Prueba ${e.n + 1} de ${e.total}</h2><h1>${esc(e.prueba.nombre)}</h1><h2>${esc(e.prueba.como)}</h2>${e.n ? medallero() : ''}`;
    pie.textContent = 'Tengan el celular en la mano.';
    boton.textContent = '¡En sus marcas!';
  }
  function prueba() {
    color(COLORES[e.n % COLORES.length]);
    app.innerHTML = `<h2>${esc(e.prueba.nombre)}</h2><h1 id="cuenta"></h1><div class="nube">${e.jugadores.map((j) => (e.listos.includes(j.id) ? ficha(j, '<small>terminó</small>') : ficha(j, '<small>compitiendo…</small>').replace('"ficha"', '"ficha falta"'))).join('')}</div>`;
    pie.textContent = e.prueba.como;
    boton.textContent = 'Cerrar prueba';
    cuenta();
  }
  function cuenta() {
    const t = $('#cuenta');
    if (e?.fase !== 'prueba' || !t) return;
    const x = Math.ceil((e.inicio - Date.now()) / 1000), texto = x > 0 ? `En sus marcas… ${x}` : '¡Fuera!';
    if (t.textContent !== texto) t.textContent = texto;
  }
  function resultado() {
    const oro = e.tablero.filter((x) => x.lugar === 1).map((x) => esc(buscar(e, x.id).nombre));
    app.innerHTML = `<h2>${esc(e.prueba.nombre)}</h2><h1 class="largo">${oro.length ? `🥇 ${lista(oro)}` : 'Nadie dejó marca'}</h1>
      <div class="podio">${e.tablero.map((x) => `<div><span>${MEDALLA[x.lugar - 1] || x.lugar || '—'}</span><span>${quien(x.id)}</span><span>${esc(x.marca)}</span></div>`).join('')}</div>`;
    pie.textContent = 'Oro 3 puntos, plata 2, bronce 1.';
    boton.textContent = e.n + 1 < e.total ? 'Siguiente prueba' : 'Ver medallero';
  }
  function final() {
    color('lila');
    const g = e.tabla.filter((x) => x.lugar === 1).map((x) => x.id);
    app.innerHTML = `<h2>Medalla de croqueta dorada</h2><h1 class="largo">${g.map((id) => gato(buscar(e, id).gato, 'feliz')).join('')} ${lista(g.map((id) => esc(buscar(e, id).nombre)))}</h1>
      <div class="podio">${e.tabla.map((x) => `<div><span>${x.lugar}</span><span>${quien(x.id)}</span><span><small>🥇${x.medallas[0]} 🥈${x.medallas[1]} 🥉${x.medallas[2]}</small> &nbsp;${x.puntos}</span></div>`).join('')}</div>`;
    pie.textContent = 'Si empatan en puntos, cuentan los oros y luego las platas.';
    boton.textContent = 'Otra olimpiada';
  }
  boton.onclick = async () => {
    if (e.fase === 'prueba' && !confirm('¿Cerrar la prueba? Quien no haya terminado se queda sin marca.')) return;
    boton.disabled = true;
    try { await enviar('avanzar', { paso: e.paso }); aviso(''); } catch (x) { aviso(x.codigo ? x.message : 'No pude avanzar, intenta otra vez'); }
    boton.disabled = false;
    actualizar();
  };
  const reloj = setInterval(cuenta, 100);
  return { pintar(vista) { e = vista; ({ intro, prueba, resultado, final })[e.fase](); animar(e.paso); }, termina() { clearInterval(reloj); } };
}
