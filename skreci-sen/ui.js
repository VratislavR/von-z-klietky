// Rozhranie hry Škrečí sen. Škrečky, hudba, doska, dialógy a efekty sú prevzaté z hry Von z klietky (../js, ../hra.css).
import { novaHra, odohraj, posun, naTahu, ukonciPoKole, poradie, percent, odmena, spolu, rod, N } from './engine.js';
import { DOSKA, BANKOVKY, VRECKOVE, START_PENIAZE } from './data.js';
import { skrecok, FARBY_OBLECENIA } from '../js/skrecok.js';
import { zapni, vypni, zvuk, nastavStyl, nastavHlasitost, stlm, STYLY } from '../js/hudba.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const animujem = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
const cakaj = ms => new Promise(r => setTimeout(r, animujem() ? ms : 0));
const pamat = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
const ULOZENIE = 'sen-hra-v1';
const fig = p => skrecok(p.farba, p.zena);

let g = null, faza = 'nic', pokracuj = null, zalozka = 'peniaze';
let tempoPC = +(pamat('vzk-tempo') || 1);
const pc = (p, ms) => (p.ai ? ms * tempoPC : ms);

const LEGENDA = [
  ['V', '🏁', 'Štart', `vreckové ${VRECKOVE} € a odmena prasiatka`], ['P', '🐕', 'Zarobíš', 'dáš peniaze do prasiatka, alebo do peňaženky?'],
  ['E', '✏️', 'Potrebujem', 'musíš zaplatiť'], ['D', '🍭', 'Chcem', 'kúpiš si to, alebo odoláš?'], ['S', '❓', 'Tajomná karta', 'prekvapenie'],
  ['R', '🐷', 'Prasiatko', 'prelož peniaze z peňaženky'], ['T', '❤️', 'Darovanie', 'pomôž druhým a získaš úsmev'], ['O', '🤒', 'Chrípka', 'vynecháš kolo'],
];
$('legenda').innerHTML = LEGENDA.map(([t, i, n, x]) => `<li><span class="chip" data-t="${t}">${i}</span><b>${n}</b> – ${x}</li>`).join('');

// ================= 1. nastavenie (ako vo Von z klietky) =================
const nastavenie = Array.from({ length: 4 }, (_, i) => ({ meno: '', zena: i % 2 === 1, farba: FARBY_OBLECENIA[i], ai: i > 0 }));
let pocet = 2;
function kresliNastavenie() {
  $('pocet').innerHTML = [1, 2, 3, 4].map(n => `<button class="btn${n === pocet ? ' primary' : ''}" data-pocet="${n}" aria-pressed="${n === pocet}">${n}</button>`).join('');
  $('hraci-setup').innerHTML = nastavenie.slice(0, pocet).map((h, i) => `
    <article class="box hrac-set">
      <div class="nahlad">${skrecok(h.farba, h.zena, 'velky')}</div>
      <label>Meno <input id="meno-${i}" value="${esc(h.meno)}" placeholder="Hráč ${i + 1}" maxlength="16" autocomplete="off"></label>
      <fieldset><legend>Postava</legend>
        <label class="radio"><input type="radio" name="poh-${i}" value="m" ${h.zena ? '' : 'checked'}> Škrečok</label>
        <label class="radio"><input type="radio" name="poh-${i}" value="z" ${h.zena ? 'checked' : ''}> Škrečica</label>
      </fieldset>
      <fieldset><legend>Farba oblečenia</legend><div class="farby">${FARBY_OBLECENIA.map(f => `
        <label class="farba" style="--f:${f}"><input type="radio" name="farba-${i}" value="${f}" ${f === h.farba ? 'checked' : ''} aria-label="farba ${f}"></label>`).join('')}</div>
      </fieldset>
      <label class="check"><input type="checkbox" id="ai-${i}" ${h.ai ? 'checked' : ''}> Hrá počítač</label>
    </article>`).join('');
  $('btn-pokracuj').hidden = !pamat(ULOZENIE);
}
$('setup').addEventListener('click', e => { const b = e.target.closest('[data-pocet]'); if (b) { pocet = +b.dataset.pocet; kresliNastavenie(); } });
$('setup').addEventListener('input', e => {
  const m = e.target.id.match(/^(meno|ai)-(\d)$/) || e.target.name?.match(/^(poh|farba)-(\d)$/);
  if (!m) return;
  const h = nastavenie[+m[2]];
  if (m[1] === 'meno') h.meno = e.target.value;
  if (m[1] === 'ai') h.ai = e.target.checked;
  if (m[1] === 'poh') h.zena = e.target.value === 'z';
  if (m[1] === 'farba') h.farba = e.target.value;
  if (m[1] === 'poh' || m[1] === 'farba') e.target.closest('.hrac-set').querySelector('.nahlad').innerHTML = skrecok(h.farba, h.zena, 'velky');
});

