// Lado pantalla de la base: QR, jugadores, menú de juegos y cargar el juego activo.
import { $, esc, color, pedir, aviso, vigilar, juegoActivo } from '/comun.js';
import { gato } from '/gatos.js';

let e = null, antes = '', pintado = '', cual = 0;
const app = $('#app'), boton = $('#sig'), pie = $('#pie'), barra = $('#barra');
const url = () => e.urls[cual % e.urls.length];
const qr = () => {
  if (!url()) return '<b>No encontré una red. Conecta la compu al wifi.</b>';
  const c = window.qrcode(0, 'M'); c.addData(url()); c.make();
  return `${c.createSvgTag({ cellSize: 8, margin: 0, scalable: true })}<b>${esc(url().replace('http://', ''))}</b>`;
};
const mandar = async (ruta, cuerpo) => {
  try { await pedir(`/api/pantalla/${ruta}`, cuerpo); aviso(''); } catch (x) { aviso(x.codigo ? x.message : 'No hay conexión con el servidor'); }
  actualizar();
};
// Anima solo cuando cambia la pantalla, no en cada actualización.
function animar(clave) {
  app.classList.remove('sube');
  if (pintado !== clave) { pintado = clave; void app.offsetWidth; app.classList.add('sube'); }
}

function menu() {
  color('');
  const n = e.jugadores.length;
  app.innerHTML = `<div class="entrada"><div><h1>Gatoteca</h1><h2>${n ? 'Escanea para entrar' : 'Escanea con tu celular, ponte nombre y elige tu gatito'}</h2>
    <div class="nube">${e.jugadores.map((j) => `<span class="ficha">${gato(j.gato)}<b>${esc(j.nombre)}</b><button data-sacar="${j.id}" aria-label="Sacar a ${esc(j.nombre)}">×</button></span>`).join('')}</div></div>
    <div class="qr">${qr()}${e.urls.length > 1 ? '<br><button class="liso" id="otra">¿No abre? Probar otra dirección</button>' : ''}</div></div>
    <div class="juegos">${e.juegos.map((j) => `<button data-juego-id="${j.id}" ${n < j.minimo ? 'disabled' : ''}>${gato(j.gato)}<span><b>${esc(j.nombre)}</b><span>${esc(j.descripcion)}</span>${n < j.minimo ? `<small>Desde ${j.minimo} jugadores</small>` : ''}</span></button>`).join('')}</div>`;
  app.querySelectorAll('[data-sacar]').forEach((b) => b.onclick = () => { if (confirm(`¿${b.getAttribute('aria-label')}?`)) mandar('sacar', { id: b.dataset.sacar }); });
  app.querySelectorAll('[data-juego-id]').forEach((b) => b.onclick = () => mandar('elegir', { id: b.dataset.juegoId }));
  if ($('#otra')) $('#otra').onclick = () => { cual++; menu(); };
  animar('menu');
}

// Cada juego recibe el pie y el botón limpios.
const contexto = (j) => {
  app.innerHTML = ''; pie.textContent = ''; boton.textContent = ''; boton.onclick = null; boton.disabled = false; boton.hidden = false;
  return { app, pie, boton, aviso, animar, actualizar: () => actualizar(), enviar: (tipo, datos) => pedir('/api/pantalla/accion', { sesion: j.sesion, tipo, datos }) };
};

async function mirar() {
  const d = await pedir('/api/pantalla'), clave = JSON.stringify(d);
  if (clave === antes) return;
  e = d;
  const ctrl = await juegoActivo(d.juego, 'pantalla', contexto);
  barra.hidden = !d.juego;
  $('.tele > footer').hidden = !d.juego;
  if (ctrl) {
    $('#nombre').textContent = d.juego.nombre;
    $('#dir').textContent = url() ? `Para entrar: ${url().replace('http://', '')}` : '';
    ctrl.pintar(d.juego.vista);
  } else menu();
  antes = clave;
}
$('#menu').onclick = () => { if (confirm('¿Dejar este juego y volver al menú? Se pierde la partida.')) mandar('menu', {}); };
$('#verqr').onclick = () => { $('#qrchico').innerHTML = qr(); $('#dialogo').showModal(); };
$('#cerrar').onclick = () => $('#dialogo').close();
const actualizar = vigilar(mirar);
