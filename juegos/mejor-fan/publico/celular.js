import { $, esc, buscar } from '/comun.js';
import { gato } from '/gatos.js';

export default function crear({ app, pintar, aviso, enviar, actualizar }) {
  let e = null, antes = '';
  const mandar = async (tipo, datos) => {
    try { await enviar(tipo, datos); aviso(''); } catch (x) { if (x.codigo !== 409) aviso(x.codigo ? x.message : 'No se pudo enviar. Revisa el wifi e intenta otra vez'); }
    actualizar();
  };

  function elegir() {
    const x = e.eleccion, yo = buscar(e, e.yo);
    if (x.estado === 'listo') {
      pintar(`<div class="gatote">${gato(yo.gato, 'feliz')}</div><p>Vas a defender a</p><h1>${esc(x.artista)}</h1><p>Espera a que empiece en la pantalla principal.</p>
        <div class="fondo"><button class="liso" id="cambiar">Cambiar de artista</button></div>`, 'menta');
      $('#cambiar').onclick = () => mandar('cambiar');
      return;
    }
    if (x.estado === 'buscando' || x.estado === 'cargando') {
      pintar(`<div class="gatote">${gato(yo.gato, 'guino')}</div><h1 class="medio">${x.estado === 'buscando' ? 'Buscando…' : `Preparando preguntas de ${esc(x.artista)}…`}</h1><p>Puede tardar un poco si todos buscan a la vez.</p>
        <div class="fondo"><button class="liso" id="cambiar">Cancelar</button></div>`, 'azul');
      $('#cambiar').onclick = () => mandar('cambiar');
      return;
    }
    if (x.estado === 'resultados') {
      pintar(`<h1 class="medio">¿Cuál es?</h1><div class="ops">${x.resultados.map((a) => `<button data-id="${a.id}">${esc(a.nombre)} <small>${esc(a.detalle)}</small></button>`).join('')}</div>
        <div class="fondo"><button class="liso" id="cambiar">Ninguno, buscar otra vez</button></div>`, 'azul');
      app.querySelectorAll('.ops button').forEach((b) => b.onclick = () => mandar('elegir', { id: Number(b.dataset.id) }));
      $('#cambiar').onclick = () => mandar('cambiar');
      return;
    }
    pintar(`<h1>¿De quién eres fan?</h1><p>Te haremos ${e.porJugador} preguntas sobre tu artista. Elige a quien de verdad te sepas.</p>
      <form style="display:contents"><input type="text" maxlength="60" placeholder="Cantante o banda" aria-label="Cantante o banda" autocomplete="off" enterkeyhint="search" required>
      ${x.error ? `<p role="alert"><b>${esc(x.error)}</b></p>` : ''}<div class="fondo"><button class="boton">Buscar</button></div></form>`, '');
    app.querySelector('form').onsubmit = (ev) => { ev.preventDefault(); mandar('buscar', { texto: app.querySelector('input').value }); };
  }

  function pregunta() {
    const r = e.ronda, mia = r.fan === e.yo, fan = buscar(e, r.fan), c = mia ? 'lima' : 'lila', ya = r.miRespuesta !== null;
    pintar(`<p>${mia ? `<b>¡Te toca!</b> Pregunta de ${esc(r.artista)}` : `Le toca a <b>${esc(fan.nombre)}</b>, fan de ${esc(r.artista)}. ¿Tú te la sabes?`}</p>
      <h1 class="medio">${esc(r.texto)}</h1>${r.conAudio ? '<p>Suena en la pantalla principal.</p>' : ''}
      <div class="ops">${r.opciones.map((o, k) => `<button data-k="${k}" class="${k === r.miRespuesta ? 'si' : ''}" ${ya ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>
      <p>${ya ? 'Respuesta guardada.' : mia ? 'Solo tienes un intento.' : 'No suma para ganar, pero sí para el título de metiche.'}</p>`, c);
    app.querySelectorAll('.ops button').forEach((b) => b.onclick = () => {
      app.querySelectorAll('.ops button').forEach((x) => { x.disabled = true; });
      antes = ''; // si falla el envío, se repinta con los botones activos
      mandar('responder', { n: r.n, opcion: Number(b.dataset.k) });
    });
  }

  function revelar() {
    const r = e.ronda, yo = buscar(e, e.yo), bien = r.miRespuesta === r.correcta;
    const mio = e.tabla.find((x) => x.id === e.yo);
    pintar(`<div class="gatote">${gato(yo.gato, bien ? 'feliz' : 'triste')}</div><h1>${bien ? '¡Correcto!' : r.miRespuesta === null ? 'Se acabó el tiempo' : 'Nop'}</h1>
      <p>Era</p><h1 class="medio">${esc(r.opciones[r.correcta])}</h1>${r.nota ? `<p>${esc(r.nota)}</p>` : ''}
      ${mio ? `<div class="fondo"><p>Llevas <b>${mio.aciertos}</b> de tu artista.</p></div>` : ''}`, bien ? 'lima' : 'rosa');
  }

  function final() {
    const yo = buscar(e, e.yo), i = e.tabla.findIndex((x) => x.id === e.yo), mio = e.tabla[i];
    if (!mio) return pintar(`<div class="gatote">${gato(yo.gato)}</div><h1>Ganó ${esc(buscar(e, e.tabla[0].id).nombre)}</h1><p>En la siguiente, elige a tu artista a tiempo.</p>`, 'lila');
    const frase = mio.aciertos === e.porJugador ? 'Perfecto. Fan de hueso colorado.' : mio.aciertos >= 3 ? 'Sí te la sabes.' : mio.aciertos ? 'Fan de ratos.' : 'Ese póster era de adorno.';
    pintar(`<p><b>${esc(yo.nombre)}, fan de ${esc(mio.artista)}</b></p><div class="tarjeta"><div class="gatote">${gato(yo.gato, i ? 'guino' : 'feliz')}</div><h1>${i ? `Lugar ${i + 1}` : '¡Eres el mejor fan!'}</h1><p>${frase}</p>
      <dl><div><dt>Respuestas correctas</dt><dd>${mio.aciertos} de ${e.porJugador}</dd></div>${mio.aciertos ? `<div><dt>Tiempo en tus aciertos</dt><dd>${mio.segundos} s</dd></div>` : ''}</dl></div>`, 'lila');
  }

  return {
    pintar(vista) {
      e = vista;
      const clave = JSON.stringify([e.paso, e.eleccion, e.ronda?.miRespuesta]);
      if (clave === antes) return;
      antes = clave;
      ({ elegir, pregunta, revelar, final })[e.fase]();
    },
  };
}
