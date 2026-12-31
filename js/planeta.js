// Hracia plocha „Malá planéta“: svet s 56 poľami sa točí pod škrečkom, ktorý je na ťahu.
// Pozadie a planéta sú dve SVG – tiene pozadia sa tak pri otáčaní neprepočítavajú.
import { DOSKA, POLIA, koef, rok } from './engine.js';
import { TYPY } from './data.js';
import { postava } from './postavy.js';

const N = DOSKA.length, KROK = 360 / N, V = 900, R = 1000, VRCH = 500, POMER_X = 0.42; // škrečok stojí v 42 % šírky, vidno viac dopredu
const NAZOV = { ...POLIA, D: 'Charita' }; // na políčko kratší názov, aby bol čitateľný
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const IKONY = {
  P: 'M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2zM9 21h6', E: 'M5 2h14v20l-3-2-2 2-2-2-2 2-2-2-3 2zM8 7h8M8 11h8M8 15h5',
  V: 'M18 6a7 7 0 1 0 0 12M4 10h10M4 14h10', T: 'M3 17l6-6 4 4 8-8M15 7h6v6', R: 'M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z',
  S: 'M3 7h18v13H3zM9 7V4h6v3M9 11l6 6M15 11l-6 6', Z: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z', O: 'M12 3L2 21h20zM12 9v5M12 17v1',
  K: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5', D: 'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7c-5 0-6-5-3-5s3 5 3 5 0-5 3-5 2 5-3 5', L: 'M12 2l3 7 7 .6-5.3 4.7 1.6 7-6.3-3.8-6.3 3.8 1.6-7L2 9.6 9 9z',
};
const OBDOBIA = [
  { n: 'zima', nebo: ['#8fb7d9', '#b9d3e8', '#dfeaf3'], kopce: ['#a5c0d6', '#7fa1c0', '#5f86aa'], zem: ['#f3f8fb', '#d5e3ec'], jadro: '#2d4a66', list: ['#7ea08f', '#5f8a7c'], pada: '#fff' },
  { n: 'jar', nebo: ['#8fcfca', '#b3e0d4', '#e2f4e2'], kopce: ['#9fd6b4', '#6fbd93', '#469f7b'], zem: ['#8ccf6e', '#66b356'], jadro: '#23524a', list: ['#f5a8bf', '#ef86a8'], pada: '#f9c3d3' },
  { n: 'leto', nebo: ['#5fb6de', '#93d0e8', '#ffecb8'], kopce: ['#f1c95b', '#a9b84a', '#5c9a4d'], zem: ['#6bb04a', '#4b8f3c'], jadro: '#1f4a3a', list: ['#3f8f48', '#2f7440'], pada: 'transparent' },
  { n: 'jeseň', nebo: ['#eda56e', '#f5c386', '#fbe5bb'], kopce: ['#d9774a', '#b4533f', '#8b3d3d'], zem: ['#d9a441', '#b67f30'], jadro: '#4c2733', list: ['#e2622f', '#c0432b'], pada: '#e2622f' },
];
// štvrťrok hráča na ťahu: každý prechod cez Výplatu pridá záznam do koefHist (prvý je štart hry)
export const stvrtrokRoka = g => (g.hraci[g.na].koefHist.length - 1) % 4;
export const obdobie = g => OBDOBIA[stvrtrokRoka(g)].n;