// ================= 2. losovanie snov =================
$('btn-losuj').addEventListener('click', () => {
  g = novaHra({ hraci: nastavenie.slice(0, pocet).map((h, i) => ({ ...h, meno: h.meno.trim() || `Hráč ${i + 1}` })), kola: +$('kola').value });
  $('los').innerHTML = g.hraci.map((p, i) => `<article class="box los-karta" style="--d:${i * 0.35}s">
      <div class="los-hlava">${fig(p)}<div><strong>${esc(p.meno)}</strong><small class="muted">šetrí na</small></div></div>
      <div class="sen-velky"><span>${p.sen.ikona}</span><b>${esc(p.sen.nazov)}</b><em>${p.sen.cena} €</em></div>
      <p class="muted">V peňaženke má ${START_PENIAZE} €, prasiatko je prázdne.</p></article>`).join('');
  ukaz('losovanie');
});

// hudba: zvuk smie začať až po kliknutí; voľby zdieľa s hrou Von z klietky
let hudba = pamat('vzk-hudba') !== '0';
$('styl-hudby').innerHTML = Object.entries(STYLY).map(([k, s]) => `<option value="${k}">${s.nazov}</option>`).join('');
$('styl-hudby').value = STYLY[pamat('vzk-styl')] ? pamat('vzk-styl') : 'marimba';
$('hlasitost').value = pamat('vzk-hlasitost') ?? 60;
nastavStyl($('styl-hudby').value); nastavHlasitost($('hlasitost').value / 100);
document.addEventListener('pointerdown', e => { if (e.target.closest('.btn, .zalozky button')) zvuk('klik'); });
const kresliHudbu = () => { $('btn-hudba').setAttribute('aria-pressed', hudba); $('btn-hudba').classList.toggle('vyp', !hudba); };
$('btn-hudba').addEventListener('click', () => { hudba = !hudba; kresliHudbu(); pamat('vzk-hudba', hudba ? '1' : '0'); hudba ? zapni() : vypni(); });
$('styl-hudby').addEventListener('change', e => { nastavStyl(e.target.value); pamat('vzk-styl', e.target.value); if (hudba) zapni(); });
$('hlasitost').addEventListener('input', e => { nastavHlasitost(e.target.value / 100); pamat('vzk-hlasitost', e.target.value); });
$('rychlost').value = String(tempoPC);
$('rychlost').addEventListener('change', e => { tempoPC = +e.target.value; pamat('vzk-tempo', e.target.value); });
kresliHudbu();
for (const id of ['btn-start', 'btn-pokracuj']) $(id).addEventListener('click', () => { if (hudba) zapni(); });
$('btn-start').addEventListener('click', () => { ukaz('hra'); hraj(); });
$('btn-pokracuj').addEventListener('click', () => {
  try { g = JSON.parse(pamat(ULOZENIE)); } catch { return; }
  if (g) { ukaz('hra'); hraj(); }
});
let potvrdNovu = 0; // druhé kliknutie do 3 s potvrdí (confirm v niektorých rámoch nefunguje)
$('btn-nova').addEventListener('click', e => {
  if (Date.now() - potvrdNovu > 3000) { potvrdNovu = Date.now(); e.target.textContent = 'Naozaj? Klikni znova'; setTimeout(() => { e.target.textContent = 'Nová hra'; }, 3000); return; }
  try { localStorage.removeItem(ULOZENIE); } catch { /* nič */ }
  location.reload();
});
$('btn-posledne').addEventListener('click', () => { ukonciPoKole(g); g.log.push('Učiteľ: toto je posledné kolo.'); kresliStred(); });

function ukaz(obrazovka) {
  for (const id of ['setup', 'losovanie', 'hra', 'koniec']) $(id).hidden = id !== obrazovka;
  $('menu').hidden = obrazovka !== 'hra';
  window.scrollTo(0, 0);
}

