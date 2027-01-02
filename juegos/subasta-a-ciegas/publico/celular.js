import { $, esc, buscar } from '/comun.js';
import { gato } from '/gatos.js';

export default function crear({ app, pintar, aviso, enviar, actualizar }) {
  let e = null, antes = '';
  const nombre = (id) => esc(buscar(e, id).nombre);
  const mandar = async (tipo, datos) => {
    app.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    try { await enviar(tipo, datos); aviso(''); } catch (x) { antes = ''; if (x.codigo !== 409) aviso(x.codigo ? x.message : 'No se pudo enviar. Revisa el wifi e intenta otra vez'); }
    actualizar();
  };
  const bolsa = () => `<div class="nube"><span class="ficha">🟤 <b>${e.croquetas}</b> croquetas</span><span class="ficha">🐟 <b>${e.tabla.find((x) => x.id === e.yo).atunes}</b> atunes</span>${e.doble ? '<span class="ficha">🌿 Próximo tesoro doble</span>' : ''}${e.escudo ? '<span class="ficha">🛡️ Siete vidas</span>' : ''}</div>`;

  function reglas() {
    pintar(`<div class="gatote">${gato(buscar(e, e.yo).gato, 'guino')}</div><h1>Subasta a ciegas</h1><p>Tienes <b>${e.croquetas} croquetas</b> para pujar por cajas misteriosas. Gana quien junte más atunes.</p><p>Tapa tu celular cuando pujes: junto a ti hay gatos muy chismosos.</p>`, 'menta');
  }
  function puja() {
    if (e.yaPuje) return pintar(`<div class="gatote">${gato(buscar(e, e.yo).gato, 'guino')}</div><h1>Puja guardada</h1><p>Pon cara de póker.</p>${bolsa()}`, 'lila');
    const huelo = e.nariz === e.yo;
    pintar(`${bolsa()}${huelo ? '<button class="oler">👃 Mantén presionado para oler la caja</button><p>Solo tú lo sabes. Cuéntales la verdad… o no.</p>' : `<p><b>${nombre(e.nariz)}</b> ya olió la caja. ¿Le crees?</p>`}
      <div class="num">0</div><input type="range" min="0" max="${e.croquetas}" value="0" aria-label="Cuántas croquetas pujas"><div class="ajuste"><button data-d="-5">−5</button><button data-d="-1">−1</button><button data-d="1">+1</button><button data-d="5">+5</button></div>
      <div class="fondo"><button class="boton" id="pujar">No pujar</button></div>`, 'naranja');
    const inp = app.querySelector('input'), ver = () => { app.querySelector('.num').textContent = inp.value; $('#pujar').textContent = Number(inp.value) ? `Pujar ${inp.value} croquetas` : 'No pujar'; };
    inp.oninput = ver;
    app.querySelectorAll('[data-d]').forEach((b) => b.onclick = () => { inp.value = Number(inp.value) + Number(b.dataset.d); ver(); });
    $('#pujar').onclick = () => mandar('pujar', { n: e.n, cuanto: Number(inp.value) });
    const o = app.querySelector('.oler');
    if (!o) return;
    const { dibujo, nombre: que, detalle } = e.olor, tapada = o.innerHTML;
    const tapar = () => { o.innerHTML = tapada; o.classList.remove('abierta'); };
    o.onpointerdown = () => { o.innerHTML = `${dibujo} ${esc(que)}<br><small>${esc(detalle)}</small>`; o.classList.add('abierta'); };
    o.onpointerup = o.onpointerleave = o.onpointercancel = tapar;
    o.oncontextmenu = (ev) => ev.preventDefault();
  }
  function blanco() {
    if (e.resultado.gana !== e.yo) return pintar(`<h1>${nombre(e.resultado.gana)} está eligiendo a su víctima</h1><p>Haz cara de inocente.</p>${bolsa()}`, 'lila');
    pintar(`<p>Te salió ${e.caja.dibujo} <b>${esc(e.caja.nombre)}</b></p><h1 class="medio">${esc(e.caja.detalle[0].toUpperCase() + e.caja.detalle.slice(1))}. ¿A quién?</h1><div class="ops gente">${e.jugadores.filter((j) => j.id !== e.yo).map((j) => `<button data-id="${j.id}">${gato(j.gato)}${esc(j.nombre)}</button>`).join('')}</div>`, 'rosa');
    app.querySelectorAll('.ops button').forEach((b) => b.onclick = () => mandar('blanco', { a: b.dataset.id }));
  }
  function revelar() {
    const r = e.resultado, gane = r.gana === e.yo, mia = r.pujas.find((x) => x.id === e.yo), victima = r.blanco === e.yo;
    const titulo = gane ? `${e.caja.dibujo} ${esc(e.caja.nombre)}` : victima ? `¡${nombre(r.gana)} te usó ${esc(e.caja.nombre)}!` : mia?.cancelada ? 'Empataste y se canceló' : r.gana ? `Se la llevó ${nombre(r.gana)}` : 'Nadie se la llevó';
    pintar(`<div class="gatote">${gato(buscar(e, e.yo).gato, gane && e.caja.tipo !== 'trampa' ? 'feliz' : gane || victima ? 'triste' : 'normal')}</div><h1 class="medio">${titulo}</h1>${gane ? `<p>${esc(e.caja.detalle)}. Pagaste ${r.pago}.</p>` : ''}${(gane || victima) && r.nota ? `<p>${esc(r.nota)}</p>` : ''}${bolsa()}`, gane ? (e.caja.tipo === 'trampa' ? 'rosa' : 'lima') : victima ? 'rosa' : 'azul');
  }
  function final() {
    const x = e.tabla.find((t) => t.id === e.yo);
    pintar(`<div class="tarjeta"><div class="gatote">${gato(buscar(e, e.yo).gato, x.lugar === 1 ? 'feliz' : 'guino')}</div><h1>${x.lugar === 1 ? '¡Magnate del atún!' : `Lugar ${x.lugar}`}</h1>
      <dl><div><dt>Atunes ganados</dt><dd>${x.atunes}</dd></div><div><dt>Por ${e.croquetas} croquetas que te sobraron</dt><dd>+${x.extra}</dd></div><div><dt>Total</dt><dd>${x.total}</dd></div></dl></div>`, 'lila');
  }
  return {
    pintar(vista) {
      e = vista;
      const clave = JSON.stringify([e.paso, e.yaPuje]);
      if (clave === antes) return;
      antes = clave;
      ({ reglas, puja, blanco, revelar, final })[e.fase]();
    },
  };
}
