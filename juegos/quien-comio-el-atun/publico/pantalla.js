import { $, esc, color, buscar, ficha, lista } from '/comun.js';
import { gato } from '/gatos.js';

export default function crear({ app, pie, boton, aviso, enviar, actualizar, animar }) {
  let e = null;
  const nombre = (id) => esc(buscar(e, id).nombre);
  const sospechosos = () => `<div class="sospechosos">${e.sospechosos.map((s) => `<div>${gato(buscar(e, s.id).gato)}<b>${nombre(s.id)}</b>${s.senas.map((x) => `<small>${esc(x)}</small>`).join('')}</div>`).join('')}</div>`;
  const quedan = () => `<span id="reloj" role="timer"></span>`;
  function reloj() {
    const t = $('#reloj');
    if (!t || !e?.limite) return;
    const s = Math.max(0, Math.ceil((e.limite - Date.now()) / 1000)), texto = s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : '¡Tiempo!';
    if (t.textContent !== texto) t.textContent = texto;
  }

  function intro() {
    color('');
    app.innerHTML = `<h1 class="largo">${esc(e.titulo)}</h1><h2>${esc(e.robo)}</h2>
      <p>Una persona de aquí lo hizo, <b>a solas</b>, en: <b>${esc(e.lugares[0])}</b>. Los inocentes dicen la verdad; quien se lo comió puede mentir. Lean su libreta sin enseñarla.</p>${sospechosos()}`;
    pie.textContent = `Caso ${e.caso}. Las señas de cada gato son públicas.`;
    boton.textContent = 'Empezar a interrogar';
  }
  function platica() {
    color('azul');
    const t = ['¿Dónde estaban? ¿Con quién?', '¿Quién se contradice?', 'Última oportunidad para interrogar'][e.ronda - 1];
    app.innerHTML = `<h2>Ronda ${e.ronda} de ${e.rondas} ${quedan()}</h2><h1 class="largo">${t}</h1>${sospechosos()}<p>El robo fue en: <b>${esc(e.lugares[0])}</b>. Quien tuvo compañía a la hora del robo es inocente.</p>`;
    pie.textContent = 'Hablen en voz alta. No se vale enseñar el celular.';
    boton.textContent = e.ronda < e.rondas ? 'Ir a investigar' : 'Hacer la acusación';
    reloj();
  }
  const listos = (texto) => `<div class="nube">${e.sospechosos.map(({ id }) => (e.listos.includes(id) ? ficha(buscar(e, id), `<small>${texto}</small>`) : ficha(buscar(e, id)).replace('"ficha"', '"ficha falta"'))).join('')}</div>`;
  function investigar() {
    color('menta');
    app.innerHTML = `<h2>Investigación secreta ${quedan()}</h2><h1 class="largo">Elijan un lugar y una hora en su celular</h1><h2>Sabrán cuántos gatos hubo ahí. Sirve para cachar coartadas falsas.</h2>${listos('ya investigó')}`;
    pie.textContent = 'También llega una pista nueva.'.repeat(e.ronda === 1);
    boton.textContent = 'Seguir sin esperar';
    reloj();
  }
  function acusar() {
    color('rosa');
    app.innerHTML = `<h2>Acusación final ${quedan()}</h2><h1>¿Quién se comió el atún?</h1>${listos('ya acusó')}`;
    pie.textContent = 'Voten en silencio.';
    boton.textContent = 'Revelar ya';
    reloj();
  }
  function solucion() {
    const s = e.solucion;
    color(s.atrapado ? 'lima' : 'lila');
    app.innerHTML = `<h2>${s.atrapado ? '¡Lo atraparon! Se hizo justicia' : 'Se salió con la suya'}</h2><h1 class="largo">${gato(buscar(e, s.culpable).gato, s.atrapado ? 'triste' : 'feliz')} Fue ${nombre(s.culpable)}, a las ${s.hora}</h1>
      <div class="final"><section><h2>Lo que de verdad pasó</h2><table><tr><th></th>${e.horas.map((h) => `<th>${h}</th>`).join('')}</tr>${s.rutas.map(({ id, ruta }) => `<tr class="${id === s.culpable ? 'culpable' : ''}"><th>${nombre(id)}</th>${ruta.map((r) => `<td>${esc(r.lugar)}${id === s.culpable && r.hora === s.hora ? ' 🐟' : ''}</td>`).join('')}</tr>`).join('')}</table>
        <p>${s.votos.length ? `Acusaciones: ${lista(s.votos.map((v) => `${nombre(v.id)} ${v.votos}`))}.` : 'Nadie acusó a nadie.'}</p></section>
      <section><h2>Marcador</h2><div class="podio">${e.tabla.map((x) => `<div><span>${x.lugar}</span><span>${gato(buscar(e, x.id).gato)} ${nombre(x.id)}</span><span>${x.puntos} <small>+${x.ganados}</small></span></div>`).join('')}</div></section></div>`;
    pie.textContent = 'El marcador se acumula de un caso a otro.';
    boton.textContent = 'Otro caso';
  }
  boton.onclick = async () => {
    boton.disabled = true;
    try { await enviar('avanzar', { paso: e.paso }); aviso(''); } catch (x) { aviso(x.codigo ? x.message : 'No pude avanzar, intenta otra vez'); }
    boton.disabled = false;
    actualizar();
  };
  const cada = setInterval(reloj, 250);
  return { pintar(vista) { e = vista; ({ intro, platica, investigar, acusar, solucion })[e.fase](); animar(e.paso); }, termina() { clearInterval(cada); } };
}