// ================= 3. hra =================
const R_VON = 495, R_DNU = 355, STRED = 500;
const bod = (r, uhol) => [STRED + r * Math.cos(uhol * Math.PI / 180), STRED + r * Math.sin(uhol * Math.PI / 180)];
const uholPola = i => -90 + (i + 0.5) * 360 / N;
const NAPIS = { V: f => `+${f.suma} €`, P: f => `+${f.suma} €`, E: f => `−${f.suma} €`, D: f => `${f.suma} €?`, S: () => '?', R: () => 'šetri', T: f => `${f.suma} € ❤`, O: () => 'stoj' };

function kresliDosku() {
  const krok = 360 / N;
  const polia = DOSKA.map((f, i) => {
    const a0 = -90 + i * krok, a1 = a0 + krok;
    const [x0, y0] = bod(R_VON, a0), [x1, y1] = bod(R_VON, a1), [x2, y2] = bod(R_DNU, a1), [x3, y3] = bod(R_DNU, a0);
    const [ix, iy] = bod(462, a0 + krok / 2), [tx, ty] = bod(392, a0 + krok / 2);
    return `<g class="seg" data-t="${f.t}" data-i="${i}"><title>${i + 1}. ${esc(f.nazov)}</title>
      <path d="M${x0} ${y0}A${R_VON} ${R_VON} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${R_DNU} ${R_DNU} 0 0 0 ${x3} ${y3}Z"/>
      <text class="ik" x="${ix}" y="${iy}">${f.ikona}</text><text x="${tx}" y="${ty}" font-size="${f.t === 'S' ? 44 : 25}">${NAPIS[f.t](f)}</text></g>`;
  }).join('');
  $('board').innerHTML = `<svg viewBox="0 0 1000 1000" role="img" aria-label="Herná dráha, ${N} políčok">${polia}</svg>
    <div class="center" id="stred"></div><div class="figurky" id="figurky"></div>`;
  $('figurky').innerHTML = g.hraci.map((p, i) => `<div class="fig" id="fig-${i}" title="${esc(p.meno)}"><div class="telo">${fig(p)}</div></div>`).join('');
}
function polozFigurky() {
  const naPoli = {};
  g.hraci.forEach((p, i) => {
    const k = (naPoli[p.pole] = (naPoli[p.pole] ?? -1) + 1);
    const [x, y] = bod((R_VON + R_DNU) / 2 - k * 52, uholPola(p.pole));
    const el = $(`fig-${i}`);
    el.style.left = x / 10 + '%'; el.style.top = y / 10 + '%';
    el.classList.toggle('aktivny', i === g.na && !g.koniec);
    el.classList.toggle('hotovo', p.splnene !== null);
  });
  document.querySelectorAll('.seg').forEach(s => s.classList.toggle('here', +s.dataset.i === naTahu(g).pole));
}

function kocka(n) {
  const body = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] }[n] || [];
  return `<span class="kocka" aria-label="Kocka: ${n}">${Array.from({ length: 9 }, (_, i) => `<i${body.includes(i + 1) ? ' class="on"' : ''}></i>`).join('')}</span>`;
}
let poslednaKocka = 1;
function kresliStred() {
  const p = naTahu(g);
  $('stred').innerHTML = `
    <span class="logo big" aria-hidden="true"></span>
    <div class="title">ŠKREČÍ SEN</div>
    <div class="sub">Kolo ${Math.min(g.kolo + 1, g.maxKol)} z ${g.maxKol}${g.posledneKolo !== null ? ' · posledné kolo' : ''}</div>
    <div class="kocky">${kocka(poslednaKocka)}</div>
    <div class="turn"><span class="mini-fig">${fig(p)}</span> Na ťahu: <b>${esc(p.meno)}</b></div>
    <p class="udalost">${esc(g.log.at(-1) || '')}</p>
    ${faza === 'hod' ? '<button class="btn primary big" id="btn-hod">Hodiť kockou</button>' : ''}`;
  $('btn-hod')?.focus({ preventScroll: true });
}
$('board').addEventListener('click', e => { if (e.target.id === 'btn-hod' && pokracuj) { const r = pokracuj; pokracuj = null; r(); } });

