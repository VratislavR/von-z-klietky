// Ukážka návrhov B6 (klietka v strede dosky) a C7 (ikony namiesto textu na políčkach). Nie je súčasťou hry.
import { DOSKA, POLIA } from './engine.js';
import { skrecok } from './skrecok.js';

const IKONY = {
  P: 'M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2zM9 21h6',
  E: 'M5 2h14v20l-3-2-2 2-2-2-2 2-2-2-3 2zM8 7h8M8 11h8M8 15h5',
  V: 'M18 5.5A7.5 7.5 0 1 0 18 18.5M3.5 10h10M3.5 14h10',
  T: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  R: 'M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z',
  S: 'M3 7h18v13H3zM9 7V4h6v3M9 11l6 6M15 11l-6 6',
  Z: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  O: 'M12 3L2 21h20zM12 9v5M12 17v1',
  K: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5',
  D: 'M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3M12 7v14M8 14h8',
  L: 'M12 2l3 7 7 .6-5.3 4.7 1.6 7-6.3-3.8-6.3 3.8 1.6-7L2 9.6 9 9z',
};
const $ = id => document.getElementById(id);
const R_VON = 495, R_DNU = 355, S = 500;
const bod = (r, u) => [S + r * Math.cos(u * Math.PI / 180), S + r * Math.sin(u * Math.PI / 180)];
let rezim = 'ikony';

function doska() {
  const krok = 360 / DOSKA.length;
  $('draha').innerHTML = DOSKA.map((t, i) => {
    const a0 = -90 + i * krok, a1 = a0 + krok, am = a0 + krok / 2;
    const [x0, y0] = bod(R_VON, a0), [x1, y1] = bod(R_VON, a1), [x2, y2] = bod(R_DNU, a1), [x3, y3] = bod(R_DNU, a0);
    const [tx, ty] = bod((R_VON + R_DNU) / 2, am), otoc = am > 90 && am < 270 ? 180 : 0;
    const fs = Math.min(24, Math.round((R_VON - R_DNU - 14) / (0.56 * POLIA[t].length)));
    const obsah = rezim === 'ikony'
      ? `<g transform="translate(${tx} ${ty}) scale(1.75) translate(-12 -12)"><path d="${IKONY[t]}" class="ikona"/></g>`
      : `<text x="${tx}" y="${ty}" font-size="${fs}" transform="rotate(${am + otoc} ${tx} ${ty})">${POLIA[t]}</text>`;
    return `<g class="seg" data-t="${t}"><title>${i + 1}. ${POLIA[t]}</title>
      <path d="M${x0} ${y0}A${R_VON} ${R_VON} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${R_DNU} ${R_DNU} 0 0 0 ${x3} ${y3}Z"/>${obsah}</g>`;
  }).join('');
  $('legenda').innerHTML = Object.entries(POLIA).map(([t, n]) => `<li data-t="${t}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IKONY[t]}"/></svg>${n}</li>`).join('');
  $('legenda').hidden = rezim !== 'ikony';
  document.querySelectorAll('[data-rezim]').forEach(b => b.setAttribute('aria-pressed', b.dataset.rezim === rezim));
}

// Klietka: 12 mreží, 3 stredné tvoria dvierka. Ostatné miznú s rastúcim koeficientom, pri 1,00 sa dvierka otvoria.
const MREZE = 12, DVERE = [5, 6];
function klietka() {
  const x = i => 28 + i * (144 / (MREZE - 1));
  const bezne = [...Array(MREZE).keys()].filter(i => !DVERE.includes(i));
  $('mreze').innerHTML = `<defs><clipPath id="kruh"><circle cx="100" cy="100" r="88"/></clipPath></defs>
    <g clip-path="url(#kruh)">
      ${bezne.map((i, j) => `<rect class="mreza" data-prah="${((j + 1) / (bezne.length + 1)).toFixed(2)}" x="${x(i) - 2.5}" y="0" width="5" height="200" rx="2.5"/>`).join('')}
      <g class="dvere"><rect x="${x(5) - 6}" y="40" width="${x(6) - x(5) + 12}" height="124" rx="6" class="ram"/>
        ${DVERE.map(i => `<rect x="${x(i) - 2.5}" y="40" width="5" height="124" rx="2.5"/>`).join('')}
        <circle cx="${x(6) + 1}" cy="104" r="4" class="kluc"/></g>
    </g>
    <circle cx="100" cy="100" r="88" class="obruc"/>`;
}

const zostava = n => (n === 1 ? 'Zostáva 1 mreža' : n >= 2 && n <= 4 ? `Zostávajú ${n} mreže` : `Zostáva ${n} mreží`);

function nastav(k) {
  $('koef').value = k;
  $('koef-hodnota').textContent = Number(k).toFixed(2).replace('.', ',');
  document.querySelectorAll('.mreza').forEach(m => m.classList.toggle('prec', k >= +m.dataset.prah));
  const von = k >= 1;
  $('klietka').classList.toggle('von', von);
  $('popis').textContent = von
    ? 'Dvierka sú otvorené – pasívny príjem pokryje všetky výdavky. Škrečok je von z klietky!'
    : `Každá investícia odstráni ďalšiu mrežu. ${zostava(document.querySelectorAll('.mreza:not(.prec)').length)} + dvierka.`;
}

$('fig').innerHTML = skrecok('#e03131', false);
klietka(); doska(); nastav(0.25);
$('koef').addEventListener('input', e => nastav(+e.target.value));
document.addEventListener('click', e => {
  const r = e.target.closest('[data-rezim]'); if (r) { rezim = r.dataset.rezim; doska(); }
  const k = e.target.closest('[data-k]'); if (k) nastav(+k.dataset.k);
});
