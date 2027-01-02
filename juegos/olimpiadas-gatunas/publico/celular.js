import { $, esc, buscar } from '/comun.js';
import { gato } from '/gatos.js';
import { correr } from './pruebas.js';

const MEDALLA = ['🥇', '🥈', '🥉'];
export default function crear({ app, pintar, aviso, enviar, actualizar }) {
  let e = null, antes = '', cancelar = () => {}, reloj = 0;
  const yo = () => buscar(e, e.yo);

  function intro() {
    pintar(`<p>Prueba ${e.n + 1} de ${e.total}</p><h1>${esc(e.prueba.nombre)}</h1><p class="como">${esc(e.prueba.como)}</p><p>Empieza cuando toquen el botón en la pantalla principal.</p>`, 'menta');
  }
  function prueba() {
    if (e.listos.includes(e.yo)) return pintar(`<div class="gatote">${gato(yo().gato, 'feliz')}</div><h1>¡Listo!</h1><p>Espera a que terminen los demás.</p>`, 'lima');
    pintar('<div class="prueba"><div class="num"></div></div>', 'naranja');
    const caja = $('.prueba'), empieza = Date.now() + e.falta, n = e.n, { prueba: p, semilla } = e;
    const cuenta = () => {
      const x = Math.ceil((empieza - Date.now()) / 1000);
      if (x > 0) { caja.firstChild.textContent = x; return; }
      clearInterval(reloj);
      caja.innerHTML = '';
      cancelar = correr(p.id, caja, semilla, (valor) => entregar(n, valor));
    };
    clearInterval(reloj);
    reloj = setInterval(cuenta, 50);
    cuenta();
  }
  // Un tropiezo del wifi no debe costar la medalla: insiste unas veces.
  async function entregar(n, valor) {
    app.innerHTML = '<div class="prueba"><h1>Entregando…</h1></div>';
    for (let k = 0; k < 6; k++) {
      try { await enviar('marca', { n, valor }); aviso(''); break; } catch (x) { if (x.codigo) break; aviso('Enviando tu marca…'); await new Promise((ok) => setTimeout(ok, 500)); }
    }
    actualizar();
  }
  function resultado() {
    const x = e.tablero.find((t) => t.id === e.yo);
    if (!x) return pintar('<h1>Ya casi</h1><p>Entras en la siguiente prueba.</p>', 'lila');
    const m = MEDALLA[x.lugar - 1];
    pintar(`<div class="gatote">${gato(yo().gato, m ? 'feliz' : 'triste')}</div><h1>${m ? `${m} ${['¡Oro!', '¡Plata!', '¡Bronce!'][x.lugar - 1]}` : x.lugar ? `Lugar ${x.lugar}` : 'Sin marca'}</h1><p>${esc(x.marca)}</p>`, m ? 'lima' : 'rosa');
  }
  function final() {
    const x = e.tabla.find((t) => t.id === e.yo);
    pintar(`<div class="tarjeta"><div class="gatote">${gato(yo().gato, x.lugar === 1 ? 'feliz' : 'guino')}</div><h1>${x.lugar === 1 ? '¡Campeonato olímpico!' : `Lugar ${x.lugar}`}</h1>
      <dl><div><dt>Medallas</dt><dd>🥇 ${x.medallas[0]} &nbsp; 🥈 ${x.medallas[1]} &nbsp; 🥉 ${x.medallas[2]}</dd></div><div><dt>Puntos</dt><dd>${x.puntos}</dd></div></dl></div>`, 'lila');
  }
  const limpiar = () => { clearInterval(reloj); cancelar(); cancelar = () => {}; };
  return {
    pintar(vista) {
      e = vista;
      const clave = JSON.stringify([e.paso, e.listos?.includes(e.yo)]);
      if (clave === antes) return;
      antes = clave;
      limpiar();
      ({ intro, prueba, resultado, final })[e.fase]();
    },
    termina: limpiar,
  };
}
