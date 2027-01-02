// Los minijuegos. Cada uno recibe (caja, azar, fin) y dibuja dentro de `caja`.
// - azar(): como Math.random(), pero da lo mismo en todos los celulares.
// - fin(marca): termina y manda la marca. Las unidades están en juego.js.
// Usen los relojes de `r` (r.en, r.cada, r.cuadro): se apagan solos al terminar.
import { GATOS, gato } from '/gatos.js';

const mezclar = (xs, azar) => { const r = [...xs]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const entre = (azar, a, b) => a + Math.floor(azar() * (b - a + 1));
// pointerdown responde al instante y acepta varios dedos.
const alTocar = (el, f) => { el.addEventListener('pointerdown', (ev) => { ev.preventDefault(); f(ev); }); el.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); f(ev); } }); };
const brinca = (el) => { el.classList.remove('toque'); void el.offsetWidth; el.classList.add('toque'); };

const PRUEBAS = {
  amasar(caja, azar, fin, r) {
    let n = 0;
    caja.innerHTML = '<b class="marca">0</b><button class="campo">🐾</button>';
    const b = caja.querySelector('button');
    alTocar(b, () => { n++; caja.querySelector('.marca').textContent = n; brinca(b); });
    r.barra(10);
    r.en(10000, () => fin(n));
  },
  reflejos(caja, azar, fin, r) {
    let k = 0, suma = 0, estado = '', desde = 0, paso = 0;
    caja.innerHTML = '<p class="info"></p><button class="campo"></button>';
    const b = caja.querySelector('button'), info = caja.querySelector('p');
    const anotar = (ms, msg) => { suma += ms; k++; estado = 'pausa'; paso++; b.className = 'campo'; b.textContent = msg; r.en(1100, () => (k < 3 ? intento() : fin(Math.round(suma / 3)))); };
    function intento() {
      const yo = ++paso;
      estado = 'espera'; info.textContent = `Intento ${k + 1} de 3`; b.className = 'campo'; b.textContent = 'Espera…';
      r.en(1500 + azar() * 2500, () => { if (yo !== paso) return; estado = 'ya'; desde = performance.now(); b.className = 'campo ya'; b.textContent = '¡YA!'; r.en(1500, () => { if (yo === paso) anotar(1500, 'Muy tarde'); }); });
    }
    alTocar(b, () => { if (estado === 'ya') { const ms = Math.round(performance.now() - desde); anotar(ms, `${ms} ms`); } else if (estado === 'espera') anotar(1500, 'Te adelantaste'); });
    intento();
  },
  siesta(caja, azar, fin, r) {
    const meta = entre(azar, 7, 13), t0 = performance.now();
    caja.innerHTML = `<p class="info">Despierta en el segundo <b>${meta}</b></p><b class="marca">0.0</b><button class="campo">😴 ¡Despertar!</button>`;
    const m = caja.querySelector('.marca'), pasado = () => performance.now() - t0;
    r.cuadro(() => { m.textContent = pasado() < 3000 ? (pasado() / 1000).toFixed(1) : '?'; });
    let listo = false;
    alTocar(caja.querySelector('button'), () => {
      if (listo || pasado() < 400) return;
      listo = true; r.parar();
      const t = pasado(); m.textContent = (t / 1000).toFixed(2); caja.querySelector('button').textContent = '😺';
      r.en(1000, () => fin(Math.abs(t - meta * 1000)));
    });
    r.en(19500, () => { if (!listo) fin(20000); });
  },
  memoria(caja, azar, fin, r) {
    const quienes = mezclar(GATOS.map((_, i) => i), azar).slice(0, 4), serie = [];
    let toca = -1, mejor = 0, fuera = false;
    caja.innerHTML = `<p class="info"></p><div class="rejilla dos">${quienes.map((g) => `<button>${gato(g)}</button>`).join('')}</div>`;
    const bs = [...caja.querySelectorAll('button')], info = caja.querySelector('p');
    const prende = (i, ms = 350) => { bs[i].classList.add('prende'); r.en(ms, () => bs[i].classList.remove('prende')); };
    function ronda() {
      serie.push(entre(azar, 0, 3)); toca = -1; info.textContent = `Mira… (${serie.length})`;
      const ritmo = Math.max(380, 650 - serie.length * 30);
      serie.forEach((x, i) => r.en(500 + i * ritmo, () => prende(x, ritmo * 0.6)));
      r.en(500 + serie.length * ritmo, () => { toca = 0; info.textContent = '¡Repite!'; });
    }
    bs.forEach((b, i) => alTocar(b, () => {
      if (toca < 0 || fuera) return;
      prende(i, 160);
      if (i !== serie[toca]) { fuera = true; info.textContent = '¡Ay! Ese no era.'; r.en(900, () => fin(mejor)); return; }
      if (++toca === serie.length) { mejor = toca; toca = -1; r.en(450, ronda); }
    }));
    r.en(43000, () => { if (!fuera) fin(mejor); });
    ronda();
  },
  intruso(caja, azar, fin, r) {
    let n = 0, quieto = false;
    caja.innerHTML = '<b class="marca">0</b><div class="rejilla"></div>';
    const rej = caja.querySelector('.rejilla');
    function nuevo() {
      const lado = n < 3 ? 3 : n < 8 ? 4 : 5, [a, b] = mezclar(GATOS.map((_, i) => i), azar), donde = entre(azar, 0, lado * lado - 1);
      rej.style.gridTemplateColumns = `repeat(${lado}, 1fr)`;
      rej.innerHTML = Array.from({ length: lado * lado }, (_, i) => `<button>${gato(i === donde ? b : a)}</button>`).join('');
      [...rej.children].forEach((el, i) => alTocar(el, () => {
        if (quieto) return;
        if (i === donde) { caja.querySelector('.marca').textContent = ++n; nuevo(); } else { quieto = true; rej.classList.add('mal'); r.en(900, () => { quieto = false; rej.classList.remove('mal'); }); }
      }));
    }
    nuevo(); r.barra(20);
    r.en(20000, () => fin(n));
  },
  ratones(caja, azar, fin, r) {
    let n = 0;
    caja.innerHTML = `<b class="marca">0</b><div class="rejilla tres">${'<button></button>'.repeat(9)}</div>`;
    const hoyos = [...caja.querySelectorAll('button')], quien = Array(9).fill('');
    hoyos.forEach((h, i) => alTocar(h, () => { if (!quien[i]) return; n = Math.max(0, n + (quien[i] === '🐭' ? 1 : -2)); quien[i] = ''; h.textContent = ''; brinca(h); caja.querySelector('.marca').textContent = n; }));
    // Toda la agenda se sortea antes, para que sea igual en todos los celulares.
    let t = 300, antes = -1;
    while (t < 14300) {
      let i = entre(azar, 0, 8); if (i === antes) i = (i + 1) % 9;
      antes = i;
      const bicho = azar() < 0.25 ? '🐶' : '🐭', vive = 900;
      r.en(t, () => { quien[i] = bicho; hoyos[i].textContent = bicho; });
      r.en(t + vive, () => { quien[i] = ''; hoyos[i].textContent = ''; });
      t += 420 + azar() * 180;
    }
    r.barra(15);
    r.en(15300, () => fin(n));
  },
  orden(caja, azar, fin, r) {
    const t0 = performance.now(); let va = 1;
    caja.innerHTML = `<p class="info">Sigue el <b>1</b></p><div class="rejilla cuatro">${mezclar(Array.from({ length: 16 }, (_, i) => i + 1), azar).map((x) => `<button>${x}</button>`).join('')}</div>`;
    caja.querySelectorAll('button').forEach((b) => alTocar(b, () => {
      if (Number(b.textContent) !== va) return brinca(b);
      b.classList.add('hecho'); va++;
      if (va > 16) { r.parar(); fin(performance.now() - t0); } else caja.querySelector('.info b').textContent = va;
    }));
    r.en(39500, () => fin(null));
  },
  croquetas(caja, azar, fin, r) {
    let k = 0, error = 0;
    function plato() {
      const n = entre(azar, [8, 14, 22][k], [13, 21, 35][k]), celdas = mezclar(Array.from({ length: 49 }, (_, i) => i), azar).slice(0, n);
      caja.innerHTML = `<p class="info">Plato ${k + 1} de 3</p><div class="plato">${celdas.map((c) => `<i style="left:${6 + (c % 7) * 12.8 + azar() * 4}%;top:${6 + Math.floor(c / 7) * 12.8 + azar() * 4}%"></i>`).join('')}</div>`;
      r.en(1500, () => {
        let hecho = false;
        caja.innerHTML = `<p class="info">¿Cuántas croquetas eran?</p><div class="num">20</div><input type="range" min="1" max="40" value="20" aria-label="Cuántas croquetas"><button class="boton">Eran esas</button>`;
        const inp = caja.querySelector('input');
        inp.oninput = () => { caja.querySelector('.num').textContent = inp.value; };
        const listo = () => { if (hecho) return; hecho = true; error += Math.abs(inp.value - n); k++; caja.innerHTML = `<p class="info">Eran</p><div class="num">${n}</div>`; r.en(1200, () => (k < 3 ? plato() : fin(error))); };
        caja.querySelector('button').onclick = listo;
        r.en(8000, listo);
      });
    }
    plato();
  },
  contrario(caja, azar, fin, r) {
    const F = [['⬆️', 'arriba'], ['⬅️', 'izquierda'], ['➡️', 'derecha'], ['⬇️', 'abajo']]; // el contrario de i es 3 - i
    let n = 0, va = entre(azar, 0, 3);
    caja.innerHTML = `<b class="marca">0</b><div class="flecha">${F[va][0]}</div><div class="cruz">${F.map(([d, t], i) => `<button class="f${i}" aria-label="${t}">${d}</button>`).join('')}</div>`;
    caja.querySelectorAll('button').forEach((b, i) => alTocar(b, () => {
      n = Math.max(0, n + (i === 3 - va ? 1 : -1)); brinca(b);
      caja.querySelector('.marca').textContent = n;
      va = (va + entre(azar, 1, 3)) % 4;
      const f = caja.querySelector('.flecha'); f.textContent = F[va][0]; brinca(f);
    }));
    r.barra(15);
    r.en(15000, () => fin(n));
  },
  centro(caja, azar, fin, r) {
    let k = 0, error = 0, desde = 0, corre = false, x = 0;
    caja.innerHTML = '<p class="info"></p><div class="pista"><i></i><span>🐈</span></div><button class="campo">¡Alto!</button>';
    const g = caja.querySelector('span'), info = caja.querySelector('p');
    const salto = () => { info.textContent = `Salto ${k + 1} de 3`; desde = performance.now(); corre = true; };
    const alto = (e) => { corre = false; error += e; k++; info.textContent = e ? `Falló por ${e}` : '¡Perfecto!'; r.en(1100, () => (k < 3 ? salto() : fin(error))); };
    r.cuadro(() => {
      if (!corre) return;
      const t = (performance.now() - desde) / [1500, 1100, 800][k];
      if (performance.now() - desde > 6000) return alto(50);
      x = 100 * Math.abs(((t + 1) % 2) - 1); // va y viene
      g.style.left = `${x}%`;
    });
    alTocar(caja.querySelector('button'), () => { if (corre) alto(Math.round(Math.abs(x - 50))); });
    salto();
  },
};

// Corre una prueba; regresa una función para cancelarla.
export function correr(id, caja, semilla, alTerminar) {
  let vivo = true, s = semilla >>> 0, tiempos = [], cuadros = [];
  const azar = () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const r = {
    en: (ms, f) => { tiempos.push(setTimeout(() => { if (vivo) f(); }, ms)); },
    cuadro: (f) => { let sigue = true; cuadros.push(() => { sigue = false; }); const paso = () => { if (!vivo || !sigue) return; f(); requestAnimationFrame(paso); }; requestAnimationFrame(paso); },
    parar: () => { tiempos.forEach(clearTimeout); tiempos = []; cuadros.forEach((f) => f()); cuadros = []; },
    barra: (seg) => caja.insertAdjacentHTML('afterbegin', `<div class="tiempo"><i style="animation-duration:${seg}s"></i></div>`),
  };
  const cancelar = () => { vivo = false; r.parar(); };
  PRUEBAS[id](caja, azar, (marca) => { if (!vivo) return; cancelar(); alTerminar(marca); }, r);
  return cancelar;
}
