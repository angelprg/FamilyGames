// Lado celular de la base: registro, sala de espera y cargar el juego activo.
import { $, esc, color, pedir, aviso, vigilar, buscar, ficha, juegoActivo } from '/comun.js';
import { GATOS, gato } from '/gatos.js';

// En modo privado localStorage puede fallar; todo sigue, solo no recuerda al recargar.
const caja = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
};
let token = caja.get('token'), antes = '', editando = false;
const app = $('#app');

function pintar(html, c = '') {
  app.innerHTML = html;
  app.classList.remove('sube'); void app.offsetWidth; app.classList.add('sube');
  color(c);
  scrollTo(0, 0);
}

function registro(yo) {
  let mio = yo ? yo.gato : Number(caja.get('gato') ?? Math.floor(Math.random() * GATOS.length));
  pintar(`<h1>${yo ? 'Tu perfil' : 'Gatoteca'}</h1><p>${yo ? 'Cambia tu nombre o tu gatito.' : 'Ponte nombre, elige tu gatito y a jugar.'}</p>
    <form style="display:contents"><input type="text" maxlength="16" placeholder="Tu nombre" aria-label="Tu nombre" autocomplete="off" required value="${esc(yo ? yo.nombre : caja.get('nombre') || '')}">
    <div class="emojis">${GATOS.map((g, k) => `<button type="button" aria-label="Gato ${g.n}" aria-pressed="${k === mio}" class="${k === mio ? 'si' : ''}">${gato(k)}</button>`).join('')}</div>
    <div class="fondo"><button class="boton">${yo ? 'Guardar' : 'Entrar'}</button></div></form>`);
  const bs = app.querySelectorAll('.emojis button');
  bs.forEach((b, k) => b.onclick = () => { mio = k; bs.forEach((x, i) => { x.classList.toggle('si', i === k); x.setAttribute('aria-pressed', i === k); }); });
  app.querySelector('form').onsubmit = async (ev) => {
    ev.preventDefault();
    const nombre = app.querySelector('input').value;
    const listo = () => { caja.set('nombre', nombre); caja.set('gato', mio); aviso(''); editando = false; antes = ''; actualizar(); };
    const entrar = async (soyYo) => { token = (await pedir('/api/entrar', { nombre, gato: mio, soyYo })).token; caja.set('token', token); listo(); };
    try { if (yo) { await pedir('/api/perfil', { nombre, gato: mio }, token); listo(); } else await entrar(false); } catch (err) {
      if (!yo && err.codigo === 409) {
        if (confirm(`${err.message}. ¿Eres tú y quieres continuar donde te quedaste?\n\nSi no eres tú, cancela y usa otro nombre.`)) entrar(true).catch((x) => aviso(x.message));
      } else aviso(err.codigo ? err.message : 'No pude conectar con la compu');
    }
  };
}

function espera(d) {
  const yo = buscar(d, d.yo);
  pintar(`<div class="gatote">${gato(yo.gato, 'feliz')}</div><h1>Ya estás, ${esc(yo.nombre)}</h1><p>Elijan el juego en la pantalla principal. Aquí aparece solo.</p>
    <div class="nube">${d.jugadores.map((j) => ficha(j)).join('')}</div>
    <div class="fondo"><button class="liso" id="perfil">Cambiar mi nombre o gatito</button></div>`);
  $('#perfil').onclick = () => { editando = true; registro(yo); };
}

const contexto = (j) => ({
  app, pintar, aviso, actualizar: () => actualizar(),
  enviar: (tipo, datos) => pedir('/api/accion', { sesion: j.sesion, tipo, datos }, token),
});

async function mirar() {
  if (!token) { await juegoActivo(null); if (antes !== 'registro') { antes = 'registro'; registro(); } return; }
  const usado = token;
  let d;
  try { d = await pedir('/api/yo', null, token); } catch (err) {
    if (err.codigo !== 401) throw err;
    if (usado === token) token = null;
    editando = false;
    return mirar();
  }
  const ctrl = await juegoActivo(d.juego, 'celular', (j) => { app.innerHTML = ''; return contexto(j); });
  if (ctrl) { editando = false; antes = 'juego'; return ctrl.pintar(d.juego.vista); }
  if (editando) return;
  const clave = JSON.stringify(d);
  if (clave !== antes) { antes = clave; espera(d); }
}
const actualizar = vigilar(mirar);
