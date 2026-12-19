// Návrhy dizajnu: jedna herná obrazovka, štyri vizuálne štýly.
const TYPES = {
  P:  { name: 'Príležitosť', short: 'Príl.', icon: 'M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2zM9 21h6' },
  E:  { name: 'Extra výdaj', short: 'Výdaj', icon: 'M5 2h14v20l-3-2-2 2-2-2-2 2-2-2-3 2zM8 7h8M8 11h8M8 15h5' },
  V:  { name: 'Výplata', short: 'Výplata', icon: 'M17 6a7 7 0 1 0 0 12M4 10h10M4 14h10' },
  T:  { name: 'Trh', short: 'Trh', icon: 'M3 17l6-6 4 4 8-8M15 7h6v6' },
  R:  { name: 'Rodina', short: 'Rodina', icon: 'M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z' },
  S:  { name: 'Strata práce', short: 'Bez práce', icon: 'M3 7h18v13H3zM9 7V4h6v3M9 11l6 6M15 11l-6 6' },
  Z:  { name: 'Zdravie', short: 'Zdravie', icon: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z' },
  O:  { name: 'Podvod', short: 'Podvod', icon: 'M12 3L2 21h20zM12 9v5M12 17v1' },
  K:  { name: 'Vzdelanie', short: 'Kurz', icon: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5' },
  D:  { name: 'Dobročinnosť', short: 'Charita', icon: 'M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3M12 7v14M8 14h8' },
  L:  { name: 'Výhra v lotto', short: 'Lotto', icon: 'M12 2l3 7 7 .6-5.3 4.7 1.6 7-6.3-3.8-6.3 3.8 1.6-7L2 9.6 9 9z' },
};

// 56 polí: Výplata na každom 7. poli, medzi nimi 8 blokov po 6 (skladba podľa dizajnu v1.0 §4).
const BLOCKS = ['PEEPRP', 'PTPEPZ', 'PEPOPT', 'KPEPSP', 'PTPEPL', 'POPEPZ', 'DPEPTP', 'PRPETS'];
const FIELDS = BLOCKS.flatMap(b => ['V', ...b]);
console.assert(FIELDS.length === 56, 'doska musí mať 56 polí');
const count = t => FIELDS.filter(f => f === t).length;
console.assert(count('P') === 23 && count('E') === 9 && count('V') === 8 && count('T') === 5, 'skladba polí nesedí s dizajnom');

const PLAYERS = [
  { name: 'Lucia', job: 'Zdravotná sestra', koef: 0.12, pos: 17, c: 'p1' },
  { name: 'Tomáš', job: 'Junior tester v IT', koef: 0.04, pos: 23, c: 'p2' },
  { name: 'Ema', job: 'Predavačka', koef: 0.21, pos: 23, c: 'p3' },
  { name: 'Matej', job: 'Policajt', koef: 0.09, pos: 40, c: 'p4' },
];
const ACTIVE = 0;

const THEMES = {
  klietka: {
    label: 'Klietka', layout: 'grid',
    intro: 'Tmavá „herňa“: zelené súkno, zlaté mince, za doskou mreže klietky. Vážnejší tón pre 15+, dobre vyzerá na projektore aj v tmavom režime.',
    good: ['Pôsobí dospelo – stredoškoláci sa necítia ako na detskej hre', 'Najlepšia čitateľnosť čísel (zlatá na tmavej)', 'Štvorcová doska ako Monopoly – každý ju hneď pozná'],
    risk: ['Na slabom školskom projektore môže byť tmavá', 'Menej „roztomilá“, škrečok je len logo'],
  },
  zosit: {
    label: 'Zošit', layout: 'ring',
    intro: 'Hra nakreslená perom v štvorčekovom zošite, farby ako zvýrazňovače. Priamo nadväzuje na papierový hrací arch a dá sa vytlačiť čiernobielo.',
    good: ['Rovnaký vzhľad online aj na vytlačenom archu', 'Školský, ľahký, „urob si sám“ pocit', 'Kruhová dráha ako klietka/koliesko'],
    risk: ['Ručné písmo je pri malých číslach horšie čitateľné', 'Môže pôsobiť menej „herne“'],
  },
  neon: {
    label: 'Neón', layout: 'grid',
    intro: 'Moderná online herňa v štýle richup.io: tmavofialové pozadie, sklenené panely, farebný pruh na každom poli. Pôsobí ako hra, nie ako učebnica.',
    good: ['Najbližšie k tomu, čo žiaci poznajú z online hier', 'Výborné pre multiplayer s lobby a chatom', 'Farebné pruhy nechávajú miesto pre ikony a ceny'],
    risk: ['Najviac sa podobá konkurencii, menej vlastnej identity', 'Najviac práce s animáciami, aby to „žilo“'],
  },
  skrecky: {
    label: 'Škrečky', layout: 'ring',
    intro: 'Teplé pastelové farby, mäkké „plastelínové“ tvary, veľký škrečok v strede kolieska. Nadväzuje na tvoju súčasnú plochu so škrečkami a farbami polí.',
    good: ['Silná vlastná identita – škrečok v koliesku = „krysí závod“', 'Farby polí zhodné s tvojím prototypom (zelená, červená, žltá, modrá)', 'Najprístupnejší pre žiakov, ktorí sa financií boja'],
    risk: ['Pre starších študentov môže pôsobiť detsky', 'Potrebuje kvalitné ilustrácie škrečkov (grafik)'],
  },
};

const svgIcon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const tokensAt = i => PLAYERS.filter(p => p.pos === i).map(p => `<span class="tok" style="--pc:var(--${p.c})" title="${p.name}"></span>`).join('');

const center = () => `
  <div class="center">
    <span class="logo big" aria-hidden="true"></span>
    <div class="title">VON Z KLIETKY</div>
    <div class="sub">Rok 6 · štvrťrok 3 · kolo 3 z ~6</div>
    <div class="dice" aria-label="Hodená kocka: 4"><i></i><i></i><i></i><i></i></div>
    <div class="turn">Na ťahu: <b>${PLAYERS[ACTIVE].name}</b></div>
  </div>`;

// Štvorcová doska 15 × 15 – obvod je presne 56 polí, rohy padnú na Výplaty.
function gridPos(i) {
  if (i <= 14) return [15, 15 - i];
  if (i <= 28) return [15 - (i - 14), 1];
  if (i <= 42) return [1, i - 27];
  return [i - 41, 15];
}
function renderGrid(el) {
  el.className = 'board grid';
  el.innerHTML = FIELDS.map((t, i) => {
    const [r, c] = gridPos(i), here = PLAYERS[ACTIVE].pos === i ? ' here' : '';
    return `<div class="cell${here}" data-t="${t}" style="grid-area:${r}/${c}" title="${i + 1}. ${TYPES[t].name}">
      <span class="no">${i + 1}</span>${svgIcon(TYPES[t].icon)}<span class="lbl">${TYPES[t].short}</span>${tokensAt(i)}</div>`;
  }).join('') + center();
}

// Kruhová dráha (koliesko) v SVG.
function renderRing(el) {
  el.className = 'board ring';
  const C = 500, RO = 495, RI = 380, n = FIELDS.length, step = 360 / n;
  const pt = (r, a) => [C + r * Math.cos(a * Math.PI / 180), C + r * Math.sin(a * Math.PI / 180)];
  const parts = FIELDS.map((t, i) => {
    const a0 = -90 + i * step, a1 = a0 + step, am = a0 + step / 2;
    const [x0, y0] = pt(RO, a0), [x1, y1] = pt(RO, a1), [x2, y2] = pt(RI, a1), [x3, y3] = pt(RI, a0);
    const [tx, ty] = pt((RO + RI) / 2, am);
    const flip = am > 90 && am < 270 ? 180 : 0;
    const here = PLAYERS[ACTIVE].pos === i ? ' here' : '';
    const toks = PLAYERS.filter(p => p.pos === i).map((p, k) => {
      const [px, py] = pt(RI - 22 - k * 30, am);
      return `<circle class="tok" cx="${px}" cy="${py}" r="12" style="--pc:var(--${p.c})"><title>${p.name}</title></circle>`;
    }).join('');
    return `<g class="seg${here}" data-t="${t}"><title>${i + 1}. ${TYPES[t].name}</title>
      <path d="M${x0} ${y0}A${RO} ${RO} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${RI} ${RI} 0 0 0 ${x3} ${y3}Z"/>
      <text x="${tx}" y="${ty}" transform="rotate(${am + flip} ${tx} ${ty})">${TYPES[t].name}</text></g>${toks}`;
  }).join('');
  el.innerHTML = `<svg viewBox="0 0 1000 1000" role="img" aria-label="Kruhová herná dráha, 56 polí">${parts}</svg>${center()}`;
}

function renderPlayers() {
  document.getElementById('players').innerHTML = PLAYERS.map((p, i) => `
    <li class="${i === ACTIVE ? 'active' : ''}"><span class="av" style="--pc:var(--${p.c})">${p.name[0]}</span>
      <div><strong>${p.name}</strong><small class="muted">${p.job}</small></div>
      <span class="mini"><i style="width:${p.koef * 100}%"></i></span><b>${p.koef.toFixed(2).replace('.', ',')}</b></li>`).join('');
}

function renderCompare() {
  document.getElementById('compare').innerHTML = Object.entries(THEMES).map(([k, t], i) => `
    <article class="opt"><h3>${String.fromCharCode(65 + i)} · ${t.label}</h3>
      <p class="muted">Rozloženie: ${t.layout === 'grid' ? 'štvorcová doska' : 'kruhové koliesko'}</p>
      <h4>Silné stránky</h4><ul>${t.good.map(g => `<li>${g}</li>`).join('')}</ul>
      <h4>Riziká</h4><ul>${t.risk.map(g => `<li>${g}</li>`).join('')}</ul>
      <button class="btn" data-go="${k}">Pozrieť variant ${String.fromCharCode(65 + i)}</button></article>`).join('');
}

function setTheme(key) {
  if (!THEMES[key]) key = 'klietka';
  const t = THEMES[key];
  document.body.dataset.theme = key;
  document.getElementById('intro').textContent = t.intro;
  (t.layout === 'grid' ? renderGrid : renderRing)(document.getElementById('board'));
  document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.go === key));
  if (location.hash.slice(1) !== key) history.replaceState(null, '', '#' + key);
}

document.getElementById('tabs').innerHTML = Object.entries(THEMES)
  .map(([k, t], i) => `<button data-go="${k}">${String.fromCharCode(65 + i)} · ${t.label}</button>`).join('');
document.addEventListener('click', e => {
  const b = e.target.closest('[data-go]');
  if (b) { setTheme(b.dataset.go); if (b.closest('#compare')) window.scrollTo({ top: 0, behavior: 'smooth' }); }
});
window.addEventListener('hashchange', () => setTheme(location.hash.slice(1)));
renderPlayers();
renderCompare();
setTheme(location.hash.slice(1));
