// En modo privado localStorage puede fallar; el juego sigue, solo no recuerda al recargar.
const caja = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
let token = caja.get('token');
let e = null, antes = '', paso = null, partida = null;
const app = $('#app');

function pintar(html, c) {
  app.innerHTML = html;
  app.classList.remove('sube'); void app.offsetWidth; app.classList.add('sube');
  color(c);
  scrollTo(0, 0);
}

function pantallaEntrar() {
  antes = 'entrar';
  let mio = Math.floor(Math.random() * GATOS.length);
  pintar(`<h1>Gato encerrado</h1><p>Contesta 10 preguntas sobre tus gustos. Luego, a adivinar qué gato dijo qué.</p>
    <form style="display:contents"><input type="text" maxlength="16" placeholder="Tu nombre" aria-label="Tu nombre" autocomplete="off" required>
    <div class="emojis">${GATOS.map((g, k) => `<button type="button" aria-label="Gato ${g.n}" class="${k === mio ? 'si' : ''}">${gato(k)}</button>`).join('')}</div>
    <div class="fondo"><button class="boton">Entrar</button></div></form>`, '');
  app.querySelectorAll('.emojis button').forEach((b, k) => b.onclick = () => {
    app.querySelector('.emojis .si').classList.remove('si'); b.classList.add('si'); mio = k;
  });
  app.querySelector('form').onsubmit = async (ev) => {
    ev.preventDefault();
    const nombre = app.querySelector('input').value;
    const entrar = async (soyYo) => { token = (await pedir('/api/entrar', { nombre, gato: mio, soyYo })).token; caja.set('token', token); aviso(''); consultar(); };
    try { await entrar(false); } catch (err) {
      if (err.codigo === 409 && confirm(`${err.message}. ¿Eres tú y quieres continuar donde te quedaste?\n\nSi no eres tú, cancela y usa otro nombre.`)) return entrar(true).catch((x) => aviso(x.message));
      aviso(err.codigo ? err.message : 'No pude conectar con la compu');
    }
  };
}

function pantallaPregunta() {
  const i = paso, p = e.preguntas[i], previa = e.respuestas[i];
  let valor = previa;
  const cuerpo = p.tipo === 'escala'
    ? `<p>¿Qué tanto te gusta…?</p><h1>${esc(p.texto)}</h1><div><div class="num grande">${previa ?? '?'}</div>
       <input type="range" min="0" max="100" value="${previa ?? 50}" aria-label="Qué tanto te gusta ${esc(p.texto)}, de 0 a 100"><div class="puntas"><span>Para nada</span><span>Me fascina</span></div></div>`
    : p.tipo === 'opcion'
      ? `<h1 class="medio">${esc(p.texto)}</h1><div class="ops">${p.ops.map((o, k) => `<button data-k="${k}" class="${k === previa ? 'si' : ''}">${esc(o)}</button>`).join('')}</div>`
      : `<h1 class="medio">${esc(p.texto)}</h1><input type="text" maxlength="80" placeholder="Tu respuesta" aria-label="Tu respuesta" autocomplete="off" enterkeyhint="next" value="${esc(previa ?? '')}"><p>Que no se note que eres tú: la van a leer todos.</p>`;
  pintar(`<div class="avance" role="img" aria-label="Pregunta ${i + 1} de ${e.preguntas.length}">${e.preguntas.map((_, k) => `<i class="${k <= i ? 'si' : ''}"></i>`).join('')}</div>${cuerpo}
    <div class="fondo"><button class="boton" id="sig">${i + 1 < e.preguntas.length ? 'Siguiente' : 'Terminar'}</button>${i ? '<button class="liso" id="atras">Atrás</button>' : ''}</div>`, COLORES[i % COLORES.length]);
  const sig = $('#sig'), vacio = () => valor === undefined || (typeof valor === 'string' && !valor.trim());
  sig.disabled = vacio();
  const poner = (v) => { valor = v; sig.disabled = vacio(); };
  const rango = app.querySelector('[type=range]'), texto = app.querySelector('[type=text]');
  if (rango) { rango.oninput = rango.onpointerup = () => { poner(Number(rango.value)); app.querySelector('.num').textContent = valor; }; }
  if (texto) { texto.oninput = () => poner(texto.value); texto.onkeydown = (k) => { if (k.key === 'Enter') sig.click(); }; }
  app.querySelectorAll('.ops button').forEach((b) => b.onclick = () => { app.querySelector('.ops .si')?.classList.remove('si'); b.classList.add('si'); poner(Number(b.dataset.k)); });
  if ($('#atras')) $('#atras').onclick = () => { paso--; pantallaPregunta(); };
  sig.onclick = async () => {
    sig.disabled = true;
    try {
      await pedir('/api/responder', { i, valor }, token);
      aviso('');
      e.respuestas[i] = valor;
      paso = i + 1;
      if (paso < e.preguntas.length) pantallaPregunta(); else { antes = ''; consultar(); }
    } catch (err) { aviso(err.codigo ? err.message : 'No se guardó. Revisa el wifi e intenta de nuevo'); sig.disabled = false; }
  };
}

function pantallaEspera() {
  const faltan = e.jugadores.filter((j) => !j.listo);
  pintar(`<div class="gatote">${gato(buscar(e, e.yo).gato, 'feliz')}</div><h1>¡Listo!</h1><p>${faltan.length ? 'Todavía contestando:' : 'Ya están todos. Mira la pantalla principal.'}</p>
    <div class="nube">${faltan.map((j) => ficha(j, `<small>${j.hechas}/${e.totalPreguntas}</small>`)).join('')}</div>
    <div class="fondo"><button class="liso" id="cambiar">Cambiar mis respuestas</button></div>`, 'menta');
  $('#cambiar').onclick = () => { paso = 0; pantallaPregunta(); };
}