// ---------- kresby ----------
const f1 = x => Math.round(x * 10) / 10;
const rect = (x, y, w, h, f, rx = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`;
const okna = (x, y, stlpcov, riadkov, dx, dy, v = 11) => Array.from({ length: stlpcov * riadkov }, (_, k) => rect(x + (k % stlpcov) * dx, y + Math.floor(k / stlpcov) * dy, v, v + 1, '#fff3c4')).join('');
const STENY = ['#e79a78', '#8fb9a5', '#f4d6a4', '#a9d3dc', '#f2b8b0', '#d8b4d8'], STRECHY = ['#c4523d', '#2b6b86', '#7a3f58'];
const dom = k => rect(-31, -52, 62, 56, STENY[k % 6]) + `<path d="M-40 -51L0 -88L40 -51z" fill="${STRECHY[k % 3]}"/>` + rect(-8, -27, 16, 30, '#5b3a2c') + okna(-24, -42, 2, 1, 37, 0);
const panelak = k => rect(-34, -136, 68, 140, STENY[k % 6]) + rect(-34, -136, 68, 7, '#00000022') + okna(-25, -122, 3, 5, 19, 23, 12);
const mincovnik = () => `<path d="M-5 4h10v-46h-10z" fill="#6b4a3a"/><circle cy="-68" r="36" fill="#2f9a62"/>` + [[-16, -80], [12, -86], [18, -60], [-6, -58], [-22, -58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8.5" fill="#ffd23e" stroke="#b67f10" stroke-width="2"/>`).join('');
const auto = k => `<path d="M-42 -12q0 -16 14 -17l10 -16h28l13 16q18 1 18 17z" fill="${STRECHY[k % 3]}"/><path d="M-14 -29l6 -11h8v11zM5 -29v-11h4l8 11z" fill="#dff1f7"/><circle cx="-22" cy="-9" r="10" fill="#2a2f3a"/><circle cx="22" cy="-9" r="10" fill="#2a2f3a"/><circle cx="-22" cy="-9" r="4" fill="#cdd5da"/><circle cx="22" cy="-9" r="4" fill="#cdd5da"/>`;
const STAVBY = {
  dom, domov: dom, byt: panelak, garsonka: panelak, auto, doprava: auto,
  garaz: () => rect(-34, -44, 68, 48, '#c9d2d6') + rect(-39, -52, 78, 10, '#6d7f8a') + rect(-24, -33, 48, 37, '#8b9ca6') + [-24, -14, -4].map(y => rect(-24, y, 48, 3, '#6d7f8a')).join(''),
  pozemok: () => [-36, -18, 0, 18, 36].map(x => `<path d="M${x - 4} 4v-28l4 -7l4 7v28z" fill="#a9713f"/>`).join('') + rect(-42, -18, 84, 5, '#8c5a30') + rect(-3, -62, 6, 44, '#6b4a3a') + rect(-24, -78, 48, 24, '#fff') + rect(-16, -69, 32, 5, '#2a2f3a'),
  'biznis-maly': () => rect(-30, -44, 60, 48, '#f6ead6') + rect(-22, -20, 44, 6, '#a9713f') + [0, 1, 2, 3].map(k => `<path d="M${-36 + k * 18} -62h18v20q-9 9 -18 0z" fill="${k % 2 ? '#fff' : '#d9432f'}"/>`).join(''),
  biznis: k => rect(-46, -78, 92, 82, STENY[(k + 3) % 6]) + rect(-50, -86, 100, 12, '#2a2f3a') + okna(-36, -66, 4, 1, 21, 0, 12) + rect(-38, -38, 46, 32, '#dff1f7') + rect(16, -38, 20, 42, '#5b3a2c'),
  fotovoltika: () => rect(-3, -34, 6, 38, '#6d7f8a') + `<path d="M-40 -22L-24 -62H44L28 -22z" fill="#27478a"/><path d="M-32 -42H36M-18 -22L-2 -62M5 -22L21 -62" stroke="#a9c3ee" stroke-width="2.5"/>`,
  izp: () => rect(-3, -66, 6, 70, '#6b4a3a') + `<path d="M-38 -56q38 -56 76 0q-10 -8 -19 0q-10 -8 -19 0q-10 -8 -19 0q-9 -8 -19 0z" fill="#8a7fb8"/>`,
};
const strom = v => `<path d="M-4 4h8v${f1(-v * 0.6)}h-8z" fill="#6b4a3a"/><path class="l0" d="M0 ${-v * 1.5}q${v * 0.55} ${v * 0.3} ${v * 0.42} ${v * 0.7}t${-v * 0.42} ${v * 0.42}t${-v * 0.42} ${-v * 0.42}t${v * 0.42} ${-v * 0.7}z"/><path class="l1" d="M0 ${-v * 1.5}q${v * 0.55} ${v * 0.3} ${v * 0.42} ${v * 0.7}t${-v * 0.42} ${v * 0.42}z"/>`;
const na = (i, s, r = R) => `<g transform="rotate(${f1(i * KROK * 100) / 100}) translate(0 ${-r})">${s}</g>`;

