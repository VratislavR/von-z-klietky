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

// Klietka pre škrečka: kupola z kovových mreží, obruče, vanička s pilinami a dvierka vpredu.
// Bočné mreže (8) zapadnú do vaničky s rastúcim koeficientom, pri 1,00 sa dvierka vyklopia.
const BOCNE = [36, 164, 48, 152, 60, 140, 72, 128]; // poradie odstraňovania: zvonka dnu, striedavo
const KUPOLA = [36, 48, 60, 72, 86, 100, 114, 128, 140, 152, 164];
const vrch = x => 92 - 58 * Math.sqrt(Math.max(0, 1 - ((x - 100) / 70) ** 2));
function mreza(x, odY) { // rovná časť od vaničky hore, potom oblúk do vrcholu kupoly
  return `M${x} ${odY}L${x} 92Q${x} ${vrch(x) - 4} ${100 + (x - 100) * 0.08} 34`;
}
function klietka() {
  $('mreze').innerHTML = `<defs>
      <linearGradient id="kov" x1="0" x2="1"><stop offset="0" stop-color="#8d939c"/><stop offset=".45" stop-color="#f4f6f8"/><stop offset="1" stop-color="#9aa1ab"/></linearGradient>
      <linearGradient id="vanicka" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f08a3c"/><stop offset="1" stop-color="#c8611f"/></linearGradient>
    </defs>
    <circle cx="100" cy="22" r="9" class="hacik"/>
    ${KUPOLA.filter(x => x > 72 && x < 128).map(x => `<path class="drot pevny" d="${mreza(x, 112)}"/>`).join('')}
    ${BOCNE.map((x, j) => `<path class="drot mreza" data-prah="${((j + 1) / (BOCNE.length + 1)).toFixed(2)}" d="${mreza(x, 182)}"/>`).join('')}
    <path class="obruc" d="M30 92Q100 104 170 92"/>
    <path class="obruc tenka" d="M30 140Q100 150 170 140"/>
    <path class="obruc" d="M30 182Q100 192 170 182"/>
    <rect x="18" y="180" width="164" height="30" rx="12" fill="url(#vanicka)"/>
    <rect x="24" y="183" width="152" height="5" rx="2.5" fill="#ffffff55"/>
    ${Array.from({ length: 22 }, (_, i) => `<ellipse cx="${30 + i * 6.7}" cy="${181 + (i % 3)}" rx="4" ry="1.6" fill="${i % 2 ? '#e9c27a' : '#d9a85a'}"/>`).join('')}`;
  $('dvere').innerHTML = `<svg viewBox="0 0 56 70" aria-hidden="true">
      <rect x="2" y="2" width="52" height="66" rx="6" class="ram"/>
      ${[14, 28, 42].map(x => `<line x1="${x}" y1="4" x2="${x}" y2="66" class="drot"/>`).join('')}
      <line x1="4" y1="35" x2="52" y2="35" class="drot"/>
      <rect x="46" y="28" width="9" height="14" rx="3" class="zapadka"/></svg>`;
}

const zostava = n => (n === 0 ? 'Ostali už len' : n === 1 ? 'Zostáva 1 mreža' : n >= 2 && n <= 4 ? `Zostávajú ${n} mreže` : `Zostáva ${n} mreží`);

function nastav(k) {
  $('koef').value = k;
  $('koef-hodnota').textContent = Number(k).toFixed(2).replace('.', ',');
  document.querySelectorAll('.mreza').forEach(m => m.classList.toggle('prec', k >= +m.dataset.prah));
  const von = k >= 1;
  $('klietka').classList.toggle('von', von);
  $('popis').textContent = von
    ? 'Dvierka sú otvorené – pasívny príjem pokryje všetky výdavky. Škrečok je von z klietky!'
    : `Každá investícia odstráni ďalšiu mrežu. ${zostava(document.querySelectorAll('.mreza:not(.prec)').length)}${document.querySelectorAll('.mreza:not(.prec)').length ? ' +' : ''} dvierka.`;
}

$('fig').innerHTML = skrecok('#e03131', false);
klietka(); doska(); nastav(0.25);
$('koef').addEventListener('input', e => nastav(+e.target.value));
document.addEventListener('click', e => {
  const r = e.target.closest('[data-rezim]'); if (r) { rezim = r.dataset.rezim; doska(); }
  const k = e.target.closest('[data-k]'); if (k) nastav(+k.dataset.k);
});
