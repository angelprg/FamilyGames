import { $, esc, COLORES, color, buscar, ficha } from '/comun.js';
import { gato } from '/gatos.js';

export default function crear({ app, pie, boton, aviso, enviar, actualizar, animar }) {
  let e = null, sonando = '';
  const audio = new Audio();
  const tocar = () => { audio.currentTime = 0; audio.play().then(() => aviso(''), (x) => { if (x.name !== 'AbortError') aviso(x.name === 'NotAllowedError' ? 'El navegador bloqueó el audio. Presiona “Volver a tocar”' : 'No se pudo tocar la canción'); }); };
  // Una sola vez por pregunta, aunque la pantalla se repinte con cada respuesta.
  function musica() {
    const r = e.ronda, url = r?.audio && (e.fase === 'pregunta' || e.fase === 'revelar') ? r.audio : '';
    const clave = url && `${e.paso.split('-')[0]}-${r.n}`;
    if (clave === sonando) return;
    sonando = clave;
    audio.pause();
    aviso('');
    if (url) { audio.src = url; tocar(); }
  }
  const quien = (id) => { const j = buscar(e, id); return `${gato(j.gato)} ${esc(j.nombre)}`; };

  function elegir() {
    color('');
    const listos = e.jugadores.filter((j) => j.listo).length;
    app.innerHTML = `<h1>El mejor fan</h1><h2>Elige a tu artista en el celular. Serán ${e.porJugador} preguntas para cada quien.</h2>
      <div class="nube">${e.jugadores.map((j) => j.listo ? ficha(j, `<small>${esc(j.artista)}</small>`) : ficha(j, '<small>eligiendo…</small>').replace('"ficha"', '"ficha falta"')).join('')}</div>`;
    const faltan = e.jugadores.length - listos;
    pie.textContent = listos < e.minimo ? `Se necesitan al menos ${e.minimo} con artista. ${listos === 1 ? 'Va 1' : `Van ${listos}`}.` : faltan ? `${faltan > 1 ? 'Faltan' : 'Falta'} ${faltan} por elegir.` : e.revisando ? 'Ya están todos. Sigo buscando discos: espera un poco para tener preguntas más variadas.' : 'Ya están todos.';
    boton.textContent = 'Empezar';
    boton.disabled = listos < e.minimo;
  }
  const cabeza = (r) => `<h2>${quien(r.fan)}, fan de ${esc(r.artista)}</h2><h1 class="largo">${esc(r.texto)}</h1>`;

  function pregunta() {
    const r = e.ronda, pasado = Math.max(0, r.segundos - (r.limite - Date.now()) / 1000);
    color(COLORES[r.n % COLORES.length]);
    app.innerHTML = `${cabeza(r)}<div class="opciones">${r.opciones.map((o) => `<div>${esc(o)}</div>`).join('')}</div>
      <div class="tiempo"><i style="animation-duration:${r.segundos}s;animation-delay:-${pasado}s"></i></div>
      <div class="nube">${r.conAudio ? '<button class="boton" id="tocar">Volver a tocar</button>' : ''}${r.contestaron.map((id) => ficha(buscar(e, id), '<small>ya contestó</small>')).join('')}</div>`;
    if ($('#tocar')) $('#tocar').onclick = tocar;
    pie.textContent = `Pregunta ${r.n + 1} de ${r.total}`;
    boton.textContent = 'Revelar ya';
  }

  function revelar() {
    const r = e.ronda, suya = r.respuestas[r.fan], bien = suya === r.correcta, fan = buscar(e, r.fan);
    const metiches = Object.entries(r.respuestas).filter(([id, o]) => id !== r.fan && o === r.correcta).map(([id]) => id);
    app.innerHTML = `<h2>${esc(r.texto)}</h2><div class="opciones">${r.opciones.map((o, k) => `<div class="${k === r.correcta ? 'bien' : 'mal'}">${k === r.correcta ? '✓ ' : ''}${esc(o)}${k === suya ? ` <small>${esc(fan.nombre)}</small>` : ''}</div>`).join('')}</div>
      <h1 class="largo">${gato(fan.gato, bien ? 'feliz' : 'triste')} ${esc(fan.nombre)} ${bien ? 'sí se la supo' : suya === undefined ? 'no contestó' : 'falló'}</h1>${r.nota ? `<h2>${esc(r.nota)}</h2>` : ''}
      ${metiches.length ? `<div class="nube">${bien ? 'También le atinaron' : 'Quien sí le atinó'}: ${metiches.map((id) => ficha(buscar(e, id))).join('')}</div>` : ''}`;
    pie.textContent = e.tabla.map((x) => `${buscar(e, x.id).nombre} ${x.aciertos}`).join(' · ');
    boton.textContent = r.n + 1 < r.total ? 'Siguiente' : 'Ver quién ganó';
  }

  function final() {
    color('lila');
    const g = e.tabla[0];
    app.innerHTML = `<h2>${g.aciertos ? 'El mejor fan es' : 'Nadie le atinó a nada. Gana, por puro orden,'}</h2><h1>${gato(buscar(e, g.id).gato, 'feliz')} ${esc(buscar(e, g.id).nombre)}</h1>
      <div class="podio">${e.tabla.map((x, i) => `<div><span>${i + 1}</span><span>${quien(x.id)} <small>${esc(x.artista)}</small></span><span>${x.aciertos}/${e.porJugador}${x.aciertos ? ` <small>${x.segundos} s</small>` : ''}</span></div>`).join('')}</div>
      ${e.metiches ? `<div class="nube">Gato metiche, con ${e.metiches.aciertos} de artistas ajenos: ${e.metiches.ids.map((id) => ficha(buscar(e, id))).join('')}</div>` : ''}`;
    pie.textContent = 'Si hay empate, gana quien contestó más rápido.';
    boton.textContent = 'Otra partida';
  }

  boton.onclick = async () => {
    const faltan = e.jugadores.filter((j) => !j.listo).length;
    if (e.fase === 'elegir' && faltan && !confirm(`${faltan > 1 ? 'Faltan' : 'Falta'} ${faltan} por elegir artista. ¿Empezar así? Solo podrán jugar de metiches.`)) return;
    boton.disabled = true;
    try { await enviar('avanzar', { paso: e.paso }); aviso(''); } catch (x) { aviso(x.codigo ? x.message : 'No pude avanzar, intenta otra vez'); }
    boton.disabled = false;
    actualizar();
  };
  return {
    pintar(vista) { e = vista; boton.disabled = false; ({ elegir, pregunta, revelar, final })[e.fase](); musica(); animar(e.paso); },
    termina() { audio.pause(); audio.removeAttribute('src'); },
  };
}
