// Návrhy vzhľadu hry: štyri svety kreslené v SVG 1600 × 900. Pravidlá hry sa nemenia, údaje hráča sú ukážkové.
import { DOSKA, POLIA, eur } from './engine.js';
import { skrecok } from './skrecok.js';

const $ = id => document.getElementById(id), N = DOSKA.length;
const IKONY = {
  P: 'M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2zM9 21h6', E: 'M5 2h14v20l-3-2-2 2-2-2-2 2-2-2-3 2zM8 7h8M8 11h8M8 15h5',
  V: 'M18 6a7 7 0 1 0 0 12M4 10h10M4 14h10', T: 'M3 17l6-6 4 4 8-8M15 7h6v6', R: 'M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z',
  S: 'M3 7h18v13H3zM9 7V4h6v3M9 11l6 6M15 11l-6 6', Z: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z', O: 'M12 3L2 21h20zM12 9v5M12 17v1',
  K: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5', D: 'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7c-5 0-6-5-3-5s3 5 3 5 0-5 3-5 2 5-3 5', L: 'M12 2l3 7 7 .6-5.3 4.7 1.6 7-6.3-3.8-6.3 3.8 1.6-7L2 9.6 9 9z',
};
const HRACI = [{ meno: 'Ema', prof: 'Policajtka', farba: '#e8453c', zena: true, h: 4320 }, { meno: 'Ivan', prof: 'Kuchár', farba: '#2f7fd6', k: .22, i: 31, h: 1180 },
  { meno: 'Zuzka', prof: 'Účtovníčka', farba: '#8a5be0', zena: true, k: .58, i: 44, h: 9760 }, { meno: 'Matej', prof: 'Skladník', farba: '#f0a020', k: .1, i: 17, h: 640 }];
const stav = { navrh: 'planeta', koef: .35, i: 3, kocka: 4, obdobie: 1, uhol: null };

