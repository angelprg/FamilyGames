import { $, esc, buscar, lista } from '/comun.js';
import { gato } from '/gatos.js';

const SE_TAPA = 15000;
export default function crear({ app, pintar, aviso, enviar, actualizar }) {
  let e = null, antes = '', tapar = 0;
  const nombre = (id) => esc(buscar(e, id).nombre);
  const mandar = async (tipo, datos) => {
    app.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    try { await enviar(tipo, datos); aviso(''); } catch (x) { antes = ''; if (x.codigo !== 409) aviso(x.codigo ? x.message : 'No se pudo enviar. Revisa el wifi e intenta otra vez'); }
    actualizar();
  };
  // Por fuera se ve igual para todos; se tapa solo para que nadie lo lea de reojo.
  const libreta = () => '<button class="boton" id="ver" aria-expanded="false">Ver mi libreta secreta</button><div class="libreta" hidden></div>';
  function activar() {
    const b = $('#ver'), l = $('.libreta'), s = e.secreto;
    l.innerHTML = `<p><b>${s.culpable ? '🐟 Tú te comiste el atún. Que nadie se entere.' : '😇 Eres inocente.'}</b></p>${s.coartada ? `<p>${esc(s.coartada)}</p>` : ''}
      <h2>Dónde estuviste</h2><ul>${s.ruta.map((r) => `<li><b>${r.hora}</b> ${esc(r.lugar)}, ${r.con.length ? `con ${lista(r.con.map(nombre))}` : 'a solas'}</li>`).join('')}</ul>
      ${s.pistas.length ? `<h2>Tus pistas</h2><ul>${s.pistas.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}${s.hallazgos.length ? `<h2>Lo que investigaste</h2><ul>${s.hallazgos.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}`;
    const poner = (abierta) => { clearTimeout(tapar); l.hidden = !abierta; b.textContent = abierta ? 'Tapar' : 'Ver mi libreta secreta'; b.setAttribute('aria-expanded', abierta); if (abierta) tapar = setTimeout(() => poner(false), SE_TAPA); };
    b.onclick = () => poner(l.hidden);
  }
  const mira = () => pintar(`<div class="gatote">${gato(buscar(e, e.yo).gato, 'guino')}</div><h1>Llegaste a medio caso</h1><p>Escucha y sospecha. Entras en el siguiente.</p>`, 'lila');

  function intro() {
    pintar(`<p>Caso ${e.caso}</p><h1 class="medio">${esc(e.titulo)}</h1><p>Abre tu libreta sin que nadie la vea: dice si fuiste tú.</p>${libreta()}`, 'azul');
    activar();
  }
  function platica() {
    const consejo = ['Cuenten dónde estuvieron y compartan sus pistas. Quien se comió el atún va a mentir.', 'Hay pistas nuevas. Comparen: ¿quién se contradice?', 'Última ronda. ¿Quién no tiene coartada y coincide con las señas?'][e.ronda - 1];
    pintar(`<p>Ronda ${e.ronda} de ${e.rondas}</p><h1 class="medio">${e.ronda === 1 ? 'Tienes una pista nueva' : 'Revisa tu libreta'}</h1><p>${consejo}</p>${libreta()}`, 'azul');
    activar();
  }
  function investigar() {
    if (e.listos.includes(e.yo)) return pintar(`<div class="gatote">${gato(buscar(e, e.yo).gato, 'guino')}</div><h1>Investigando…</h1><p>El resultado quedará en tu libreta.</p>`, 'lila');
    pintar(`<h1 class="medio">Investiga un lugar y una hora</h1><p>Sabrás cuántos gatos hubo ahí, pero no quiénes.</p><div class="mapa"><span></span>${e.horas.map((h) => `<b>${h}</b>`).join('')}${e.lugares.map((l, i) => `<span>${esc(l)}</span>${e.horas.map((h, k) => `<button data-l="${i}" data-h="${k}" aria-label="${esc(l)} a las ${h}">🔍</button>`).join('')}`).join('')}</div>`, 'menta');
    app.querySelectorAll('.mapa button').forEach((b) => b.onclick = () => mandar('investigar', { ronda: e.ronda, lugar: Number(b.dataset.l), hora: Number(b.dataset.h) }));
  }
  function acusar() {
    if (e.listos.includes(e.yo)) return pintar(`<div class="gatote">${gato(buscar(e, e.yo).gato, 'normal')}</div><h1>Acusación guardada</h1><p>Ya no hay vuelta atrás.</p>`, 'lila');
    pintar(`<h1 class="medio">¿Quién se comió el atún?</h1><p>Solo puedes acusar una vez.</p><div class="ops gente">${e.sospechosos.filter((s) => s.id !== e.yo).map((s) => `<button data-id="${s.id}">${gato(buscar(e, s.id).gato)}${nombre(s.id)}</button>`).join('')}</div>${libreta()}`, 'rosa');
    activar();
    app.querySelectorAll('.ops button').forEach((b) => b.onclick = () => mandar('acusar', { a: b.dataset.id }));
  }
  function solucion() {
    const s = e.solucion, yo = e.tabla.find((x) => x.id === e.yo), fui = s.culpable === e.yo, bien = fui ? !s.atrapado : yo.ganados >= 2;
    pintar(`<div class="gatote">${gato(buscar(e, e.yo).gato, bien ? 'feliz' : 'triste')}</div><h1>${fui ? (s.atrapado ? 'Te atraparon' : '¡Te saliste con la tuya!') : bien ? '¡Lo sabías!' : `Fue ${nombre(s.culpable)}`}</h1><p>Ganaste ${yo.ganados} ${yo.ganados === 1 ? 'punto' : 'puntos'}. Llevas ${yo.puntos}.</p>`, bien ? 'lima' : 'rosa');
  }
  return {
    pintar(vista) {
      e = vista;
      const clave = JSON.stringify([e.paso, e.listos?.includes(e.yo), e.juega]);
      if (clave === antes) return;
      antes = clave;
      clearTimeout(tapar);
      if (!e.juega) mira(); else ({ intro, platica, investigar, acusar, solucion })[e.fase]();
    },
    termina() { clearTimeout(tapar); },
  };
}
