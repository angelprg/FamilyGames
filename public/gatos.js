// Gatitos dibujados en SVG. Cada uno: pelo, orejas por dentro, manchas, ojos y nariz.
export const GATOS = [
  { n: 'naranja', p: '#f2923c', o: '#ffc9a0', r: '#b9580f', e: '#2f7d4f' },
  { n: 'negro', p: '#2b2730', o: '#6b5f73', e: '#ffd23f', c: '#fff8ec', z: '#8f8199' },
  { n: 'blanco', p: '#fffdf8', o: '#ffb9c6', e: '#2f86d6' },
  { n: 'gris atigrado', p: '#9aa3ad', o: '#e3c3c8', r: '#59626d', e: '#3c8f4a' },
  { n: 'siamés', p: '#f3e2c8', o: '#5b4336', s: '#5b4336', e: '#2f86d6', c: '#17120f', z: '#2a1d17' },
  { n: 'calicó', p: '#fffdf8', o: '#ffb9c6', m: ['#f2923c', '#3a3238'], e: '#3c8f4a' },
  { n: 'esmoquin', p: '#2b2730', o: '#6b5f73', h: '#fffdf8', e: '#8fdc5a', c: '#17120f' },
  { n: 'café', p: '#8a5a3c', o: '#d9a88c', r: '#55321d', e: '#ffd23f' },
  { n: 'pelón', p: '#f6b9ae', o: '#e98a85', w: '#d98179', e: '#2f86d6' },
  { n: 'crema', p: '#ffd9a3', o: '#ffb9a0', h: '#fffdf8', e: '#8a5a1c' },
  { n: 'morado', p: '#8f6be0', o: '#ffb3dd', r: '#5f3cb5', e: '#ffe14d' },
  { n: 'rosa', p: '#ff6fa3', o: '#ffd0e0', h: '#ffe8f0', e: '#2a6fb0' },
];
// gesto: normal | feliz | triste | guino
export function gato(k, gesto = 'normal') {
  const g = GATOS[k] || GATOS[0], t = '#17120f', linea = g.c || t;
  const borde = 'stroke="#17120f" stroke-width="2.5" stroke-linejoin="round"';
  const arco = (x, d) => `<path d="M${x - 9} ${d > 0 ? 54 : 60}q9 ${d > 0 ? 10 : -12} 18 0" fill="none" stroke="${g.p === '#2b2730' ? '#fff8ec' : t}" stroke-width="4" stroke-linecap="round"/>`;
  const ojo = (x) => `<ellipse cx="${x}" cy="56" rx="9" ry="10" fill="${g.e}"/><ellipse cx="${x}" cy="56" rx="4" ry="8" fill="${t}"/><circle cx="${x + 2.5}" cy="52" r="2.4" fill="#fff"/>`;
  const ojos = { normal: ojo(32) + ojo(68), feliz: arco(32, -1) + arco(68, -1), triste: arco(32, 1) + arco(68, 1), guino: ojo(32) + arco(68, -1) }[gesto];
  return `<svg class="gato" viewBox="0 0 100 100" aria-hidden="true">
    <path d="M13 48 14 9q1-5 5-2l21 17h20L81 7q4-3 5 2l1 39z" fill="${g.s || g.p}" ${borde}/><path d="M21 33V18l13 11zM79 33V18L66 29z" fill="${g.o}"/>
    <ellipse cx="50" cy="59" rx="43" ry="37" fill="${g.p}" ${borde}/>
    ${g.m ? `<path d="M9 50q4-25 31-27-1 20-16 27z" fill="${g.m[0]}"/><path d="M60 23q27 3 31 28-10 2-19-4-11-8-12-24z" fill="${g.m[1]}"/>` : ''}
    ${g.s ? `<ellipse cx="50" cy="68" rx="24" ry="21" fill="${g.s}"/>` : ''}${g.h ? `<path d="M50 34q5 20 17 27 12 32-17 35-29-3-17-35 12-7 17-27z" fill="${g.h}"/>` : ''}
    ${g.r ? `<path d="M50 25v13M39 27l2 9M61 27l-2 9M8 62l10 1M10 73l9-2M92 62l-10 1M90 73l-9-2" stroke="${g.r}" stroke-width="5" stroke-linecap="round"/>` : ''}
    ${g.w ? `<path d="M36 32q14 6 28 0M39 39q11 5 22 0" stroke="${g.w}" stroke-width="3" fill="none" stroke-linecap="round"/>` : ''}
    ${ojos}<path d="M45 68h10l-5 6z" fill="${g.z || '#e8567c'}" stroke="${g.z || '#e8567c'}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M50 75q-1 8-10 6M50 75q1 8 10 6" fill="none" stroke="${g.s ? '#fff8ec' : g.h ? t : linea}" stroke-width="3" stroke-linecap="round"/></svg>`;
}
