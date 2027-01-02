import { esc, COLORES, color, buscar, ficha, lista } from '/comun.js';
import { gato } from '/gatos.js';

export default function crear({ app, pie, boton, aviso, enviar, actualizar, animar }) {
  let e = null;
  const nombre = (id) => esc(buscar(e, id).nombre), quien = (id) => `${gato(buscar(e, id).gato)} ${nombre(id)}`;
  const marcador = () => e.tabla.map((x) => `${buscar(e, x.id).nombre} ${x.atunes}`).join(' · ');
  const reloj = () => { const pasado = Math.max(0, e.segundos - (e.limite - Date.now()) / 1000); return `<div class="tiempo"><i style="animation-duration:${e.segundos}s;animation-delay:-${pasado}s"></i></div>`; };

  function reglas() {
    color('');
    app.innerHTML = `<h1>Subasta a ciegas</h1><div class="pasos"><p><b>1.</b> Sale una caja con tres posibles contenidos. Uno es el verdadero.</p><p><b>2.</b> Una persona la huele y sabe cuál es. Puede decir la verdad o mentir.</p><p><b>3.</b> Todos pujan en secreto. Gana la puja más alta, pero <b>si dos ponen lo mismo, se cancelan</b>.</p><p><b>4.</b> Solo paga quien gana. Al final, cada ${e.cambio} croquetas que sobren valen 1 atún.</p></div>`;
    pie.textContent = 'Gana quien junte más atunes.';
    boton.textContent = 'Abrir la subasta';
  }
  function puja() {
    color(COLORES[e.n % COLORES.length]);
    app.innerHTML = `<h2>Caja ${e.n + 1} de ${e.total}. La olió ${quien(e.nariz)}</h2><h1 class="largo">¿Qué hay en la caja?</h1>
      <div class="cajas">${e.opciones.map((o) => `<div class="${o.tipo}"><span>${o.dibujo}</span><b>${esc(o.nombre)}</b><small>${esc(o.detalle)}</small></div>`).join('')}</div>${reloj()}
      <div class="nube">${e.pujaron.map((id) => ficha(buscar(e, id), '<small>ya pujó</small>')).join('')}</div>`;
    pie.textContent = `🐟 ${marcador()}`;
    boton.textContent = 'Cerrar pujas';
  }
  const pujas = () => e.resultado.pujas.length ? `<div class="nube pujas">${e.resultado.pujas.map((p) => `<span class="ficha ${p.cancelada ? 'cancelada' : p.id === e.resultado.gana ? 'gana' : ''}">${quien(p.id)} <b>${p.cuanto}</b></span>`).join('')}</div>` : '';
  const contenido = () => `<div class="cajas sola"><div class="${e.caja.tipo}"><span>${e.caja.dibujo}</span><b>${esc(e.caja.nombre)}</b><small>${esc(e.caja.detalle)}</small></div></div>`;
  function blanco() {
    app.innerHTML = `<h2>Se la lleva ${quien(e.resultado.gana)} por ${e.resultado.pago}</h2>${contenido()}<h1 class="largo">¿Contra quién la usará?</h1>${reloj()}`;
    pie.textContent = `🐟 ${marcador()}`;
    boton.textContent = 'Que sea al azar';
  }
  function revelar() {
    const r = e.resultado;
    app.innerHTML = `<h1 class="largo">${r.gana ? `${quien(r.gana)} se la lleva por ${r.pago}` : r.pujas.length ? 'Todos se cancelaron' : 'Nadie pujó'}</h1>${contenido()}
      ${r.blanco ? `<h2>Contra ${quien(r.blanco)}</h2>` : ''}${r.nota ? `<h2>${esc(r.nota)}</h2>` : ''}${pujas()}`;
    pie.textContent = `🐟 ${marcador()}`;
    boton.textContent = e.n + 1 < e.total ? 'Siguiente caja' : 'Ver quién ganó';
  }
  function final() {
    color('lila');
    const g = e.tabla.filter((x) => x.lugar === 1).map((x) => x.id);
    app.innerHTML = `<h2>Magnate del atún</h2><h1 class="largo">${g.map((id) => gato(buscar(e, id).gato, 'feliz')).join('')} ${lista(g.map(nombre))}</h1>
      <div class="podio">${e.tabla.map((x) => `<div><span>${x.lugar}</span><span>${quien(x.id)}</span><span><small>${x.atunes} + ${x.extra} por croquetas =</small> ${x.total}</span></div>`).join('')}</div>`;
    pie.textContent = 'Si empatan, gana a quien le sobraron más croquetas.';
    boton.textContent = 'Otra subasta';
  }
  boton.onclick = async () => {
    boton.disabled = true;
    try { await enviar('avanzar', { paso: e.paso }); aviso(''); } catch (x) { aviso(x.codigo ? x.message : 'No pude avanzar, intenta otra vez'); }
    boton.disabled = false;
    actualizar();
  };
  return { pintar(vista) { e = vista; ({ reglas, puja, blanco, revelar, final })[e.fase](); animar(e.paso); } };
}