// ---------- pomôcky ----------
let pismo = '';
const f1 = x => Math.round(x * 10) / 10;
const kc = k => k.toFixed(2).replace('.', ',');
const t = (x, y, text, v, farba, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${v}" fill="${farba}" font-family="${o.f || pismo}" font-weight="${o.w || 700}" text-anchor="${o.a || 'start'}" ${o.x || ''}>${text}</text>`;
const ikona = (typ, x, y, v, farba, hr = 2) => `<g transform="translate(${f1(x - v / 2)} ${f1(y - v / 2)}) scale(${v / 24})" fill="none" stroke="${farba}" stroke-width="${hr}" stroke-linecap="round" stroke-linejoin="round"><path d="${IKONY[typ]}"/></g>`;
const skr = (h, x, y, v) => skrecok(h.farba, h.zena).replace('<svg ', `<svg x="${f1(x - v / 2)}" y="${f1(y - v)}" width="${v}" height="${f1(v * 1.06)}" `);
const rect = (x, y, w, h, r, farba, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${farba}" ${o}/>`;
const kruh = (x, y, r, farba, o = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${farba}" ${o}/>`;
const poly = (b, farba, o = '') => `<polygon points="${b.map(p => p.map(f1).join()).join(' ')}" fill="${farba}" ${o}/>`;
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const kocka = (x, y, v, bg, bod, o = '') => `<g role="img" aria-label="Kocka ${stav.kocka}">${rect(x, y, v, v, v * .2, bg, o)}${PIPS[stav.kocka].map(i => kruh(x + v * (.25 + .25 * (i % 3)), y + v * (.25 + .25 * Math.floor(i / 3)), v * .08, bod)).join('')}</g>`;
const tlac = (x, y, w, h, r, bg, farba, o = '', text = 'Hodiť kockou') => `<g data-hod role="button" tabindex="0">${rect(x, y, w, h, r, bg, o)}${t(x + w / 2, y + h / 2 + 9, text, 26, farba, { a: 'middle' })}</g>`;
const nah = s => { let x = s; return () => (x = (x * 16807) % 2147483647) / 2147483647; }; // stále rovnaká „náhoda“
const cisla = () => { const B = 1140, A = Math.round(stav.koef * B), mzda = 1290; return { A, B, C: mzda + A - B, mzda }; };
const polePred = k => (stav.i + k) % N;
const kto = () => HRACI.map((h, j) => ({ ...h, k: j ? h.k : stav.koef, i: j ? h.i : stav.i }));

// ================= 1. Mesto v noci (izometria) =================
const MF = { P: '#39b58a', E: '#e4604e', V: '#f6c445', T: '#4b8fe0', R: '#e477a6', S: '#8d78d8', Z: '#3fb6c4', O: '#39415f', K: '#6f86e8', D: '#ec8f4a', L: '#f3e08a' };
function mesto() {
  pismo = "'Bricolage Grotesque'";
  const X = 640, Y = 196, hw = 40, hh = 20, iso = (c, r, z = 0) => [X + (c - r) * hw, Y + (c + r) * hh - z];
  const obvod = i => (i <= 14 ? [14 - i, 14] : i <= 28 ? [0, 28 - i] : i <= 42 ? [i - 28, 0] : [14, i - 42]);
  const r = nah(77), svieti = .12 + stav.koef * .88;
  const steny = (c, y, w, d, h, [vrch, lava, prava], moje, poschodi) => { // hranol + okná
    const g = [], a = iso(c, y + d), b = iso(c + w, y + d), e = iso(c + w, y), n = [0, -h];
    const p = (q, k = 1) => [q[0], q[1] - h * k];
    g.push(poly([a, b, p(b), p(a)], lava), poly([b, e, p(e), p(b)], prava), poly([p(a), p(b), p(e), p(iso(c, y))], vrch)); void n;
    for (const [s, k, m] of [[a, b, Math.round(w * 2.4)], [b, e, Math.round(d * 2.4)]]) for (let po = 0; po < poschodi; po++) for (let o = 0; o < m; o++) {
      const u0 = (o + .25) / m, u1 = (o + .72) / m, v0 = (po + .28) / poschodi, v1 = (po + .74) / poschodi;
      const q = (u, v) => [s[0] + (k[0] - s[0]) * u, s[1] + (k[1] - s[1]) * u - h * v];
      g.push(poly([q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)], moje && r() < .85 ? '#ffd36b' : r() < .1 ? '#7d8fc0' : '#1c2647'));
    }
    return g.join('');
  };
  const strecha = (c, y, w, d, h, vys, f1c, f2c) => { // sedlová strecha
    const z = (a, b, v) => iso(a, b, v), hr0 = z(c - .08, y + d / 2, h + vys), hr1 = z(c + w + .08, y + d / 2, h + vys);
    return poly([z(c - .08, y + d + .08, h), z(c + w + .08, y + d + .08, h), hr1, hr0], f1c) + poly([z(c + w + .08, y + d + .08, h), hr1, z(c + w + .08, y - .08, h)], f2c);
  };
  const strom = (c, y, v) => { const [x, z] = iso(c, y); return `<ellipse cx="${x}" cy="${z}" rx="${v * .5}" ry="${v * .22}" fill="#0e1836"/><path d="M${x} ${z - v * 1.7}l${v * .5} ${v * 1.5}h${-v}z" fill="#24605e"/><path d="M${x} ${z - v * 1.7}l${v * .5} ${v * 1.5}h${-v * .5}z" fill="#1b4c50"/>`; };
  const SEDE = ['#56649a', '#39457a', '#2c3666'], MOJE = [['#f0a071', '#c96f56', '#a15350'], ['#8fc6c0', '#5d9aa0', '#467a88'], ['#f2d9b0', '#c9a686', '#a38276'], ['#e4899a', '#b9617f', '#93496d']];
  const domy = []; let por = 0;
  for (let c = 1.6; c < 12.5; c += 2.9) for (let y = 1.6; y < 12.5; y += 2.9) domy.push({ c, y, por: por++ });
  const poradie = [...domy].sort((a, b) => ((a.por * 7) % 16) - ((b.por * 7) % 16));
  poradie.forEach((d, j) => { d.moje = j / 16 < stav.koef; });
  const budovy = domy.sort((a, b) => a.c + a.y - b.c - b.y).map(d => {
    const dr = (d.por * 5) % 16, f = d.moje ? MOJE[d.por % 4] : SEDE, { c, y } = d;
    if (d.por === 5) return steny(c + .2, y + .6, 1.8, 1.1, 34, d.moje ? MOJE[2] : SEDE, d.moje, 1) + strecha(c + .2, y + .6, 1.8, 1.1, 34, 26, '#8f4a55', '#6e3850') + steny(c + 1.4, y + .7, .8, .8, 92, d.moje ? MOJE[2] : SEDE, d.moje, 3) + poly([iso(c + 1.35, y + 1.55, 92), iso(c + 2.25, y + 1.55, 92), iso(c + 1.8, y + 1.1, 150)], '#8f4a55') + poly([iso(c + 2.25, y + 1.55, 92), iso(c + 2.25, y + .65, 92), iso(c + 1.8, y + 1.1, 150)], '#6e3850');
    const vzadu = c < 2 || y < 2; // vzadu len nízke domy, inak zakryjú dráhu
    if (dr < 4 && !vzadu) return steny(c, y + .2, 2, 1, 104, f, d.moje, 6);
    if (dr < 7 && !vzadu) return steny(c, y, 1, 2, 78, f, d.moje, 4) + strom(c + 1.6, y + 1.5, 22);
    if (dr < 10 && !vzadu) return steny(c, y, 2, 2, 40, f, d.moje, 2) + steny(c + .4, y + .4, 1, 1, 58, f, d.moje, 3);
    return [[0, 0], [1.1, 0], [0, 1.15]].map(([a, b]) => steny(c + a, y + b, .8, .8, 24, f, d.moje, 1) + strecha(c + a, y + b, .8, .8, 24, 18, d.moje ? '#a8434a' : '#3f4a80', d.moje ? '#85333f' : '#303a6b')).join('') + strom(c + 1.6, y + 1.7, 20);
  }).join('');
  const dlazdice = DOSKA.map((typ, i) => {
    const k = (i - stav.i + N) % N, dosah = k >= 1 && k <= 6, zdvih = dosah ? 14 : 0, [c, y] = obvod(i), m = .04;
    const [a, b, d, e] = [iso(c + m, y + m, zdvih), iso(c + 1 - m, y + m, zdvih), iso(c + 1 - m, y + 1 - m, zdvih), iso(c + m, y + 1 - m, zdvih)], dole = p => [p[0], p[1] + 10 + zdvih];
    const o = iso(c, y, zdvih);
    return { h: c + y, s: `<g><title>${POLIA[typ]}</title>${poly([e, d, dole(d), dole(e)], '#1a2348')}${poly([d, b, dole(b), dole(d)], '#121a3a')}${poly([a, b, d, e], MF[typ], dosah || !k ? 'stroke="#fff" stroke-width="2.5"' : '')}
      <g transform="matrix(${hw / 24} ${hh / 24} ${-hw / 24} ${hh / 24} ${o[0]} ${o[1]})"><g transform="translate(12 12) rotate(-45) scale(.62) translate(-12 -12)" fill="none" stroke="${typ === 'O' ? '#fff' : '#131b3b'}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="${IKONY[typ]}"/></g></g>
      ${dosah ? kruh((a[0] + d[0]) / 2, (a[1] + d[1]) / 2 - 24, 13, '#fff') + t((a[0] + d[0]) / 2, (a[1] + d[1]) / 2 - 17.5, k, 19, '#131b3b', { a: 'middle' }) : ''}</g>` };
  });
  const figurky = kto().map(h => { const [c, y] = obvod(h.i), [x, z] = iso(c + .5, y + .5); return { h: c + y + .5, s: `<ellipse cx="${x}" cy="${z}" rx="22" ry="10" fill="#0006"/>${skr(h, x, z + 4, h.meno === 'Ema' ? 72 : 54)}` }; });
  const objekty = [...dlazdice, ...figurky].sort((a, b) => a.h - b.h), zadne = objekty.filter(o => o.h < 14.6), predne = objekty.filter(o => o.h >= 14.6);
  const hviezdy = Array.from({ length: 70 }, () => kruh(r() * 1600, r() * 210, .8 + r() * 1.4, '#cdd8ff', `opacity="${f1(.3 + r() * .6)}"`)).join('');
  const { A, B, C } = cisla();
  return `<defs><linearGradient id="obloha" x2="0" y2="1"><stop stop-color="#0d1533"/><stop offset=".3" stop-color="#233268"/><stop offset=".42" stop-color="#5a4a80"/><stop offset=".6" stop-color="#131c3f"/></linearGradient><radialGradient id="ziara"><stop stop-color="#ffc35c" stop-opacity="${f1(svieti * .55)}"/><stop offset="1" stop-color="#ffc35c" stop-opacity="0"/></radialGradient></defs>
    ${rect(0, 0, 1600, 900, 0, 'url(#obloha)')}${hviezdy}
    <path d="M0 330L90 220 150 262 260 130 330 205 400 158 520 290 640 190 720 240 830 118 930 226 1010 170 1130 285 1260 176 1340 230 1450 150 1600 300V480H0z" fill="#2a3767"/><path d="M260 130l70 75-32 4-20-14-20 22-28-10zM830 118l100 108-46 2-28-20-22 24-40-14zM1450 150l74 74-34 0-22-14-26 18-26-14z" fill="#8290c4"/>
    ${poly([iso(-.6, -.6), iso(15.6, -.6), iso(15.6, 15.6), iso(-.6, 15.6)], '#1b2650')}${poly([iso(1, 1), iso(14, 1), iso(14, 14), iso(1, 14)], '#2b3a68')}
    ${[3.9, 6.8, 9.7].map(v => poly([iso(v, 1), iso(v + .35, 1), iso(v + .35, 14), iso(v, 14)], '#1d2850') + poly([iso(1, v), iso(14, v), iso(14, v + .35), iso(1, v + .35)], '#1d2850')).join('')}
    ${zadne.map(o => o.s).join('')}<ellipse cx="640" cy="470" rx="520" ry="280" fill="url(#ziara)"/>${budovy}${predne.map(o => o.s).join('')}
    ${t(40, 64, 'Von z klietky', 40, '#fff', { w: 800 })}${t(40, 98, 'Vek 29 rokov · 2. štvrťrok', 22, '#c6d1f5', { w: 500 })}
    ${rect(1262, 24, 314, 852, 18, '#0d1533', 'stroke="#46548c" stroke-width="2"')}
    ${kto().map((h, j) => `${j ? '' : rect(1274, 36, 290, 80, 12, '#26346a')}${skr(h, 1312, 106 + j * 84, 62)}${t(1356, 70 + j * 84, h.meno, 24, '#fff')}${t(1356, 98 + j * 84, eur(h.h), 21, '#ffd36b')}${rect(1470, 80 + j * 84, 84, 12, 6, '#33406f')}${rect(1470, 80 + j * 84, Math.max(12, 84 * Math.min(1, h.k)), 12, 6, '#ffd36b')}`).join('')}
    ${[['A · pasívny príjem', eur(A), '#7fe0b8'], ['B · výdavky', eur(B), '#ff9c8c'], ['C · cashflow', `+${eur(C)}`, '#fff']].map(([n, v, f], j) => t(1284, 420 + j * 62, n, 19, '#c6d1f5', { w: 500 }) + t(1284, 448 + j * 62, v, 29, f)).join('')}
    ${t(1284, 612, 'Rozsvietené mesto', 19, '#c6d1f5', { w: 500 })}${t(1284, 656, kc(stav.koef), 46, '#ffd36b', { w: 800 })}${t(1400, 654, 'z 1,00', 21, '#c6d1f5', { w: 500 })}
    ${kocka(1284, 690, 72, '#fff', '#131b3b')}${t(1376, 734, 'Na ťahu: Ema', 21, '#fff')}${tlac(1278, 790, 282, 66, 12, '#ffd36b', '#131b3b')}
    ${rect(24, 726, 330, 150, 16, '#0d1533e8', 'stroke="#46548c" stroke-width="2"')}${t(42, 756, 'Čo ti padne', 20, '#fff')}
    ${[1, 2, 3, 4, 5, 6].map(k => { const typ = DOSKA[polePred(k)], x = 42 + ((k - 1) % 2) * 158, y = 790 + Math.floor((k - 1) / 2) * 32; return kruh(x + 11, y - 7, 11, MF[typ]) + t(x + 11, y - 1, k, 16, typ === 'O' ? '#fff' : '#131b3b', { a: 'middle' }) + t(x + 28, y, POLIA[typ], 18, '#fff', { w: 500 }); }).join('')}`;
}

// ================= 2. Nora (rez zemou) =================
const NF = { P: '#a9d06a', E: '#ef7d5a', V: '#ffd24a', T: '#7cc0e8', R: '#f79ab8', S: '#b7a2ea', Z: '#74d3bd', O: '#2a1712', K: '#96aaf2', D: '#ffab5e', L: '#fff0a6' };
function nora() {
  pismo = "'Baloo 2'";
  const r = nah(31), H = 178;
  // tunel: uzavretá krivka, 56 komôrok v rovnakých rozostupoch
  const body = []; for (let k = 0; k < 2400; k++) { const a = Math.PI / 2 + k / 2400 * Math.PI * 2, s = v => Math.sign(v) * Math.abs(v) ** .42; body.push([530 + s(Math.cos(a)) * 478 + 7 * Math.sin(a * 9), 540 + s(Math.sin(a)) * 306 + 7 * Math.cos(a * 11)]); }
  const dl = [0]; body.forEach((p, k) => { const q = body[(k + 1) % body.length]; dl.push(dl[k] + Math.hypot(p[0] - q[0], p[1] - q[1])); });
  const miesto = i => { const c = dl.at(-1) * i / N; const k = dl.findIndex(d => d > c) - 1, u = (c - dl[k]) / (dl[k + 1] - dl[k]), p = body[k], q = body[(k + 1) % body.length]; return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; };
  const tunel = `M${body.map(p => p.map(f1).join(' ')).join('L')}Z`;
  const kamene = Array.from({ length: 90 }, () => { const x = r() * 1600, y = 230 + r() * 660, v = 5 + r() * 16; return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(v)}" ry="${f1(v * .65)}" fill="${r() < .5 ? '#7c4a31' : '#50291d'}" transform="rotate(${f1(r() * 60 - 30)} ${f1(x)} ${f1(y)})"/>`; }).join('');
  const trava = Array.from({ length: 150 }, (_, k) => { const x = k * 10.8, v = 12 + r() * 22; return `<path d="M${f1(x)} ${H + 6}q${f1(r() * 10 - 5)} ${-v * .6} ${f1(r() * 14 - 7)} ${-v}q${6} ${v * .5} ${3} ${v}z" fill="${r() < .5 ? '#5fa845' : '#82c455'}"/>`; }).join('');
  const kvet = (x, y, v, f) => `<path d="M${x} ${H}V${y}" stroke="#4b8b3a" stroke-width="5"/>${[0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="${x}" cy="${y - v * .7}" rx="${v * .34}" ry="${v * .55}" fill="${f}" transform="rotate(${a} ${x} ${y})"/>`).join('')}${kruh(x, y, v * .4, '#6b3a1e')}`;
  const { A, B, C } = cisla(), slnko = .35 + stav.koef * .65;
  const sachty = kto().map((h, j) => { const x = 1118 + j * 124, dno = 838, y = dno - Math.min(1, h.k) * (dno - H - 6); return `<path d="M${x - 36} ${dno}q0 26 36 26t36 -26V${f1(y - 58)}q0 -26 -36 -26t-36 26z" fill="#2f1610"/><path d="M${x - 36} ${f1(y - 58)}q0 -26 36 -26t36 26" fill="none" stroke="#b98254" stroke-width="5" stroke-dasharray="10 7"/>
    ${Array.from({ length: Math.floor((dno - y) / 26) }, (_, k) => `<path d="M${x - 20} ${f1(dno - k * 26)}h40" stroke="#b98254" stroke-width="5" stroke-linecap="round"/>`).join('')}${skr(h, x, y + 2, 66)}${rect(x - 44, 852, 88, 40, 12, j ? '#f3d9ae' : '#ffd24a')}${t(x, 880, `${h.meno} ${kc(h.k)}`, 17, '#3a1c12', { a: 'middle' })}`; }).join('');
  const kopa = Array.from({ length: 45 }, (_, k) => { const y = Math.floor((Math.sqrt(8 * k + 1) - 1) / 2), z = k - y * (y + 1) / 2; return `<ellipse cx="${294 + z * 17 - y * 8.5}" cy="${484 + y * 14}" rx="7" ry="10" fill="${k % 3 ? '#e9c46a' : '#c99536'}" stroke="#6b3a1e" stroke-width="1.5"/>`; }).join('');
  return `<defs><linearGradient id="nebo" x2="0" y2="1"><stop stop-color="#5cc3ee"/><stop offset="1" stop-color="#d8f3f5"/></linearGradient><linearGradient id="zem" x2="0" y2="1"><stop stop-color="#8a5233"/><stop offset=".45" stop-color="#6b3b28"/><stop offset="1" stop-color="#3f1f17"/></linearGradient><radialGradient id="lampa"><stop stop-color="#ffdf8f"/><stop offset=".6" stop-color="#eeb667"/><stop offset="1" stop-color="#d79352"/></radialGradient><radialGradient id="luc" cx=".5" cy="0" r="1" gradientTransform="translate(.5 0) scale(.5 1) translate(-.5 0)"><stop stop-color="#fff3b0" stop-opacity="${f1(slnko * .8)}"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></radialGradient></defs>
    ${rect(0, 0, 1600, 220, 0, 'url(#nebo)')}${kruh(1440, 66, 44, '#ffe05c')}${kruh(1440, 66, 66, '#ffe05c', `opacity="${f1(stav.koef * .45)}"`)}
    <path d="M0 160q180 -70 380 -20t420 -10 460 0 340 10V200H0z" fill="#9ed67a"/>${kvet(980, 96, 26, '#ffd24a')}${kvet(900, 130, 18, '#f79ab8')}${kvet(760, 118, 22, '#ffd24a')}
    <path d="M0 ${H}q200 -14 400 0t400 0 400 0 400 0V900H0z" fill="url(#zem)"/><path d="M0 420q300 40 700 0t900 20V470q-500 -30 -900 0T0 450z" fill="#00000018"/><path d="M0 690q400 -40 800 0t800 -10v40q-400 -10 -800 0T0 720z" fill="#00000022"/>
    ${kamene}${trava}
    <g fill="none" stroke="#c79a6b" stroke-width="5" stroke-linecap="round" opacity=".75"><path d="M980 184q-10 34 6 52t-4 36M900 184q14 22 2 40M760 184q-14 20 2 36"/></g>
    <rect x="960" y="${H + 2}" width="740" height="${f1(260 + stav.koef * 380)}" fill="url(#luc)"/>${sachty}
    <path d="${tunel}" fill="none" stroke="#b98254" stroke-width="66" stroke-linejoin="round"/><path d="${tunel}" fill="none" stroke="#2f1610" stroke-width="58" stroke-linejoin="round"/>
    ${DOSKA.map((typ, i) => { const k = (i - stav.i + N) % N, d = k >= 1 && k <= 6, [x, y] = miesto(i), v = d ? 27 : 21; return `<g><title>${POLIA[typ]}</title>${kruh(x, y, v, NF[typ], d ? 'stroke="#fff" stroke-width="4"' : '')}${ikona(typ, x, y, v * 1.15, typ === 'O' ? '#ffb3a0' : '#3a1c12', 2.6)}${d ? kruh(x + 19, y - 19, 12, '#fff') + t(x + 19, y - 13, k, 18, '#3a1c12', { a: 'middle' }) : ''}</g>`; }).join('')}
    ${kto().map(h => { const [x, y] = miesto(h.i); return skr(h, x, y + 22, h.meno === 'Ema' ? 82 : 58); }).join('')}
    <path d="M160 540q-6 -180 130 -196t260 -4 240 8 108 196 -96 184 -260 8 -270 0 -112 -196z" fill="#b98254"/><path d="M172 540q-6 -168 122 -184t254 -4 234 8 102 184 -92 172 -252 8 -262 0 -106 -184z" fill="url(#lampa)"/>
    ${t(530, 412, 'Emina nora', 36, '#3a1c12', { a: 'middle', w: 800 })}${t(530, 442, 'Vek 29 rokov · 2. štvrťrok', 21, '#5f2f1b', { a: 'middle', w: 500 })}
    ${kopa}${t(292, 640, eur(HRACI[0].h), 32, '#3a1c12', { a: 'middle', w: 800 })}${t(292, 666, 'zásoby v komore', 19, '#5f2f1b', { a: 'middle', w: 500 })}
    ${[['A príjem', eur(A), '#2f6b2a'], ['B výdavky', eur(B), '#a02a16'], ['C ostane', `+${eur(C)}`, '#3a1c12']].map(([n, v, f], j) => { const x = 482 + j * 132; return `<path d="M${x - 52} 494q-14 86 0 96h104q14 -10 0 -96q-14 -10 -34 -8l6 -14h-48l6 14q-20 -2 -34 8z" fill="#f6e2b8" stroke="#8a5233" stroke-width="3"/>${t(x, 526, n, 18, '#5f2f1b', { a: 'middle', w: 500 })}${t(x, 562, v, 25, f, { a: 'middle', w: 800 })}`; }).join('')}
    ${kocka(424, 622, 62, '#fffaf0', '#3a1c12')}${tlac(508, 622, 250, 62, 31, '#c8371f', '#fff')}
    ${rect(20, 20, 520, 124, 18, '#fffaf0')}${t(38, 50, 'Čo ti padne', 21, '#3a1c12', { w: 800 })}
    ${[1, 2, 3, 4, 5, 6].map(k => { const typ = DOSKA[polePred(k)], x = 38 + ((k - 1) % 3) * 166, y = 84 + Math.floor((k - 1) / 3) * 36; return kruh(x + 13, y - 7, 13, NF[typ]) + t(x + 13, y - 1, k, 17, typ === 'O' ? '#fff' : '#3a1c12', { a: 'middle' }) + t(x + 32, y, POLIA[typ], 19, '#3a1c12', { w: 500 }); }).join('')}`;
}

// ================= 3. Malá planéta (vystrihovaný papier, ročné obdobia) =================
const OBDOBIA = [
  { n: '1. štvrťrok · zima', nebo: ['#8fb7d9', '#b9d3e8', '#dfeaf3'], kopce: ['#a5c0d6', '#7fa1c0', '#5f86aa'], zem: '#f3f8fb', zem2: '#d5e3ec', jadro: '#2d4a66', list: ['#7ea08f', '#5f8a7c'], pad: '#fff' },
  { n: '2. štvrťrok · jar', nebo: ['#7cc7c3', '#a9ddd0', '#dff3df'], kopce: ['#9fd6b4', '#6fbd93', '#469f7b'], zem: '#8ccf6e', zem2: '#66b356', jadro: '#23524a', list: ['#f5a8bf', '#ef86a8'], pad: '#f9c3d3' },
  { n: '3. štvrťrok · leto', nebo: ['#2f9fd6', '#6cc0e4', '#ffe7a8'], kopce: ['#f1c95b', '#a9b84a', '#5c9a4d'], zem: '#6bb04a', zem2: '#4b8f3c', jadro: '#1f4a3a', list: ['#3f8f48', '#2f7440'], pad: '' },
  { n: '4. štvrťrok · jeseň', nebo: ['#e58a4e', '#f2b36c', '#fbe0ad'], kopce: ['#d9774a', '#b4533f', '#8b3d3d'], zem: '#d9a441', zem2: '#b67f30', jadro: '#4c2733', list: ['#e2622f', '#c0432b'], pad: '#e2622f' },
];
const CF = { P: '#2c9a62', E: '#d9432f', V: '#f7c02c', T: '#2b78c5', R: '#d94f88', S: '#7a56c4', Z: '#1693a0', O: '#2a2f3a', K: '#4660cc', D: '#dd6b20', L: '#fbe469' };
function planeta() {
  pismo = "'Fraunces'";
  const O = OBDOBIA[stav.obdobie], X = 640, Y = 1560, R = 1000, krok = 360 / N, uhol = stav.uhol ?? stav.i;
  const na = (i, rr) => { const a = (i - uhol) * krok * Math.PI / 180; return [X + Math.sin(a) * rr, Y - Math.cos(a) * rr]; };
  const otoc = (i, s) => `<g transform="translate(${na(i, R).map(f1).join(' ')}) rotate(${f1((i - uhol) * krok)})">${s}</g>`;
  const blizko = i => { const d = ((i - uhol) % N + N * 1.5) % N - N / 2; return d > -7 && d < 11; };
  const strom = v => `<g filter="url(#tien)"><path d="M-4 0h8v${-v * .5}h-8z" fill="#6b4a3a"/><path d="M0 ${-v * 1.5}q${v * .55} ${v * .3} ${v * .42} ${v * .7}t${-v * .42} ${v * .42}t${-v * .42} ${-v * .42}t${v * .42} ${-v * .7}z" fill="${O.list[0]}"/><path d="M0 ${-v * 1.5}q${v * .55} ${v * .3} ${v * .42} ${v * .7}t${-v * .42} ${v * .42}z" fill="${O.list[1]}"/></g>`;
  const dom = (f, s, sirka = 58, vyska = 50) => `<g filter="url(#tien)">${rect(-sirka / 2, -vyska, sirka, vyska + 4, 1, f)}<path d="M${-sirka / 2 - 8} ${-vyska}L0 ${-vyska - 34}L${sirka / 2 + 8} ${-vyska}z" fill="${s}"/>${rect(-8, -26, 16, 28, 1, '#5b3a2c')}${rect(-sirka / 2 + 7, -vyska + 9, 11, 12, 1, '#fff3c4')}${rect(sirka / 2 - 18, -vyska + 9, 11, 12, 1, '#fff3c4')}</g>`;
  const panelak = (f) => `<g filter="url(#tien)">${rect(-32, -128, 64, 132, 1, f)}${Array.from({ length: 15 }, (_, k) => rect(-24 + (k % 3) * 18, -118 + Math.floor(k / 3) * 22, 12, 12, 1, '#fff3c4')).join('')}</g>`;
  const stanok = `<g filter="url(#tien)">${rect(-28, -40, 56, 44, 1, '#f6ead6')}${[0, 1, 2, 3].map(k => `<path d="M${-34 + k * 17} -56h17v18q-8.500 9 -17 0z" fill="${k % 2 ? '#fff' : '#d9432f'}"/>`).join('')}</g>`;
  const moje = [dom('#f4d6a4', '#c4523d'), stanok, panelak('#e79a78'), dom('#a9d3dc', '#2b6b86'), panelak('#8fb9a5'), dom('#f2b8b0', '#7a3f58'), stanok, panelak('#d8b4d8')];
  const kolko = Math.round(stav.koef * 28); // koľko polí planéty je zastavaných tvojím majetkom
  const okolie = Array.from({ length: N * 2 }, (_, k) => k / 2 + .25).filter(blizko).map(p => { const k = Math.round(p * 2), por = (k * 17) % N; return p % 1 > .5 && por < kolko * 1.1 ? otoc(p, moje[k % moje.length]) : k % 3 === 0 ? otoc(p, strom(46 + (k * 13) % 34)) : ''; }).join('');
  const kopec = (y, a, f, s) => `<path filter="url(#tien)" d="M-20 900V${y}${Array.from({ length: 9 }, (_, k) => `Q${k * 200 + 80 - s} ${y - a * (k % 2 ? 1 : .55)} ${k * 200 + 180 - s} ${y + (k % 3) * 14}`).join('')}V900z" fill="${f}"/>`;
  const r = nah(9), pada = O.pad ? Array.from({ length: 46 }, () => `<rect x="${f1(r() * 1600)}" y="${f1(r() * 520)}" width="${f1(6 + r() * 7)}" height="${f1(6 + r() * 6)}" rx="4" fill="${O.pad}" opacity="${f1(.5 + r() * .5)}" transform="rotate(${f1(r() * 20)})"/>`).join('') : '';
  const pas = (i0, i1, r0, r1, f, o = '') => { const p = n => n.map(f1).join(' '); return `<path d="M${p(na(i0, r1))}A${r1} ${r1} 0 0 1 ${p(na(i1, r1))}L${p(na(i1, r0))}A${r0} ${r0} 0 0 0 ${p(na(i0, r0))}Z" fill="${f}" ${o}/>`; };
  const polia = DOSKA.map((typ, i) => { if (!blizko(i)) return ''; const k = (i - stav.i + N) % N, tm = typ === 'V' || typ === 'L' ? '#2a2f3a' : '#fff', slova = POLIA[typ].split(' ');
    return `<g><title>${POLIA[typ]}</title>${pas(i - .475, i + .475, R - 128, R - 6, CF[typ], 'filter="url(#tien)"')}${otoc(i, ikona(typ, 0, 38, 40, tm, 2.4) + (slova.length > 1 ? t(0, 82, slova[0] === 'Výhra' ? 'Výhra' : slova[0], 21, tm, { a: 'middle' }) + t(0, 105, slova.slice(1).join(' '), 21, tm, { a: 'middle' }) : t(0, 94, slova[0], POLIA[typ].length > 9 ? 16.5 : 22, tm, { a: 'middle' }))
      + (k >= 1 && k <= 6 ? kruh(0, 134, 17, '#fff', 'filter="url(#tien)"') + t(0, 142, k, 23, '#2a2f3a', { a: 'middle' }) : ''))}</g>`; }).join('');
  const { A, B, C } = cisla(), [mx, my] = [1476, 124];
  const mini = DOSKA.map((typ, i) => { const a = (i * krok - 90) * Math.PI / 180; return kruh(mx + Math.cos(a) * 82, my + Math.sin(a) * 82, 4.2, CF[typ]); }).join('') + kto().map((h, j) => { const a = (h.i * krok - 90) * Math.PI / 180; return kruh(mx + Math.cos(a) * 82, my + Math.sin(a) * 82, j ? 8 : 11, h.farba, 'stroke="#fff" stroke-width="3"'); }).join('');
  const zivi = kto().filter(h => blizko(h.i)).map((h, j) => (j || h.meno !== 'Ema' ? otoc(h.i, skr(h, 0, 6, 74)) : '')).join('');
  return `<defs><filter id="tien" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="2" dy="5" stdDeviation="3" flood-color="#0b1c26" flood-opacity=".33"/></filter><filter id="papier"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .55 -.18"/></filter></defs>
    ${rect(0, 0, 1600, 900, 0, O.nebo[0])}${kruh(1080, 330, 470, O.nebo[1], 'filter="url(#tien)"')}${kruh(1080, 330, 300, O.nebo[2], 'filter="url(#tien)"')}${kruh(1080, 250, 74, stav.obdobie === 0 ? '#fff' : '#ffd95e', 'filter="url(#tien)"')}
    <g filter="url(#tien)" fill="#fff"><path d="M330 214q4 -44 48 -40q20 -40 64 -20q44 -8 46 34q36 4 30 26z"/><path d="M1190 180q4 -30 34 -28q16 -28 46 -12q32 -4 32 24q26 2 22 16z"/></g>
    ${kopec(500, 210, O.kopce[0], 0)}${kopec(560, 170, O.kopce[1], 90)}${kopec(610, 120, O.kopce[2], 30)}
    ${okolie}${kruh(X, Y, R + 8, O.zem, 'filter="url(#tien)"')}${kruh(X, Y, R - 2, O.zem2)}${kruh(X, Y, R - 150, O.jadro, 'filter="url(#tien)"')}${pada}${polia}${zivi}
    <g>${skr(HRACI[0], X, Y - R + 8, 150)}</g>
    <g filter="url(#tien)">${rect(24, 24, 286, 250, 4, '#fff')}</g>${kto().map((h, j) => `${j ? '' : rect(32, 32, 270, 60, 3, '#ffe9a6')}${skr(h, 66, 86 + j * 59, 50)}${t(102, 60 + j * 59, h.meno, 22, '#2a2f3a')}${t(102, 82 + j * 59, eur(h.h), 18, '#566', { w: 500 })}${t(290, 72 + j * 59, kc(h.k), 25, h.k >= 1 ? '#1f7a4c' : '#2a2f3a', { a: 'end' })}`).join('')}
    ${kruh(mx, my, 106, '#fff', 'filter="url(#tien)"')}${mini}${t(mx, my - 4, 'Vek', 20, '#566', { a: 'middle', w: 500 })}${t(mx, my + 30, '29', 38, '#2a2f3a', { a: 'middle', w: 900 })}
    ${t(1080, 64, O.n, 25, '#1f2a33', { a: 'middle' })}
    ${[['Pasívny príjem A', eur(A)], ['Výdavky B', eur(B)], ['Cashflow C', `+${eur(C)}`]].map(([n, v], j) => { const x = X + (j - 1) * 178; return t(x, [762, 748, 762][j], n, 19, '#ffffffd0', { a: 'middle', w: 500 }) + t(x, [794, 780, 794][j], v, 31, '#fff', { a: 'middle', w: 900 }); }).join('')}
    ${kocka(X - 172, 814, 66, '#fff', '#2a2f3a', 'filter="url(#tien)"')}${tlac(X - 92, 814, 264, 66, 4, '#ffd23e', '#2a2f3a', 'filter="url(#tien)"')}
    ${rect(0, 0, 1600, 900, 0, '#fff', 'filter="url(#papier)" opacity=".16" pointer-events="none"')}`;
}

// ================= 4. Bankovka (rytina a gilošové rozety) =================
function bankovka() {
  pismo = "'Barlow Semi Condensed'";
  const I = '#12403f', V = '#8c2f4b', X = 456, Y = 452, R1 = 424, R0 = 312, BM = "'Bodoni Moda'";
  const giloš = (cx, cy, r, a, n, m, f, h = 1, pocet = 1) => Array.from({ length: pocet }, (_, k) => { const b = []; for (let j = 0; j <= 720; j++) { const u = j / 720 * Math.PI * 2, q = r + a * Math.sin(n * u + k * Math.PI * 2 / pocet) + a * .45 * Math.cos(m * u); b.push(`${f1(cx + q * Math.cos(u))} ${f1(cy + q * Math.sin(u))}`); } return `<path d="M${b.join('L')}Z" fill="none" stroke="${f}" stroke-width="${h}"/>`; }).join('');
  const vlny = (y, a, n, f) => Array.from({ length: n }, (_, k) => `<path d="M0 ${y + k * 6}${Array.from({ length: 40 }, (_, j) => `Q${j * 40 + 20} ${f1(y + k * 6 + (j % 2 ? a : -a) * Math.cos(k * .22))} ${j * 40 + 40} ${y + k * 6}`).join('')}" fill="none" stroke="${f}" stroke-width=".8"/>`).join('');
  const vzor = { P: ['M0 4H8', '#cfe6d3'], E: ['M4 0V8', '#f0c9c6'], V: ['', '#f3dc92'], T: ['M0 8L8 0', '#c5dcec'], R: ['M0 0L8 8', '#f1cfe0'], S: ['M0 4H8M4 0V8', '#d9d0ec'], Z: ['M2 2h1M6 6h1', '#c4e6e2'], O: ['M0 8L8 0M0 0L8 8', '#6d7a7a'], K: ['M0 2H8M0 6H8', '#ccd3f0'], D: ['M4 1V7M1 4H7', '#f5d5b5'], L: ['M1 4h2M5 4h2', '#fbeeb0'] };
  const bod = (r, a) => { const u = a * Math.PI / 180; return [X + r * Math.cos(u), Y + r * Math.sin(u)]; }, kr = 360 / N;
  const polia = DOSKA.map((typ, i) => { const a = -90 + i * kr, k = (i - stav.i + N) % N, d = k >= 1 && k <= 6, r1 = d ? R1 + 14 : R1, p = [bod(r1, a), bod(r1, a + kr), bod(R0, a + kr), bod(R0, a)].map(q => q.map(f1).join(' ')), m = a + kr / 2, ot = m > 90 && m < 270 ? 180 : 0, [tx, ty] = bod((R1 + R0) / 2 + 4, m), [cx, cy] = bod(r1 + 13, m), cesta = `M${p[0]}A${r1} ${r1} 0 0 1 ${p[1]}L${p[2]}A${R0} ${R0} 0 0 0 ${p[3]}Z`;
    return `<g><title>${POLIA[typ]}</title><path d="${cesta}" fill="${vzor[typ][1]}"/><path d="${cesta}" fill="url(#v${typ})" stroke="${I}" stroke-width="${d ? 3 : 1.3}"/>${t(tx, ty + 6, POLIA[typ], Math.min(23, 205 / POLIA[typ].length), typ === 'O' ? '#fff' : I, { a: 'middle', x: `transform="rotate(${f1(m + ot)} ${f1(tx)} ${f1(ty)})" ${typ === 'O' ? '' : `paint-order="stroke" stroke="${vzor[typ][1]}" stroke-width="4"`}` })}${d ? kruh(cx, cy, 13, V) + t(cx, cy + 6.500, k, 18, '#fff', { a: 'middle' }) : ''}</g>`; }).join('');
  const lupene = 5 + Math.round(stav.koef * 19), { A, B, C, mzda } = cisla();
  const portret = (h, x, y, v) => `<g clip-path="url(#oval)" transform="translate(${x} ${y}) scale(${v})"><rect x="-60" y="-72" width="120" height="144" fill="#d5e8e0"/>${Array.from({ length: 36 }, (_, k) => `<path d="M-60 ${-72 + k * 4}q30 ${3 * Math.sin(k)} 60 0t60 0" stroke="${I}" stroke-width=".8" fill="none"/>`).join('')}<g filter="url(#rytina)">${skr(h, 0, 62, 122)}</g><g opacity=".5">${Array.from({ length: 60 }, (_, k) => `<path d="M${-70 + k * 3} 72L${-10 + k * 3} -72" stroke="#fff" stroke-width=".7"/>`).join('')}</g></g>`;
  const riadky = [['Mzda', eur(mzda)], ['A · pasívny príjem', eur(A)], ['B · výdavky', eur(B)], ['C · cashflow', `+${eur(C)}`]];
  return `<defs>${Object.entries(vzor).map(([k, [d]]) => `<pattern id="v${k}" width="8" height="8" patternUnits="userSpaceOnUse"><path d="${d || 'M0 0'}" stroke="${k === 'O' ? '#12403f' : '#12403f'}" stroke-width=".9" opacity=".42"/></pattern>`).join('')}<clipPath id="oval"><ellipse rx="56" ry="70"/></clipPath><filter id="rytina"><feColorMatrix values=".25 .45 .1 0 .02  .28 .5 .12 0 .1  .28 .48 .12 0 .1  0 0 0 1 0"/></filter><linearGradient id="tlacf"><stop stop-color="#cfe5dc"/><stop offset=".5" stop-color="#dfe6ee"/><stop offset="1" stop-color="#efd3dc"/></linearGradient></defs>
    ${rect(0, 0, 1600, 900, 0, 'url(#tlacf)')}${vlny(10, 7, 148, '#12403f26')}
    ${kruh(X, Y, R1 + 30, '#e6f0ec')}${giloš(X, Y, R1 + 20, 7, 112, 56, '#12403f88', .8, 2)}${polia}${kruh(X, Y, R0 - 2, '#eef4f0')}
    ${giloš(X, Y, 288, 15, 48, 24, '#12403f', .8, 4)}${giloš(X, Y, 196, 62, lupene, lupene * 2, V, .9, 5)}${giloš(X, Y, 150, 40, lupene, lupene * 3, '#12403f', .8, 4)}
    ${kruh(X, Y, 128, '#eef4f0', `stroke="${I}" stroke-width="2"`)}${t(X, Y - 62, 'KOEFICIENT SLOBODY', 18, I, { a: 'middle', w: 600 })}${t(X, Y + 24, kc(stav.koef), 86, V, { a: 'middle', f: BM, w: 900 })}${t(X, Y + 62, 'Vek 29 rokov', 23, I, { a: 'middle', w: 600 })}${t(X, Y + 88, '2. štvrťrok', 21, I, { a: 'middle', w: 500 })}
    ${kto().map(h => { const [x, y] = bod(R0 - 44, -90 + (h.i + .5) * kr); return kruh(x, y, h.meno === 'Ema' ? 40 : 29, '#fff', `stroke="${h.farba}" stroke-width="5"`) + skr(h, x, y + (h.meno === 'Ema' ? 33 : 23), h.meno === 'Ema' ? 66 : 47); }).join('')}
    ${rect(944, 24, 632, 556, 2, '#f4f8f5', `stroke="${I}" stroke-width="3"`)}${rect(954, 34, 612, 536, 0, 'none', `stroke="${I}" stroke-width="1"`)}${giloš(1476, 116, 46, 16, 14, 28, V, .8, 4)}${kocka(1449, 89, 54, '#f4f8f5', V, `stroke="${V}" stroke-width="2"`)}
    ${t(984, 92, 'Von z klietky', 50, I, { f: BM, w: 900 })}${t(984, 124, 'Osobný list majetku · séria EM 029', 22, I, { w: 500 })}
    ${portret(HRACI[0], 1082, 268, 1.72)}<ellipse cx="1082" cy="268" rx="99" ry="123" fill="none" stroke="${I}" stroke-width="4"/>${t(1082, 424, 'Ema', 32, I, { a: 'middle', f: BM, w: 900 })}${t(1082, 450, 'policajtka', 21, I, { a: 'middle', w: 500 })}
    ${riadky.map(([n, v], j) => t(1220, 212 + j * 46, n, 23, I, { w: 500 }) + t(1540, 212 + j * 46, v, 27, j === 2 ? V : I, { a: 'end' }) + `<path d="M1220 ${224 + j * 46}H1540" stroke="${I}" stroke-width=".8"/>`).join('')}${t(1220, 424, 'Hotovosť', 23, I, { w: 500 })}${t(1540, 444, eur(HRACI[0].h), 50, I, { a: 'end', f: BM, w: 900 })}
    ${tlac(980, 486, 562, 62, 2, V, '#fff')}
    ${kto().slice(1).map((h, j) => { const x = 944 + j * 216; return `${rect(x, 604, 200, 124, 2, '#f4f8f5', `stroke="${I}" stroke-width="2"`)}${skr(h, x + 44, 700, 66)}${t(x + 88, 648, h.meno, 25, I)}${t(x + 88, 676, eur(h.h), 21, I, { w: 500 })}${t(x + 88, 706, kc(h.k), 26, V, { f: BM, w: 900 })}`; }).join('')}
    ${t(944, 768, 'Čo ti padne', 24, I)}${[1, 2, 3, 4, 5, 6].map(k => { const typ = DOSKA[polePred(k)], x = 944 + ((k - 1) % 3) * 216, y = 784 + Math.floor((k - 1) / 3) * 50; return rect(x, y, 200, 42, 2, vzor[typ][1], `stroke="${I}" stroke-width="1.5"`) + t(x + 14, y + 29, k, 24, typ === 'O' ? '#fff' : V, { f: BM, w: 900 }) + t(x + 42, y + 28, POLIA[typ], 21, typ === 'O' ? '#fff' : I); }).join('')}`;
}

// ================= texty =================
const NAVRHY = {
  planeta: { n: 'Malá planéta', kresli: planeta, pravidlo: 'Svet sa točí pod tebou: vidíš len to, čo je pred tebou, a to poriadne.', nalada: 'Vrstvený vystrihovaný papier s mäkkými tieňmi. Pokojná, hravá, ale nie detská.',
    znak: 'Každá výplata je štvrťrok, a preto sa s ňou zmení ročné obdobie. Kúpený majetok vyrastá na planéte: v koeficiente 1,00 je celá tvoja.',
    farby: [['#f7c02c', 'výplata a akcia'], ['#2c9a62', 'príležitosť'], ['#d9432f', 'výdaj'], ['#23524a', 'pozadie čísel']], plus: ['Políčka pred tebou majú veľkú ikonu a názov takmer vodorovne, takže ich netreba čítať nabok', 'Škrečok beží stále na tom istom mieste, pohyb je plynulý a prirodzený', 'Myšlienka kolotoča ostáva, ale bez klietky, ktorú si nechcel(a)'],
    minus: ['Celú dráhu ukazuje len malá mapka vpravo hore', 'Panel so súvahou by bol skrytý pod tlačidlom, nie stále na očiach'], tab: ['6 polí pred sebou, veľké', 'farba, ikona aj názov', 'stredná: nová dráha a pozadie'] },
  mesto: { n: 'Mesto v noci', kresli: mesto, pravidlo: 'Čo svieti, to ti zarába.', nalada: 'Izometrické slovenské mesto pod Tatrami po zotmení. Dospelejší tón pre 15+.',
    znak: 'Na začiatku je mesto tmavé. Každá kúpa rozsvieti jednu budovu, takže pokrok vidí celá trieda bez čítania čísel.',
    farby: [['#ffd36b', 'tvoj majetok a akcia'], ['#233268', 'noc a cudzie budovy'], ['#39b58a', 'príležitosť'], ['#e4604e', 'výdaj']], plus: ['Najsilnejší pocit, že niečo buduješ', 'Celá dráha je viditeľná naraz, tvar pozná každý z Monopolov', 'Na políčkach stojí ikona, názvy sú v zozname „Čo ti padne“'],
    minus: ['Na slabom projektore je tmavý obraz horšie čitateľný', 'Názvy polí nie sú priamo na dráhe', 'Najviac kreslenia: budova pre každý druh majetku'], tab: ['celá dráha, malé ikony', 'farba a ikona', 'veľká: budovy a svetlá'] },
  nora: { n: 'Nora', kresli: nora, pravidlo: 'Hore je svetlo a každý sa k nemu prekopáva.', nalada: 'Rez zemou ako v detskej encyklopédii: teplé vnútro nory, nad ňou lúka a slnko.',
    znak: 'Koeficient slobody je šachta. Štyria škrečkovia lezú vedľa seba k povrchu a kto dosiahne 1,00, vylezie na lúku.',
    farby: [['#ffd24a', 'svetlo a výplata'], ['#6b3b28', 'zem'], ['#a9d06a', 'príležitosť'], ['#c8371f', 'akcia']], plus: ['Najľahšie sa pochopí, kto vedie a ako ďaleko je cieľ', 'Najviac využíva škrečky', 'Peniaze sú zásoby v komore, čísla A, B, C sú vrecia'],
    minus: ['Pôsobí najmladšie, treťiakom na strednej môže pripadať detská', 'Zemitá farebnosť je bližšie k dnešnému vzhľadu'], tab: ['celá dráha, stredné ikony', 'farba a ikona', 'stredná: dráha a šachty'] },
  bankovka: { n: 'Bankovka', kresli: bankovka, pravidlo: 'Všetko je nakreslené jemnou linkou ako na peniazoch.', nalada: 'Rytina, vlnky a rozety. Vážna, elegantná, s miernym humorom v portréte škrečka.',
    znak: 'Rozeta v strede sa kreslí z tvojho koeficientu: čím si slobodnejší, tým je hustejšia a zložitejšia.',
    farby: [['#12403f', 'atrament a text'], ['#8c2f4b', 'akcia a koeficient'], ['#cfe5dc', 'papier'], ['#f3dc92', 'výplata']], plus: ['Najviac prémiový a najdospelejší vzhľad', 'Každý druh poľa má aj vlastný vzor čiar, funguje aj čiernobielo a v tlači', 'Rozloženie je takmer rovnaké ako dnes'],
    minus: ['Najmenej hravý, menej animácií', 'Jemné linky môžu na starom projektore blikať'], tab: ['celá dráha s názvami', 'farba, vzor aj názov', 'malá: hlavne štýly'] },
};

function kresli() {
  const v = NAVRHY[stav.navrh];
  $('scena').innerHTML = v.kresli();
  $('scena').setAttribute('aria-label', `Ukážka hernej obrazovky: ${v.n}`);
}
function vsetko() {
  const v = NAVRHY[stav.navrh], ul = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
  $('taby').innerHTML = Object.entries(NAVRHY).map(([k, x], j) => `<button data-n="${k}" aria-pressed="${k === stav.navrh}">${j + 1}. ${x.n}</button>`).join('');
  $('obdobia').innerHTML = OBDOBIA.map((o, j) => `<button data-o="${j}" aria-pressed="${j === stav.obdobie}">${o.n.split(' · ')[1]}</button>`).join('');
  $('obdobia').hidden = stav.navrh !== 'planeta';
  $('popis').innerHTML = `<div><h2>${v.pravidlo}</h2><p>${v.nalada}</p><p><b>Hlavný nápad:</b> ${v.znak}</p><div class="farby">${v.farby.map(([f, n]) => `<span><i style="background:${f}"></i>${n}</span>`).join('')}</div></div><div><h3>Prečo áno</h3>${ul(v.plus)}</div><div><h3>Na čo si dať pozor</h3>${ul(v.minus)}</div>`;
  kresli();
}
$('porovnanie').innerHTML = `<thead><tr><th>Návrh</th><th>Čo vidíš z dráhy</th><th>Ako rozoznáš polia</th><th>Koľko práce</th></tr></thead><tbody>${Object.values(NAVRHY).map(v => `<tr><th>${v.n}</th>${v.tab.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody>`;

let bezi = false;
function hod() {
  if (bezi) return;
  stav.kocka = 1 + Math.floor(Math.random() * 6);
  const od = stav.i, ciel = od + stav.kocka, trva = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : stav.kocka * 380;
  const vyplata = DOSKA.some((typ, i) => typ === 'V' && ((i - od + N) % N || N) <= stav.kocka); // prešiel výplatou = nový štvrťrok
  const koniec = () => { stav.i = ciel % N; stav.uhol = null; if (vyplata) stav.obdobie = (stav.obdobie + 1) % 4; bezi = false; vsetko(); };
  if (!trva) return koniec();
  bezi = true; let t0 = null;
  requestAnimationFrame(function snimok(ts) {
    t0 ??= ts; const u = Math.min(1, (ts - t0) / trva), krokov = u * stav.kocka;
    if (u >= 1) return koniec();
    if (stav.navrh === 'planeta') { stav.uhol = od + krokov; kresli(); } else if (stav.i !== (od + Math.floor(krokov)) % N) { stav.i = (od + Math.floor(krokov)) % N; kresli(); }
    requestAnimationFrame(snimok);
  });
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-n], [data-o], [data-hod]');
  if (!b || bezi) return;
  if (b.dataset.n) { stav.navrh = b.dataset.n; history.replaceState(null, '', '#' + stav.navrh); vsetko(); }
  else if (b.dataset.o) { stav.obdobie = +b.dataset.o; vsetko(); } else hod();
});
$('scena').addEventListener('keydown', e => { if (e.target.closest('[data-hod]') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); hod(); } });
$('koef').addEventListener('input', e => { stav.koef = e.target.value / 100; $('koef-n').textContent = kc(stav.koef); if (!bezi) kresli(); });
if (NAVRHY[location.hash.slice(1)]) stav.navrh = location.hash.slice(1);
vsetko();