// sumy sa „pretočia“ k novej hodnote (z Von z klietky)
const pocitadla = {};
function pocitadlo(id, ciel) {
  const a = pocitadla[id];
  if (!a || !animujem()) { pocitadla[id] = { od: ciel, ciel, t0: 0, hodnota: ciel }; return `${ciel} €`; }
  if (a.ciel !== ciel) { a.od = a.hodnota; a.ciel = ciel; a.t0 = performance.now(); requestAnimationFrame(tik); }
  return `${Math.round(a.hodnota)} €`;
}
function tik(t) {
  let bezi = false;
  for (const [id, a] of Object.entries(pocitadla)) {
    if (a.hodnota === a.ciel) continue;
    const k = Math.min(1, (t - a.t0) / 900);
    a.hodnota = k >= 1 ? a.ciel : a.od + (a.ciel - a.od) * (1 - (1 - k) ** 3);
    const el = $(id);
    if (el) { el.textContent = `${Math.round(a.hodnota)} €`; el.classList.toggle('plus', k < 1 && a.ciel > a.od); el.classList.toggle('minus', k < 1 && a.ciel < a.od); }
    if (k < 1) bezi = true;
  }
  if (bezi) requestAnimationFrame(tik);
}

const kruh = (pct, obsah) => `<span class="kruh" role="img" aria-label="Našetrené ${pct} % sna">
  <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" class="dno"/><circle cx="32" cy="32" r="28" class="plny" pathLength="100" stroke-dasharray="${pct} 100"/></svg>${obsah}</span>`;
function kresliHracov() {
  $('rohy').innerHTML = g.hraci.map((p, i) => `<li class="roh r${i}${i === g.na ? ' active' : ''}">
      ${kruh(percent(p), `<span class="mini-fig">${fig(p)}</span>`)}
      <div><strong>${esc(p.meno)}${p.ai ? ' <small class="tag">PC</small>' : ''}</strong>
        <small class="muted">${p.sen.ikona} ${esc(p.sen.nazov)} · ${p.sen.cena} €</small>
        <span class="suma">${p.splnene !== null ? `🎉 splnený (${p.splnene}.)` : `🐷 <span id="ps-${i}">${pocitadlo(`ps-${i}`, p.prasiatko)}</span> · 👛 <span id="pp-${i}">${pocitadlo(`pp-${i}`, p.penazenka)}</span>`}</span>
        <small>${'😊'.repeat(Math.min(p.usmevy, 6))}${p.usmevy > 6 ? ` ×${p.usmevy}` : ''}</small></div></li>`).join('');
}

// suma rozložená na bankovky 100 – 5 € (deti vidia, z čoho sa skladá)
function bankovky(suma) {
  const out = [];
  for (const b of BANKOVKY) for (; suma >= b; suma -= b) out.push(`<span class="bk b${b}">${b}</span>`);
  return out.join('') || '<span class="muted">prázdne</span>';
}
function kresliPanel() {
  const p = naTahu(g);
  document.querySelectorAll('#zalozky button').forEach(b => b.setAttribute('aria-selected', b.dataset.zal === zalozka));
  if (zalozka === 'list') return kresliList(p);
  const chyba = Math.max(0, p.sen.cena - spolu(p)), od = odmena(p);
  $('panel').innerHTML = `
    <section class="box sen">
      <h3><span class="mini-fig">${fig(p)}</span> ${esc(p.meno)} šetrí na</h3>
      <div class="sen-velky"><span>${p.sen.ikona}</span><b>${esc(p.sen.nazov)}</b><em>${p.sen.cena} €</em></div>
      <div class="pruh" role="progressbar" aria-valuemin="0" aria-valuemax="${p.sen.cena}" aria-valuenow="${Math.min(spolu(p), p.sen.cena)}" aria-label="Našetrené">
        <i class="pras" style="width:${Math.min(100, 100 * p.prasiatko / p.sen.cena)}%"></i><i class="pen" style="width:${Math.min(100 - Math.min(100, 100 * p.prasiatko / p.sen.cena), 100 * p.penazenka / p.sen.cena)}%"></i></div>
      <p>${p.splnene !== null ? '🎉 Sen je splnený!' : chyba ? `Chýba ešte <b>${chyba} €</b>.` : 'Máš dosť! Sen si kúpiš na konci ťahu.'}</p>
    </section>
    <section class="box mesec">
      <h3>🐷 Prasiatko <span class="cash" id="pan-ps">${pocitadlo('pan-ps', p.prasiatko)}</span></h3>
      <div class="bks">${bankovky(p.prasiatko)}</div>
      <small class="muted">${od ? `Pri Štarte ti pridá odmenu ${od} €.` : 'Keď v ňom budeš mať 50 €, pri Štarte ti pridá 5 €.'}</small>
    </section>
    <section class="box mesec">
      <h3>👛 Peňaženka <span class="cash" id="pan-pp">${pocitadlo('pan-pp', p.penazenka)}</span></h3>
      <div class="bks">${bankovky(p.penazenka)}</div>
      <small class="muted">Z peňaženky platíš to, čo chceš aj potrebuješ.</small>
    </section>
    <section class="box"><h3>Úsmevy: ${p.usmevy}</h3>${p.usmevy ? `<p class="usmevy">${'😊'.repeat(p.usmevy)}</p>` : ''}<small class="muted">Úsmev dostaneš za radosť a za pomoc druhým.</small></section>`;
}
const plus = n => (n ? `+${n}` : '');
const riadky = z => z.map(r => `<tr><td>${r.tah || '–'}</td><td>${esc(r.co)}</td><td class="pos">${plus(r.prijem)}</td><td class="neg">${r.vydavok ? `−${r.vydavok}` : ''}</td>
  <td>${r.doPras > 0 ? `+${r.doPras}` : r.doPras < 0 ? `−${-r.doPras}` : ''}</td><td>${r.pen}</td><td>${r.pras}</td></tr>`).join('');
