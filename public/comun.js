// Utilidades para la base y para los juegos.
import { gato } from '/gatos.js';

export const $ = (s) => document.querySelector(s);
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const COLORES = ['rosa', 'lima', 'azul', 'naranja', 'menta', 'lila'];
export const color = (c) => { document.body.className = c; };

export async function pedir(ruta, cuerpo, token) {
  const r = await fetch(ruta, {
    method: cuerpo ? 'POST' : 'GET',
    headers: { 'content-type': 'application/json', ...(token && { 'x-token': token }) },
    body: cuerpo && JSON.stringify(cuerpo),
    signal: AbortSignal.timeout ? AbortSignal.timeout(6000) : undefined,
  });
  const d = await r.json();
  if (!r.ok) throw Object.assign(new Error(d.error), { codigo: r.status });
  return d;
}
export function aviso(msg) {
  const a = $('#aviso');
  a.textContent = msg;
  a.hidden = !msg;
}
// Un solo ciclo de consulta; aguanta celulares que se duermen o pierden el wifi.
export function vigilar(consultar) {
  let ocupado = false, fallas = 0;
  const ya = async () => {
    if (ocupado) return;
    ocupado = true;
    try { await consultar(); if (fallas > 1) aviso(''); fallas = 0; }
    catch (e) { if (++fallas > 1) aviso(e.codigo ? e.message : 'Sin conexión con la compu. Reintentando…'); }
    ocupado = false;
  };
  setInterval(ya, 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) ya(); });
  ya();
  return ya;
}
export const buscar = (e, id) => e.jugadores.find((j) => j.id === id) || { nombre: '¿?', gato: 0, puntos: 0 };
export const ficha = (j, extra = '') => `<span class="ficha">${gato(j.gato)}<b>${esc(j.nombre)}</b>${extra}</span>`;
export const ranking = (e) => [...e.jugadores].sort((a, b) => b.puntos - a.puntos);
export const lugar = (e, j) => 1 + e.jugadores.filter((x) => x.puntos > j.puntos).length;
export const lista = (xs) => xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' y ' + xs.at(-1);

// Carga (una vez por partida) el lado cliente del juego activo y su CSS.
let cargado = null;
export async function juegoActivo(j, lado, hacerCtx) {
  if (cargado?.sesion === j?.sesion) return cargado?.ctrl;
  cargado?.ctrl.termina?.();
  document.querySelector('#css-juego')?.remove();
  cargado = null;
  delete document.body.dataset.juego;
  if (!j) return null;
  const mod = await import(`/juegos/${j.id}/${lado}.js`);
  if (j.estilo) document.head.insertAdjacentHTML('beforeend', `<link id="css-juego" rel="stylesheet" href="/juegos/${j.id}/estilo.css">`);
  document.body.dataset.juego = j.id;
  cargado = { sesion: j.sesion, ctrl: mod.default(hacerCtx(j)) };
  return cargado.ctrl;
}