function policko(typ, i) {
  const p = (d, r) => { const a = d * KROK * Math.PI / 180; return `${f1(Math.sin(a) * r)} ${f1(-Math.cos(a) * r)}`; }, a = 0.475, r1 = R - 6, r0 = R - 128, slova = NAZOV[typ].split(' ');
  const text = (y, v, s) => `<text y="${y}" font-size="${v}" text-anchor="middle">${s}</text>`;
  return `<g class="seg" data-t="${typ}" data-i="${i}" transform="rotate(${i * KROK})"><title>${i + 1}. ${POLIA[typ]}</title>
    <path class="podklad" d="M${p(-a, r1)}A${r1} ${r1} 0 0 1 ${p(a, r1)}L${p(a, r0)}A${r0} ${r0} 0 0 0 ${p(-a, r0)}Z"/>
    <g transform="translate(-20 ${-R + 18}) scale(1.667)" class="ikona"><path d="${IKONY[typ]}"/></g>
    ${slova.length > 1 ? text(-R + 83, 21, slova[0]) + text(-R + 106, 21, slova.slice(1).join(' ')) : text(-R + 95, 23, slova[0])}</g>`;
}

// ---------- stavba scény ----------
let g = null, uhly = [], svet = 0, podpisStavieb = '';
const najblizsi = (z, na1) => z + ((((na1 - z) % 360) + 540) % 360) - 180; // najkratšia cesta otočenia

export function postavPlanetu(hra) {
  g = hra; podpisStavieb = '';
  const b = $('board'), r = b.getBoundingClientRect(), W = Math.max(500, V * (r.width / (r.height || 1) || 1.4)), X = W * POMER_X;
  const kopec = (y, a, s, c) => `<path class="${c}" filter="url(#tien)" d="M-20 900V${y}${Array.from({ length: 12 }, (_, k) => `Q${k * 200 + 80 - s} ${y - a * (k % 2 ? 1 : 0.55)} ${k * 200 + 180 - s} ${y + (k % 3) * 14}`).join('')}V900z"/>`;
  const mrak = (x, y, v) => `<path filter="url(#tien)" transform="translate(${x} ${y}) scale(${v})" fill="#fff" d="M0 0q4 -44 48 -40q20 -40 64 -20q44 -8 46 34q36 4 30 26z"/>`;
  b.className = 'board planeta';
  b.innerHTML = `<svg class="pozadie" viewBox="0 0 ${f1(W)} ${V}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><filter id="tien" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="2" dy="5" stdDeviation="3" flood-color="#0b1c26" flood-opacity=".28"/></filter></defs>
      <rect class="n0" width="${f1(W + 1)}" height="${V}"/><circle class="n1" cx="${f1(W * 0.66)}" cy="330" r="430" filter="url(#tien)"/><circle class="n2" cx="${f1(W * 0.66)}" cy="330" r="280" filter="url(#tien)"/><circle cx="${f1(W * 0.66)}" cy="250" r="66" fill="#ffd95e" filter="url(#tien)"/>
      ${mrak(W * 0.36, 170, 0.9)}${mrak(W * 0.8, 300, 0.7)}${kopec(450, 190, 0, 'k0')}${kopec(510, 150, 90, 'k1')}${kopec(570, 110, 30, 'k2')}</svg>
    <div class="pada" aria-hidden="true">${Array.from({ length: 16 }, (_, k) => `<i style="left:${(k * 37) % 100}%;--d:${-(k * 1.9) % 14}s;--t:${10 + (k * 5) % 7}s"></i>`).join('')}</div>
    <svg class="planeta-svg" viewBox="0 0 ${f1(W)} ${V}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Hracia dráha, 56 polí na malej planéte"><g transform="translate(${f1(X)} ${VRCH + R})">
      <g id="svet"><g id="stavby"></g><circle r="${R + 8}" class="z0"/><circle r="${R - 2}" class="z1"/><circle r="${R - 150}" class="jadro"/>${DOSKA.map(policko).join('')}<g id="cislice"></g>
      ${g.hraci.map((p, i) => `<g class="pfig" id="fig-${i}"><g transform="translate(0 ${-R + 8})"><g class="mera"><g class="telo"><title>${esc(p.meno)}</title>${postava(p.farba, p.zena)}</g></g></g></g>`).join('')}</g></g></svg>
    <div class="cas" id="cas"></div><div class="mapka" id="mapka"></div><div class="jadro-obsah" id="stred"></div><div class="figurky" id="figurky"></div>`;
  uhly = g.hraci.map(p => p.pole * KROK); svet = uhly[g.na];
  // názov, ktorý sa nezmestí medzi okraje políčka, sa zmenší podľa skutočnej šírky písma
  document.fonts.load('700 22px Fraunces', 'Príležitosť').catch(() => {}).then(() => b.querySelectorAll('.seg text').forEach(t => { const w = t.getComputedTextLength(); if (w > 88) t.setAttribute('font-size', f1(t.getAttribute('font-size') * 88 / w)); }));
}