const HLAVICKA = '<thead><tr><th>Ťah</th><th>Čo sa stalo</th><th>Príjem</th><th>Výdavok</th><th>Do prasiatka</th><th>👛</th><th>🐷</th></tr></thead>';
function kresliList(p) {
  $('panel').innerHTML = `<section class="box"><h3><span class="mini-fig">${fig(p)}</span> Záznamový list: ${esc(p.meno)}</h3>
    <div class="scroll"><table class="tab zaznam">${HLAVICKA}<tbody>${riadky(p.zaznam.slice(-14))}</tbody></table></div>
    <small class="muted">Každý pohyb peňazí v eurách. 👛 = peňaženka, 🐷 = prasiatko po zápise.</small></section>`;
}
$('zalozky').addEventListener('click', e => { const b = e.target.closest('[data-zal]'); if (b) { zalozka = b.dataset.zal; kresliPanel(); } });
function kresli() { kresliStred(); kresliHracov(); kresliPanel(); polozFigurky(); }

// ---------- dialóg s kartou a efekty (z Von z klietky) ----------
function dialog(p, obsah, moznosti, auto) {
  const d = $('dlg');
  d.innerHTML = `<div class="kto"><span class="mini-fig">${fig(p)}</span> ${moznosti.length > 1 ? 'Rozhoduje' : 'Na ťahu'} <b>${esc(p.meno)}</b></div>${obsah}
    <div class="btns">${moznosti.map((m, i) => `<button class="btn${i === 0 ? ' primary' : ''}" value="${i}">${esc(m)}</button>`).join('')}</div>`;
  d.classList.remove('tras');
  d.showModal(); zvuk('karta'); stlm(true);
  return new Promise(res => {
    const zavri = v => { if (!d.open) return; d.close(); stlm(false); res(v); };
    d.onclick = e => { const b = e.target.closest('button[value]'); if (b) zavri(+b.value); };
    d.oncancel = e => e.preventDefault(); // rozhodnutie je povinné
    if (auto) {
      d.querySelectorAll('button').forEach(b => { b.disabled = true; });
      setTimeout(() => d.querySelector(`button[value="${auto.v}"]`)?.classList.add('volba'), auto.ms * 0.55);
      setTimeout(() => zavri(auto.v), animujem() ? auto.ms : 600);
    }
  });
}
const FX = { mince: [['mince'], 'mince'], tras: [['tras'], 'bzuk'], dazd: [['dazd'], 'smutny'], srdce: [['srdce'], 'srdce'], konfety: [['konfety'], 'zvonky'], sen: [['konfety', 'konfety', 'mince'], 'fanfara'] };
const FARBY_KONFIET = ['#e03131', '#fcc419', '#2f9e44', '#1c7ed6', '#d6336c', '#7048e8'];
function fx(druhy) {
  if (!druhy.length || !animujem()) return;
  const box = $('fx');
  try { box.hidePopover(); box.showPopover(); } catch { /* bez popover API len bez efektu */ }
  for (const d of druhy) {
    if (d === 'tras') { $('dlg').classList.add('tras'); continue; }
    const n = { dazd: 70, srdce: 26, mince: 30, konfety: 80 }[d];
    for (let i = 0; i < n; i++) {
      const c = document.createElement('i');
      c.className = 'cast ' + d;
      c.style.left = Math.random() * 100 + '%';
      c.style.setProperty('--d', (Math.random() * 0.7).toFixed(2) + 's');
      c.style.setProperty('--t', ((d === 'dazd' ? 0.7 : 1.8) + Math.random() * 1.2).toFixed(2) + 's');
      c.style.setProperty('--x', d === 'dazd' ? '-30px' : Math.round(Math.random() * 240 - 120) + 'px');
      c.style.setProperty('--r', d === 'dazd' ? '0deg' : Math.round(Math.random() * 900 - 450) + 'deg');
      if (d === 'konfety') c.style.background = FARBY_KONFIET[i % 6];
      if (d === 'mince') c.textContent = '€';
      if (d === 'srdce') c.textContent = '♥';
      box.append(c);
    }
  }
  clearTimeout(fx.t);
  fx.t = setTimeout(() => { box.replaceChildren(); try { box.hidePopover(); } catch { /* nič */ } }, 3600);
}

