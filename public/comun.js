const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const COLORES = ['rosa', 'lima', 'azul', 'naranja', 'menta', 'lila'];
const color = (c) => { document.body.className = c; };

async function pedir(ruta, cuerpo, token) {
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
function aviso(msg) {
  const a = $('#aviso');
  a.textContent = msg;
  a.hidden = !msg;
}
// Un solo ciclo de consulta; aguanta celulares que se duermen o pierden el wifi.
function vigilar(consultar) {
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
const buscar = (e, id) => e.jugadores.find((j) => j.id === id) || { nombre: '¿?', gato: 0, puntos: 0 };
const ficha = (j, extra = '') => `<span class="ficha">${gato(j.gato)}<b>${esc(j.nombre)}</b>${extra}</span>`;
const ranking = (e) => [...e.jugadores].sort((a, b) => b.puntos - a.puntos);
const lugar = (e, j) => 1 + e.jugadores.filter((x) => x.puntos > j.puntos).length;
const lista = (xs) => xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' y ' + xs.at(-1);
