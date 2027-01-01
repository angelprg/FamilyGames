import { $, esc, color, buscar, ficha, lista } from '/comun.js';
import { gato } from '/gatos.js';

const NOMBRE = ['Cocina rosa', 'Cocina azul'];
const BROMAS = { revolver: '🌀 ¡Se revolvieron los botones!', huellas: '🐾 ¡Hay huellas por todos lados!', maullidos: '😹 ¡Puros maullidos!', apagon: '💡 ¡Se fue la luz!' };

export default function crear({ app, pie, boton, aviso, enviar, actualizar, animar }) {
  let e = null, broma = '', bromaHasta = 0;
  const gente = (ids) => `<div class="nube">${ids.map((id) => ficha(buscar(e, id))).join('')}</div>`;
  const nombres = (ids) => lista(ids.map((id) => esc(buscar(e, id).nombre)));
  const cocinas = (dentro, clase = () => '') => `<div class="cocinas">${e.equipos.map((ids, k) => `<section class="c${k} ${clase(k)}"><h2>${NOMBRE[k]}</h2>${gente(ids)}${dentro(k)}</section>`).join('')}</div>`;
  const travieso = () => e.traviesos.length ? `<h2 class="travieso">${e.traviesos.map((id) => gato(buscar(e, id).gato, 'guino')).join('')} ${nombres(e.traviesos)} ${e.traviesos.length > 1 ? 'hacen' : 'hace'} las travesuras</h2>` : '';

  function equipos() {
    color('');
    app.innerHTML = `<h1 class="largo">Ronda ${e.ronda} de ${e.rondas}</h1>${cocinas(() => '')}${travieso()}
      ${e.ronda === 1 ? '<p>Tu celular te da un pedido, pero el botón lo tiene alguien de tu equipo. ¡Grítalo! Gana la cocina que termine primero.</p>' : ''}`;
    pie.textContent = e.ronda === 1 ? 'Siéntense junto a su equipo. Los equipos cambian en cada ronda.' : 'Cambien de lugar y júntense con su nuevo equipo.';
    boton.textContent = '¡A cocinar!';
  }
  function cocina() {
    color('');
    app.innerHTML = `<h1 class="largo" id="arriba"></h1>${cocinas((k) => `<div class="rumbo"><i style="width:${100 * e.cocinas[k].hechos / e.total}%"></i></div><b class="cuantos">${e.cocinas[k].hechos} <small>de ${e.total}</small></b>`)}`;
    pie.textContent = `Ronda ${e.ronda} de ${e.rondas}`;
    boton.textContent = 'Terminar ronda';
    reloj();
  }
  function avanzarBarras() {
    e.cocinas.forEach((c, k) => {
      const s = app.querySelector(`.c${k}`);
      s.querySelector('.rumbo i').style.width = `${100 * c.hechos / e.total}%`;
      s.querySelector('.cuantos').innerHTML = `${c.hechos} <small>de ${e.total}</small>`;
    });
  }
  function reloj() {
    const t = $('#arriba'), ahora = Date.now();
    if (e?.fase !== 'cocina' || !t) return;
    const cuenta = Math.ceil((e.inicio - ahora) / 1000), queda = Math.max(0, Math.ceil((e.limite - ahora) / 1000));
    const texto = cuenta > 0 ? `Prepárense… ${cuenta}` : ahora < bromaHasta ? broma : queda <= 30 ? `¡Quedan ${queda} segundos!` : '¡A cocinar!';
    if (t.textContent !== texto) t.textContent = texto;
  }
  function resultado() {
    color(e.ganador === null ? '' : ['rosa', 'azul'][e.ganador]);
    app.innerHTML = `<h1 class="largo">${e.ganador === null ? 'Empate. Nadie suma.' : `¡Ganó la ${NOMBRE[e.ganador].toLowerCase()}!`}</h1>
      ${cocinas((k) => `<b class="cuantos">${e.cocinas[k].hechos} <small>de ${e.total}</small></b><p>Manos quemadas: ${e.cocinas[k].quemadas}</p>`, (k) => e.ganador === k ? 'gana' : '')}
      <div class="nube">${e.tabla.map((x) => ficha(buscar(e, x.id), `<small>${x.puntos} ${x.puntos === 1 ? 'ronda' : 'rondas'}</small>`)).join('')}</div>`;
    pie.textContent = `Duró ${e.segundos} segundos.`;
    boton.textContent = e.ronda < e.rondas ? 'Siguiente ronda' : 'Ver quién ganó';
  }
  function final() {
    color('lila');
    const g = e.tabla.filter((x) => x.lugar === 1).map((x) => x.id);
    app.innerHTML = `<h2>${g.length > 1 ? 'Comparten la corona' : 'Chef supremo'}</h2><h1 class="largo">${g.map((id) => gato(buscar(e, id).gato, 'feliz')).join('')} ${nombres(g)}</h1>
      <div class="podio">${e.tabla.map((x) => `<div><span>${x.lugar}</span><span>${gato(buscar(e, x.id).gato)} ${esc(buscar(e, x.id).nombre)}</span><span>${x.puntos} <small>${x.puntos === 1 ? 'ronda' : 'rondas'} · ${x.platillos} platillos</small></span></div>`).join('')}</div>`;
    pie.textContent = 'Si empatan en rondas, cuentan los platillos que sacaron sus equipos.';
    boton.textContent = 'Otra partida';
  }

  boton.onclick = async () => {
    if (e.fase === 'cocina' && !confirm('¿Terminar la ronda ya? Gana quien lleve más pedidos.')) return;
    boton.disabled = true;
    try { await enviar('avanzar', { paso: e.paso }); aviso(''); } catch (x) { aviso(x.codigo ? x.message : 'No pude avanzar, intenta otra vez'); }
    boton.disabled = false;
    actualizar();
  };
  const rapido = setInterval(() => { if (e?.fase === 'cocina') { actualizar(); reloj(); } }, 350);
  return {
    pintar(vista) {
      const sigue = e?.fase === 'cocina' && vista.paso === e.paso, antes = sigue ? e.broma.n : 0;
      e = vista;
      if (e.fase === 'cocina' && e.broma.n > antes) { broma = BROMAS[e.broma.tipo]; bromaHasta = Date.now() + 3000; }
      if (sigue) { avanzarBarras(); reloj(); return; }
      ({ equipos, cocina, resultado, final })[e.fase]();
      animar(e.paso);
    },
    termina() { clearInterval(rapido); },
  };
}