function pantallaVotar() {
  const r = e.ronda, c = COLORES[r.n % COLORES.length];
  const cabeza = `<p>Ronda ${r.n + 1} de ${r.total}</p><p><b>${esc(r.arriba)}</b></p><h1 class="medio">${esc(r.titulo)}</h1>`;
  if (r.esTuya) return pintar(`${cabeza}<div class="gatote">${gato(buscar(e, e.yo).gato, 'guino')}</div><h1>Esta es tuya</h1><p>Pon cara de gato inocente. Ganas 25 puntos por cada persona que no te descubra.</p>`, c);
  const ids = r.opciones.filter((id) => r.tipo === 'escala' || id !== e.yo);
  pintar(`${cabeza}<div class="ops gente">${ids.map((id) => { const j = buscar(e, id); return `<button data-id="${id}" aria-pressed="${id === r.miVoto}" class="${id === r.miVoto ? 'si' : ''}">${gato(j.gato)}${esc(j.nombre)}${id === e.yo ? ' (yo)' : ''}</button>`; }).join('')}</div>
    <p>${r.miVoto ? 'Voto guardado. Puedes cambiarlo mientras faltan los demás.' : 'Toca a quien creas.'}</p>`, c);
  app.querySelectorAll('.ops button').forEach((b) => b.onclick = async () => {
    try { await pedir('/api/votar', { n: r.n, por: b.dataset.id }, token); aviso(''); } catch (err) { if (err.codigo !== 409) aviso('No se guardó tu voto, intenta otra vez'); }
    consultar();
  });
}

function pantallaRevelar() {
  const r = e.ronda, yo = buscar(e, e.yo), gane = r.ganados[e.yo] || 0;
  const frase = r.esTuya ? (gane ? 'Los engañaste' : 'Te descubrieron') : !r.miVoto ? 'No votaste' : gane ? '¡Le atinaste!' : 'Nop';
  pintar(`<div class="gatote">${gato(yo.gato, gane ? 'feliz' : 'triste')}</div><h1>${frase}</h1><p>${r.sujetos.length > 1 ? 'Eran' : 'Era'}</p><div class="nube">${r.sujetos.map((id) => ficha(buscar(e, id))).join('')}</div>
    <div class="num grande">+${gane}</div><div class="fondo"><p>Llevas <b>${yo.puntos} puntos</b> y vas en el lugar ${lugar(e, yo)}.</p></div>`, gane ? 'lima' : 'rosa');
}

function pantallaFinal() {
  const yo = buscar(e, e.yo), w = e.wrapped.personas[e.yo];
  if (!w) return pintar(`<h1>Terminaste con ${yo.puntos} puntos</h1><p>Entraste con el juego empezado. En la siguiente partida te toca tu Wrapped.</p>`, 'lila');
  const q = (id) => { const j = buscar(e, id); return `${gato(j.gato)} ${esc(j.nombre)}`; };
  pintar(`<p><b>El Wrapped de ${esc(yo.nombre)}</b></p><div class="tarjeta"><div class="gatote">${gato(yo.gato, 'feliz')}</div><h1>${w.titulo[1]}</h1><p>${w.titulo[2]}</p><dl>
    <div><dt>Resultado</dt><dd>${yo.puntos} puntos, lugar ${lugar(e, yo)}</dd></div>
    <div><dt>Adivinaste</dt><dd>${w.aciertos} de ${w.votadas} rondas</dd></div>
    <div><dt>Con quien más coinciden tus gustos</dt><dd>${q(w.gemelo.id)}, ${w.gemelo.pct}%</dd></div>
    <div><dt>Quien más te descubrió</dt><dd>${w.teConoce ? `${q(w.teConoce.id)}, ${w.teConoce.veces} ${w.teConoce.veces > 1 ? 'veces' : 'vez'}` : 'Nadie. El gato sigue encerrado'}</dd></div>
    <div><dt>Lo que más te gustó de la lista</dt><dd>${esc(w.ama.cosa)} (${w.ama.v})</dd></div>
    <div><dt>Lo que menos</dt><dd>${esc(w.odia.cosa)} (${w.odia.v})</dd></div></dl></div><p>Tómale captura y presúmela.</p>`, 'lila');
}

async function mirar() {
  if (!token) { if (antes !== 'entrar') pantallaEntrar(); return; }
  const usado = token;
  let d;
  try { d = await pedir('/api/yo', null, token); } catch (err) {
    if (err.codigo !== 401) throw err;
    if (usado === token) token = null;
    return mirar();
  }
  e = d;
  if (partida !== e.partida) { partida = e.partida; paso = null; antes = ''; }
  if (e.fase === 'cuestionario') {
    if (paso === null) { const i = e.preguntas.findIndex((_, k) => !(k in e.respuestas)); paso = i < 0 ? e.preguntas.length : i; }
    if (paso < e.preguntas.length) { if (antes !== 'preguntas') { antes = 'preguntas'; pantallaPregunta(); } return; }
  }
  // Solo repinta si cambió algo que este celular muestra.
  const clave = JSON.stringify([e.paso, e.ronda?.miVoto, e.fase === 'cuestionario' && e.jugadores]);
  if (clave === antes) return;
  antes = clave;
  ({ cuestionario: pantallaEspera, votar: pantallaVotar, revelar: pantallaRevelar, final: pantallaFinal })[e.fase]();
}
const consultar = vigilar(mirar);
