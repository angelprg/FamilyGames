let e = null, antes = '', pasoPintado = '', cual = 0;
const app = $('#app'), sig = $('#sig'), pie = $('#pie');
const q = (id) => buscar(e, id);
const qr = (url) => { const c = qrcode(0, 'M'); c.addData(url); c.make(); return c.createSvgTag({ cellSize: 8, margin: 0, scalable: true }); };

function cuestionario() {
  color('');
  const url = e.urls[cual % e.urls.length], listos = e.jugadores.filter((j) => j.listo).length, faltan = e.jugadores.length - listos;
  app.innerHTML = `<div class="entrada"><div><div class="camada">${[0, 1, 5, 4, 8].map((k, i) => gato(k, i === 2 ? 'guino' : 'normal')).join('')}</div><h1>Gato encerrado</h1><h2>Escanea, contesta 10 preguntas y no le enseñes a nadie.</h2>
    <div class="nube">${e.jugadores.map((j) => `<span class="ficha ${j.listo ? '' : 'falta'}">${gato(j.gato)}<b>${esc(j.nombre)}</b><small>${j.listo ? '✓' : `${j.hechas}/${e.totalPreguntas}`}</small><button data-id="${j.id}" aria-label="Sacar a ${esc(j.nombre)}">×</button></span>`).join('')}</div></div>
    <div class="qr">${url ? `${qr(url)}<b>${esc(url.replace('http://', ''))}</b>` : '<b>No encontré una red. Conecta la compu al wifi.</b>'}${e.urls.length > 1 ? '<br><button class="liso" id="otra">¿No abre? Probar otra dirección</button>' : ''}</div></div>`;
  app.querySelectorAll('[data-id]').forEach((b) => b.onclick = () => { if (confirm(`${b.getAttribute('aria-label')}?`)) pedir('/api/sacar', { id: b.dataset.id }).then(consultar, (x) => aviso(x.message)); });
  if ($('#otra')) $('#otra').onclick = () => { cual++; cuestionario(); };
  pie.textContent = listos < e.minimo ? `Se necesitan al menos ${e.minimo} con el cuestionario completo. Van ${listos}.` : faltan ? `${faltan > 1 ? 'Faltan' : 'Falta'} ${faltan} por terminar. Si empiezas ya, podrán votar pero no saldrán en las rondas.` : 'Ya están todos.';
  sig.textContent = 'Empezar las rondas';
  sig.disabled = listos < e.minimo;
}
const titulo = (r) => `<h2>${esc(r.arriba)}</h2><h1 class="${r.titulo.length > 22 ? 'largo' : ''}">${esc(r.titulo)}</h1>`;

function votar() {
  const r = e.ronda;
  color(COLORES[r.n % COLORES.length]);
  app.innerHTML = `${titulo(r)}<h2>${r.tipo === 'escala' ? 'Voten en su celular' : '¿Quién lo contestó? Voten en su celular'}</h2>
    <div class="nube">${r.votaron.map((id) => ficha(q(id), '<small>ya votó</small>')).join('')}</div>`;
  pie.textContent = `Ronda ${r.n + 1} de ${r.total} · ${r.votaron.length} de ${r.votantes} votos`;
  sig.textContent = 'Revelar ya';
}

function revelar() {
  const r = e.ronda;
  const nombres = lista(r.sujetos.map((id) => `${gato(q(id).gato)} ${esc(q(id).nombre)}`));
  let detalle = '';
  if (r.tipo === 'escala') {
    detalle = `<div class="barras">${[...r.valores].sort((a, b) => b.v - a.v).map(({ id, v }) => `<div class="barra ${r.sujetos.includes(id) ? 'gana' : ''}"><b>${gato(q(id).gato)} ${esc(q(id).nombre)}</b><div><i style="width:${v * 0.9}%"></i>${v}</div></div>`).join('')}</div>`;
  } else if (r.valores) {
    detalle = `<div class="nube">${r.valores.filter((x) => !r.sujetos.includes(x.id)).map(({ id, v }) => ficha(q(id), `<small>${esc(v)}</small>`)).join('')}</div>`;
  }
  const votos = Object.entries(r.votos).map(([de, a]) => { const ok = r.sujetos.includes(a); return `<span class="${ok ? '' : 'mal'}">${ok ? '✓' : '✗'} ${esc(q(de).nombre)} votó por ${esc(q(a).nombre)}</span>`; }).join('');
  app.innerHTML = `<h2>${esc(r.arriba)} ${esc(r.titulo)}</h2><h1 class="${r.sujetos.length > 1 ? 'largo' : ''}">${nombres}</h1>${detalle}<div class="votos">${votos || 'Nadie votó.'}</div>`;
  const top = ranking(e)[0];
  pie.textContent = top.puntos ? `Va ganando ${top.nombre} con ${top.puntos} puntos` : '';
  sig.textContent = r.n + 1 < r.total ? 'Siguiente ronda' : 'Ver el Wrapped';
}

function final() {
  const w = e.wrapped;
  color('lila');
  app.innerHTML = `<h1 class="largo">El Wrapped de la familia</h1><div class="final"><section><h2>Quién conoce mejor a los demás</h2>
    <div class="podio">${ranking(e).map((j) => `<div><span>${lugar(e, j)}</span><span>${gato(j.gato)} ${esc(j.nombre)}</span><span>${j.puntos}</span></div>`).join('')}</div></section>
    <section><h2>Almas gemelas</h2><p>${ficha(q(w.gemelos.a))} ${ficha(q(w.gemelos.b))} coinciden en ${w.gemelos.pct}%</p>
    <h2>Polos opuestos</h2><p>${ficha(q(w.opuestos.a))} ${ficha(q(w.opuestos.b))} coinciden en ${w.opuestos.pct}%</p>
    <h2>Los títulos de hoy</h2><div class="titulos">${Object.entries(w.personas).map(([id, p]) => `<p>${p.titulo[0]} <b>${esc(q(id).nombre)}</b>, ${p.titulo[1]}</p>`).join('')}</div></section></div>`;
  pie.textContent = 'Cada quien tiene su tarjeta en el celular.';
  sig.textContent = 'Otra partida';
}

async function mirar() {
  const d = await pedir('/api/pantalla'), clave = JSON.stringify(d);
  if (clave === antes) return;
  antes = clave; e = d;
  sig.disabled = false;
  ({ cuestionario, votar, revelar, final })[e.fase]();
  if (pasoPintado !== e.paso) { pasoPintado = e.paso; app.classList.remove('sube'); void app.offsetWidth; app.classList.add('sube'); } else app.classList.remove('sube');
}
sig.onclick = async () => {
  const faltan = e.jugadores.filter((j) => !j.listo).length;
  if (e.fase === 'cuestionario' && faltan && !confirm(`${faltan > 1 ? 'Faltan' : 'Falta'} ${faltan} por terminar. ¿Empezar sin esas respuestas?`)) return;
  sig.disabled = true;
  try { await pedir('/api/avanzar', { paso: e.paso }); aviso(''); } catch (x) { aviso(x.codigo ? x.message : 'No pude avanzar, intenta otra vez'); }
  sig.disabled = false;
  consultar();
};
const consultar = vigilar(mirar);