const io = {
  async karta(p, k, moznosti, ai) {
    kresli();
    const obsah = `<div class="karta" data-t="${k.t}"><header><h2 id="dlg-nazov"><span class="ik">${k.ikona}</span> ${esc(k.nazov)}</h2>${k.suma ? `<span class="pill">${esc(k.suma)}</span>` : ''}</header>
      ${k.text ? `<p>${esc(k.text)}</p>` : ''}${k.otazka ? `<p class="otazka">${esc(k.otazka)}</p>` : ''}${k.poucenie ? `<p class="pozn">💡 ${esc(k.poucenie)}</p>` : ''}</div>
      <p class="stav">👛 Peňaženka <b>${p.penazenka} €</b> · 🐷 Prasiatko <b>${p.prasiatko} €</b> · ${p.sen.ikona} ${p.sen.cena} €</p>`;
    const okno = dialog(p, obsah, moznosti, p.ai ? { v: ai, ms: (moznosti.length > 1 ? 3000 : 2200) * tempoPC } : null);
    const [ef, z] = FX[k.fx] || [[], ''];
    fx(ef); if (z) zvuk(z);
    const v = await okno;
    kresli();
    return v;
  },
  async kocka(p, n) {
    zvuk('kocka');
    for (let i = 0; i < 9; i++) {
      poslednaKocka = 1 + Math.floor(Math.random() * 6); kresliStred();
      document.querySelector('#stred .kocka')?.classList.add('kotula');
      await cakaj(70 + i * 12);
    }
    poslednaKocka = n; kresliStred();
    document.querySelector('#stred .kocka')?.classList.add('dopad');
    await cakaj(pc(p, 550));
  },
  async krok(p, zostava) {
    const el = $(`fig-${g.hraci.indexOf(p)}`), pred = el.offsetLeft;
    const ms = Math.round(pc(p, 330));
    el.style.setProperty('--krok', ms + 'ms');
    el.classList.add('bezi'); polozFigurky();
    const naklon = el.offsetLeft >= pred ? 9 : -9;
    if (animujem()) el.firstElementChild.animate([
      { transform: 'translateY(0) rotate(0) scale(1, 1)' },
      { transform: `translateY(-38%) rotate(${naklon}deg) scale(.94, 1.06)`, offset: 0.45 },
      { transform: `translateY(0) rotate(${naklon / 2}deg) scale(1.14, .84)`, offset: 0.85 },
      { transform: 'translateY(0) rotate(0) scale(1, 1)' },
    ], { duration: ms, easing: 'ease-in-out' });
    await cakaj(ms);
    if (!zostava) {
      el.classList.remove('bezi');
      const seg = document.querySelector(`.seg[data-i="${p.pole}"]`);
      seg?.classList.add('dopad'); setTimeout(() => seg?.classList.remove('dopad'), 700);
      await cakaj(380);
    }
  },
};

async function pas(p) {
  const b = $('banner');
  b.innerHTML = `<span class="mini-fig">${fig(p)}</span><div><small>Na ťahu</small><b>${esc(p.meno)}</b></div>`;
  b.classList.remove('ukaz'); void b.offsetWidth; b.classList.add('ukaz');
  if (p.ai) await cakaj(pc(p, 900));
}