// cisla = ukáž pri najbližších 6 poliach, čo padne na kocke; ms = dĺžka otočenia
export function obnovPlanetu(cisla, ms = 900) {
  const p = g.hraci[g.na], o = OBDOBIA[stvrtrokRoka(g)], b = $('board');
  Object.entries({ n0: o.nebo[0], n1: o.nebo[1], n2: o.nebo[2], k0: o.kopce[0], k1: o.kopce[1], k2: o.kopce[2], z0: o.zem[0], z1: o.zem[1], jadro: o.jadro, l0: o.list[0], l1: o.list[1], pada: o.pada }).forEach(([k, f]) => b.style.setProperty('--' + k, f));
  document.body.style.setProperty('--bg', o.nebo[1]);
  kresliStavby(p);
  b.style.setProperty('--otoc', ms + 'ms');
  g.hraci.forEach((h, i) => {
    uhly[i] = najblizsi(uhly[i], h.pole * KROK);
    const el = $(`fig-${i}`), vedla = i === g.na ? 0 : g.hraci.filter((x, j) => j < i && j !== g.na && x.pole === h.pole).length + (p.pole === h.pole ? 1 : 0);
    el.style.transform = `rotate(${uhly[i]}deg)`;
    el.classList.toggle('aktivny', i === g.na && !g.koniec);
    el.style.setProperty('--vedla', vedla * -58 + 'px');
  });
  const akt = $(`fig-${g.na}`);
  if (akt !== akt.parentNode.lastElementChild) akt.parentNode.append(akt); // kto je na ťahu, je navrchu
  svet = najblizsi(svet, uhly[g.na]);
  $('svet').style.transform = `rotate(${-svet}deg)`;
  $('cislice').innerHTML = cisla ? [1, 2, 3, 4, 5, 6].map(k => na(p.pole + k, `<circle r="17"/><text y="8" text-anchor="middle">${k}</text>`, R - 138)).join('') : '';
  document.querySelectorAll('.seg').forEach(s => s.classList.toggle('here', +s.dataset.i === p.pole));
  const bod = (i, r) => { const a = (i * KROK - 90) * Math.PI / 180; return `cx="${f1(Math.cos(a) * r)}" cy="${f1(Math.sin(a) * r)}"`; };
  $('mapka').innerHTML = `<svg viewBox="-100 -100 200 200" role="img" aria-label="Mapa celej dráhy, vek ${rok(g)} rokov">${DOSKA.map((t, i) => `<g data-t="${t}"><circle ${bod(i, 80)} r="4" class="bodka"/></g>`).join('')}
    ${g.hraci.map((h, i) => [h, i]).sort((x, y) => (x[1] === g.na) - (y[1] === g.na)).map(([h, i]) => `<circle ${bod(h.pole, 80)} r="${i === g.na ? 11 : 7.5}" fill="${h.farba}" stroke="#fff" stroke-width="3"/>`).join('')}
    <text y="-8" text-anchor="middle" class="maly">Vek</text><text y="28" text-anchor="middle" class="vek">${rok(g)}</text></svg>`;
}

// Majetok hráča na ťahu rastie okolo celej planéty: čím vyšší koeficient, tým je zastavanejšia.
function kresliStavby(p) {
  const n = p.aktiva.length, kolko = n ? Math.min(40, Math.max(3 * n, Math.round(Math.min(1, koef(p)) * 40))) : 0;
  const podpis = p.meno + kolko + p.aktiva.map(a => a.id).join();
  if (podpis === podpisStavieb) return;
  podpisStavieb = podpis;
  const stromy = Array.from({ length: N }, (_, i) => (i * 7) % 5 < 3 ? na(i + 0.12, strom(44 + (i * 13) % 32)) : '').join('');
  const majetok = Array.from({ length: kolko }, (_, k) => { const a = p.aktiva[k % n]; return na((k * 17 + 2) % N + 0.6, `<title>${esc(a.nazov)} (${TYPY[a.typ]})</title>${(STAVBY[a.typ] || mincovnik)(k % n)}`); }).join('');
  $('stavby').innerHTML = stromy + majetok;
}
