import { $, esc, buscar, ficha, lista } from '/comun.js';
import { gato } from '/gatos.js';

const COLOR = ['rosa', 'azul'], NOMBRE = ['Cocina rosa', 'Cocina azul'];
const BROMAS = [['revolver', '🌀', 'Revolver botones'], ['huellas', '🐾', 'Dejar huellas'], ['maullidos', '😹', 'Tapar pedidos con maullidos'], ['apagon', '💡', 'Apagar la luz']];
const DURA = 4000;

export default function crear({ app, pintar, aviso, enviar, actualizar }) {
  let e = null, antes = '', fin = false, broma = 0, empieza = 0, recarga = 0, quemado = 0, tapado = '', tapadoHasta = 0;
  const rapido = setInterval(() => { if (e?.fase === 'cocina') { actualizar(); refrescar(); } }, 350);
  const nombres = (ids) => lista(ids.map((id) => esc(buscar(e, id).nombre)));
  const mandar = async (tipo, datos) => {
    try { await enviar(tipo, datos); aviso(''); } catch (x) { if (x.codigo !== 409) aviso(x.codigo ? x.message : 'No se pudo enviar. Revisa el wifi'); }
    actualizar();
  };

  function equipos() {
    const yo = buscar(e, e.yo);
    if (e.equipo < 0) return pintar(`<div class="gatote">${gato(yo.gato, 'guino')}</div><h1>Eres el gato travieso</h1><p>Esta ronda no cocinas: les haces travesuras a las dos cocinas al mismo tiempo.</p>`, 'lila');
    const otros = e.equipos[e.equipo].filter((id) => id !== e.yo);
    pintar(`<p>Ronda ${e.ronda} de ${e.rondas}</p><h1>${NOMBRE[e.equipo]}</h1><p>Cocinas con</p><div class="nube">${otros.map((id) => ficha(buscar(e, id))).join('')}</div>
      <p><b>Grita tu pedido:</b> el botón lo tiene alguien de tu equipo. Y pon atención, porque tú tienes los botones de sus pedidos.</p><p>Si tocas algo que nadie pidió, te quemas las manos 2 segundos.</p>`, COLOR[e.equipo]);
  }

  function cocina() {
    if (e.equipo < 0) {
      pintar(`<h1 class="medio">¿Qué travesura hacemos?</h1><p id="estado" role="status"></p><div class="ops">${BROMAS.map(([id, d, t]) => `<button data-b="${id}">${d} ${t}</button>`).join('')}</div>`, 'lila');
      app.querySelectorAll('[data-b]').forEach((b) => b.onclick = () => { recarga = Date.now() + 7000; refrescar(); mandar('travesura', { cual: b.dataset.b }); });
      return;
    }
    pintar('<div class="pedido" aria-live="polite"><small></small><b></b></div><div class="rumbo"><i></i><span></span></div><div class="botones"></div><div class="huellas" hidden></div>', COLOR[e.equipo]);
  }
  // Cambia solo lo que cambió, para no mover los botones bajo el dedo.
  const poner = (el, html) => { if (el && el.dataset.h !== html) { el.dataset.h = html; el.innerHTML = html; } };
  function refrescar() {
    if (fin || e?.fase !== 'cocina') return;
    const ahora = Date.now(), cuenta = Math.ceil((empieza - ahora) / 1000);
    if (e.equipo < 0) {
      const espera = Math.ceil((recarga - ahora) / 1000);
      poner($('#estado'), cuenta > 0 ? `Empiezan en ${cuenta}…` : espera > 0 ? `Siguiente travesura en ${espera}…` : '¡Lista! Elige una.');
      app.querySelectorAll('[data-b]').forEach((b) => { b.disabled = cuenta > 0 || espera > 0; });
      return;
    }
    const tapa = ahora < tapadoHasta ? tapado : '';
    const caja = $('.pedido');
    if (!caja) return;
    poner(caja.querySelector('small'), cuenta > 0 ? 'Prepárate' : e.pedido ? 'Grita:' : 'Ya no te quedan pedidos');
    poner(caja.querySelector('b'), cuenta > 0 ? String(cuenta) : !e.pedido ? 'Escucha y ayuda' : tapa === 'maullidos' ? '¡Miau, miau, miau!' : `¡${esc(e.pedido.texto)}!`);
    const mios = e.cocinas[e.equipo].hechos;
    app.querySelector('.rumbo i').style.width = `${100 * mios / e.total}%`;
    poner(app.querySelector('.rumbo span'), `${mios} de ${e.total}`);
    const caja2 = app.querySelector('.botones');
    poner(caja2, cuenta > 0 ? '' : e.botones.map((b) => `<button data-id="${b.id}"><span>${b.dibujo}</span>${esc(b.texto)}</button>`).join(''));
    const mal = ahora < quemado;
    caja2.classList.toggle('quemado', mal);
    caja2.classList.toggle('apagon', tapa === 'apagon');
    caja2.querySelectorAll('button').forEach((b) => { b.disabled = mal; });
  }
  app.addEventListener('click', alTocar);
  function alTocar(ev) {
    const huella = ev.target.closest('.huellas button');
    if (huella) { huella.remove(); const h = $('.huellas'); h.hidden = !h.children.length; return; }
    const b = ev.target.closest('.botones button');
    if (b) { b.classList.remove('toque'); void b.offsetWidth; b.classList.add('toque'); mandar('tocar', { id: b.dataset.id }); }
  }
  // Las travesuras duran lo mismo en todos los celulares, sin importar cuándo se enteró cada uno.
  function sufrir({ n, tipo }) {
    if (n === broma) return;
    broma = n;
    if (!n || e.equipo < 0) return;
    if (tipo === 'huellas') {
      const h = $('.huellas');
      h.innerHTML = [[4, 2], [52, 14], [22, 36], [58, 52], [8, 66]].map(([x, y]) => `<button aria-label="Limpiar huella" style="left:${x}%;top:${y}%">🐾</button>`).join('');
      h.hidden = false;
    } else if (tipo !== 'revolver') { tapado = tipo; tapadoHasta = Date.now() + DURA; }
  }

  function resultado() {
    const yo = buscar(e, e.yo), gane = e.ganador === e.equipo;
    if (e.equipo < 0) return pintar(`<div class="gatote">${gato(yo.gato, 'guino')}</div><h1>${e.ganador === null ? 'Empate' : `Ganó la ${NOMBRE[e.ganador].toLowerCase()}`}</h1><p>Hiciste buen desastre.</p>`, 'lila');
    pintar(`<div class="gatote">${gato(yo.gato, gane ? 'feliz' : 'triste')}</div><h1>${gane ? '¡Ganaron!' : e.ganador === null ? 'Empate' : 'Les ganaron'}</h1><p>Sacaron ${e.cocinas[e.equipo].hechos} de ${e.total} pedidos.</p>`, COLOR[e.equipo]);
  }
  function final() {
    const yo = buscar(e, e.yo), mio = e.tabla.find((x) => x.id === e.yo), campeones = e.tabla.filter((x) => x.lugar === 1).map((x) => x.id);
    if (!mio) return pintar(`<div class="gatote">${gato(yo.gato)}</div><h1>Ganó ${nombres(campeones)}</h1><p>En la siguiente partida ya cocinas.</p>`, 'lila');
    pintar(`<div class="tarjeta"><div class="gatote">${gato(yo.gato, mio.lugar === 1 ? 'feliz' : 'guino')}</div><h1>${mio.lugar === 1 ? '¡Chef supremo!' : `Lugar ${mio.lugar}`}</h1>
      <dl><div><dt>Rondas ganadas</dt><dd>${mio.puntos}</dd></div><div><dt>Platillos de tus equipos</dt><dd>${mio.platillos}</dd></div></dl></div>`, 'lila');
  }

  return {
    pintar(vista) {
      const t = Date.now();
      e = vista;
      const clave = JSON.stringify([e.paso, e.equipo, e.fase === 'cocina' || e.equipos]);
      if (e.fase === 'cocina') { empieza = t + e.falta; if (e.equipo < 0) recarga = t + e.recarga; else quemado = t + e.quemado; }
      if (clave !== antes) {
        antes = clave;
        if (e.fase === 'cocina') broma = e.broma.n; // quien recarga la página no repite la travesura
        ({ equipos, cocina, resultado, final })[e.fase]();
      }
      if (e.fase === 'cocina') { sufrir(e.broma); refrescar(); }
    },
    termina() { fin = true; clearInterval(rapido); app.removeEventListener('click', alTocar); },
  };
}