function uloz() { pamat(ULOZENIE, JSON.stringify(g)); }

async function hraj() {
  kresliDosku(); kresli();
  while (!g.koniec) {
    const p = naTahu(g);
    await pas(p);
    if (!p.ai && !p.vynechaj) { faza = 'hod'; kresliStred(); await new Promise(r => { pokracuj = r; }); }
    faza = 'tah'; kresliStred();
    await odohraj(g, io);
    posun(g); uloz(); faza = 'nic'; kresli();
  }
  koniec();
}

// ================= 4. koniec a rozhovor =================
function koniec() {
  try { localStorage.removeItem(ULOZENIE); } catch { /* nič */ }
  const por = poradie(g), maxU = Math.max(...g.hraci.map(p => p.usmevy));
  const sporivy = por[0], veseli = g.hraci.filter(p => p.usmevy === maxU && maxU > 0);
  fx(['konfety', 'konfety', 'mince']); zvuk('fanfara');
  $('koniec').innerHTML = `
    <section class="box"><h1>Koniec hry!</h1>
      <div class="ceny">
        <div class="cena"><span>🏆</span><small>Sporivý škrečok</small><b>${esc(sporivy.meno)}</b><small class="muted">${sporivy.splnene !== null ? rod(sporivy, `ako {prvý|prvá} si splnil(a) sen: ${esc(sporivy.sen.nazov)}`) : rod(sporivy, `našetril(a) ${percent(sporivy)} % sna`)}</small></div>
        <div class="cena"><span>😊</span><small>Najveselší škrečok</small><b>${veseli.map(p => esc(p.meno)).join(', ') || '–'}</b><small class="muted">${maxU} ${maxU === 1 ? 'úsmev' : maxU < 5 ? 'úsmevy' : 'úsmevov'} za radosť a pomoc druhým</small></div>
      </div></section>
    <section class="box"><h2>Poradie</h2><div class="scroll"><table class="tab">
      <thead><tr><th>#</th><th>Hráč</th><th>Sen</th><th>Výsledok</th><th>😊</th></tr></thead><tbody>${por.map((p, i) => `<tr>
        <td>${i + 1}.</td><td><span class="mini-fig">${fig(p)}</span> ${esc(p.meno)}</td><td>${p.sen.ikona} ${esc(p.sen.nazov)} (${p.sen.cena} €)</td>
        <td>${p.splnene !== null ? `🎉 splnený v ${p.kedySplnene}. kole` : `${kruh(percent(p), `<b class="pct">${percent(p)} %</b>`)} 🐷 ${p.prasiatko} € · 👛 ${p.penazenka} €`}</td><td>${p.usmevy}</td></tr>`).join('')}</tbody></table></div></section>
    <section class="box debrief"><h2>Porozprávajme sa</h2><ol>
      <li>Čo si si kúpil(a) hneď? Urobil(a) by si to znova?</li>
      <li>Ktoré veci sme <b>potrebovali</b> a ktoré sme len <b>chceli</b>?</li>
      <li>Prečo je lepšie mať úspory v prasiatku ako vo vrecku?</li>
      <li>Kto daroval peniaze alebo vrátil nájdenú peňaženku? Ako sa pri tom cítil?</li>
      <li>Čo sľuboval neznámy pán? Ako spoznáme podvod?</li>
      <li>Na čo by si šetril(a) ty naozaj? Koľko týždňov vreckového by to trvalo?</li></ol></section>
    <section class="box listy"><h2>Záznamové listy</h2>
      ${g.hraci.map(p => `<details open><summary><span class="mini-fig">${fig(p)}</span> ${esc(p.meno)} · ${p.sen.ikona} ${esc(p.sen.nazov)}</summary>
        <div class="scroll"><table class="tab zaznam">${HLAVICKA}<tbody>${riadky(p.zaznam)}</tbody></table></div></details>`).join('')}</section>
    <div class="btns center-btns"><button class="btn" id="btn-tlac">Vytlačiť záznamové listy</button><button class="btn primary big" id="btn-znova">Nová hra</button></div>`;
  ukaz('koniec');
  $('btn-tlac').onclick = () => window.print();
  $('btn-znova').onclick = () => location.reload();
}

kresliNastavenie();
