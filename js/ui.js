// Rozhranie hry: nastavenie, losovanie, doska so škrečkami, rozvaha, dialógy, koniec.
import {
  DOSKA, POLIA, novaHra, tah, naTahu, A, B, C, koef, rezerva, imanie, skore, roi, limitPozicky,
  pozicaj, splat, splatDlh, ukonciPoKole, rok, eur, RASTOVE, TYPY, KOL_ZA_ROK,
} from './engine.js';
import { skrecok, FARBY_OBLECENIA } from './skrecok.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const cakaj = ms => new Promise(r => setTimeout(r, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms));
const ULOZENIE = 'vzk-hra-v1';
const plus = n => (n > 0 ? '+' : n < 0 ? '−' : '') + eur(Math.abs(n));
const fig = p => skrecok(p.farba, p.zena);

let g = null, faza = 'nic', pokracuj = null;

// ================= 1. nastavenie =================
const nastavenie = Array.from({ length: 4 }, (_, i) => ({
  meno: '', zena: i % 2 === 1, farba: FARBY_OBLECENIA[i], ai: false,
}));
let pocet = 2;

function kresliNastavenie() {
  $('pocet').innerHTML = [1, 2, 3, 4].map(n =>
    `<button class="btn${n === pocet ? ' primary' : ''}" data-pocet="${n}" aria-pressed="${n === pocet}">${n}</button>`).join('');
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
  try { $('btn-pokracuj').hidden = !localStorage.getItem(ULOZENIE); } catch { /* bez úložiska */ }
}

$('setup').addEventListener('click', e => {
  const b = e.target.closest('[data-pocet]');
  if (b) { pocet = +b.dataset.pocet; kresliNastavenie(); }
});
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

// ================= 2. losovanie =================
$('btn-losuj').addEventListener('click', () => {
  g = novaHra({
    hraci: nastavenie.slice(0, pocet).map((h, i) => ({ ...h, meno: h.meno.trim() || `Hráč ${i + 1}` })),
    roky: +$('roky').value, skratena: $('skratena').checked,
  });
  $('los').innerHTML = g.hraci.map((p, i) => {
    const d = p.dlhy[0];
    return `<article class="box los-karta" style="--d:${i * 0.35}s">
      <div class="los-hlava">${fig(p)}<div><strong>${esc(p.meno)}</strong><small class="muted">20 rokov</small></div></div>
      <div class="los-prof"><span class="muted">Povolanie</span><b>${esc(p.prof)}</b></div>
      <dl class="rows">
        <div><dt>Čistá mzda</dt><dd>${eur(p.mzda)}</dd></div>
        <div><dt>B · výdavky</dt><dd class="neg">${eur(B(p))}</dd></div>
        <div><dt>C · zostane mesačne</dt><dd class="pos">${plus(C(p))}</dd></div>
        <div><dt>Hotovosť</dt><dd>${eur(p.hotovost)}</dd></div>
        <div><dt>Dlh</dt><dd>${d ? `${eur(d.suma)} <small>${esc(d.nazov)}</small>` : 'žiadny'}</dd></div>
      </dl></article>`;
  }).join('');
  ukaz('losovanie');
});
$('btn-start').addEventListener('click', () => { ukaz('hra'); hraj(); });
$('btn-pokracuj').addEventListener('click', () => {
  try { g = JSON.parse(localStorage.getItem(ULOZENIE)); } catch { return; }
  ukaz('hra'); hraj();
});

function ukaz(obrazovka) {
  for (const id of ['setup', 'losovanie', 'hra', 'koniec']) $(id).hidden = id !== obrazovka;
  $('menu').hidden = obrazovka !== 'hra';
  window.scrollTo(0, 0);
}

// ================= 3. hra =================
const R_VON = 495, R_DNU = 380, STRED = 500;
const bod = (r, uhol) => [STRED + r * Math.cos(uhol * Math.PI / 180), STRED + r * Math.sin(uhol * Math.PI / 180)];
const uholPola = i => -90 + (i + 0.5) * 360 / DOSKA.length;

function kresliDosku() {
  const n = DOSKA.length, krok = 360 / n;
  const polia = DOSKA.map((t, i) => {
    const a0 = -90 + i * krok, a1 = a0 + krok, am = a0 + krok / 2;
    const [x0, y0] = bod(R_VON, a0), [x1, y1] = bod(R_VON, a1), [x2, y2] = bod(R_DNU, a1), [x3, y3] = bod(R_DNU, a0);
    const [tx, ty] = bod((R_VON + R_DNU) / 2, am), otoc = am > 90 && am < 270 ? 180 : 0;
    return `<g class="seg" data-t="${t === 'O' ? 'O' : t}" data-i="${i}"><title>${i + 1}. ${POLIA[t]}</title>
      <path d="M${x0} ${y0}A${R_VON} ${R_VON} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${R_DNU} ${R_DNU} 0 0 0 ${x3} ${y3}Z"/>
      <text x="${tx}" y="${ty}" transform="rotate(${am + otoc} ${tx} ${ty})">${POLIA[t]}</text></g>`;
  }).join('');
  $('board').innerHTML = `<svg viewBox="0 0 1000 1000" role="img" aria-label="Herná dráha, 56 polí">${polia}</svg>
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
  });
  document.querySelectorAll('.seg').forEach(s => s.classList.toggle('here', +s.dataset.i === naTahu(g).pole));
}

function kocka(n) {
  const body = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] }[n] || [];
  return `<span class="kocka" aria-label="Kocka: ${n}">${Array.from({ length: 9 }, (_, i) => `<i${body.includes(i + 1) ? ' class="on"' : ''}></i>`).join('')}</span>`;
}
let posledneKocky = [];

function kresliStred() {
  const p = naTahu(g), mozeHodit = faza === 'hod';
  $('stred').innerHTML = `
    <span class="logo big" aria-hidden="true"></span>
    <div class="title">VON Z KLIETKY</div>
    <div class="sub">Rok ${Math.min(rok(g) - 19, g.maxKol / KOL_ZA_ROK)} z ${g.maxKol / KOL_ZA_ROK} · kolo ${g.kolo + 1}${g.posledneKolo !== null ? ' · posledné kolo' : ''}</div>
    <div class="kocky">${(posledneKocky.length ? posledneKocky : [1]).map(kocka).join('')}</div>
    <div class="turn"><span class="mini-fig">${fig(p)}</span> Na ťahu: <b>${esc(p.meno)}</b></div>
    ${mozeHodit ? `<button class="btn primary big" id="btn-hod">Hodiť kockou${p.dveKocky ? 'mi' : ''}</button>` : ''}`;
  $('btn-hod')?.focus({ preventScroll: true });
}

function kresliHracov() {
  $('hraci-pas').innerHTML = g.hraci.map((p, i) => `
    <li class="${i === g.na ? 'active' : ''}"><span class="mini-fig">${fig(p)}</span>
      <div><strong>${esc(p.meno)}${p.ai ? ' <small class="tag">PC</small>' : ''}</strong><small class="muted">${esc(p.prof)} · ${eur(p.hotovost)}</small></div>
      <span class="mini" title="Koeficient slobody"><i style="width:${Math.min(100, koef(p) * 100)}%"></i></span><b>${koef(p).toFixed(2).replace('.', ',')}</b></li>`).join('');
  $('log').innerHTML = g.log.slice(-8).reverse().map(l => `<li>${esc(l)}</li>`).join('');
}

// rozdelenie výdavkov na život do riadkov hracieho archu
function riadkyZivota(z) {
  const r = [['Nájom a bývanie', 0.38], ['Jedlo', 0.25], ['Energie', 0.1], ['Doprava', 0.1], ['Telefón a internet', 0.03]]
    .map(([n, k]) => [n, Math.round(z * k / 5) * 5]);
  r.push(['Ostatné', z - r.reduce((s, x) => s + x[1], 0)]);
  return r;
}

function kresliRozvahu() {
  const p = naTahu(g), a = A(p), b = B(p), c = C(p), k = koef(p), smiem = faza === 'hod' && !p.ai;
  const riadok = (n, v, cls = '') => `<div class="${cls}"><dt>${n}</dt><dd>${v}</dd></div>`;
  const hist = p.koefHist.slice(-24), maxK = Math.max(1, ...hist);
  const spark = hist.map((v, i) => `${hist.length < 2 ? 0 : (i / (hist.length - 1)) * 120},${30 - (v / maxK) * 28}`).join(' ');
  const stavy = [rezerva(p) && '<span class="tag ok">REZERVA</span>', p.stoj && `<span class="tag">stojí ${p.stoj}×</span>`,
    p.dveKocky && `<span class="tag">dve kocky ${p.dveKocky}×</span>`, p.lotto && '<span class="tag">výhra čaká na investíciu</span>',
    p.bankrot && '<span class="tag zle">BANKROT</span>', p.von && '<span class="tag ok">VON Z KLIETKY</span>'].filter(Boolean).join(' ');
  const limit = limitPozicky(p);
  $('rozvaha').innerHTML = `
  <article class="box sheet">
    <header class="me"><span class="mini-fig velka">${fig(p)}</span>
      <div><strong>${esc(p.meno)}</strong><small class="muted">${esc(p.prof)} · ${20 + p.okruhy * 2} r.</small></div>
      <span class="cash" title="Hotovosť">${eur(p.hotovost)}</span></header>
    ${stavy ? `<p class="stavy">${stavy}</p>` : ''}
    <div class="abc">
      <div><span>Mzda</span><b>${eur(p.mzda)}</b></div>
      <div class="a"><span>A · pasívny príjem</span><b>${eur(a)}</b></div>
      <div class="b"><span>B · výdavky</span><b>${eur(b)}</b></div>
      <div class="c"><span>C · cashflow</span><b>${plus(c)}</b></div>
    </div>
    <p class="vzorec muted">C = mzda + A − B = ${eur(p.mzda)} + ${eur(a)} − ${eur(b)} · výplata = 3 × C = <b>${plus(3 * c)}</b></p>
    <div class="koef">
      <div class="koef-top"><span>Koeficient slobody A ÷ B</span><b>${k.toFixed(2).replace('.', ',')}</b></div>
      <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="1" aria-valuenow="${k.toFixed(2)}" aria-label="Koeficient slobody"><i style="width:${Math.min(100, k * 100)}%"></i><em>klietka</em><em>von</em></div>
      <svg class="spark" viewBox="0 0 120 30" aria-hidden="true"><polyline points="${spark}"/></svg>
    </div>
  </article>

  <article class="box">
    <h3>Výkaz príjmov a výdavkov <small class="muted">mesačne</small></h3>
    <dl class="rows">
      ${riadok('Čistá mzda', eur(p.mzda))}
      ${p.aktiva.filter(x => x.cf).map(x => riadok(esc(x.nazov), plus(x.cf), x.cf < 0 ? 'neg' : 'pos')).join('') || riadok('Pasívne príjmy', '0 €', 'muted')}
      ${riadok('Príjmy spolu', eur(p.mzda + a), 'sum')}
      ${riadkyZivota(p.zivot).map(([n, v]) => riadok(n, eur(v))).join('')}
      ${p.deti ? riadok('Deti', eur(p.deti)) : ''}
      ${p.dlhy.map(d => riadok(`Splátka: ${esc(d.nazov)}`, eur(d.splatka))).join('')}
      ${p.pozicka ? riadok('Splátka pôžičky z banky', eur(p.pozicka * 0.02)) : ''}
      ${riadok('B · výdavky spolu', eur(b), 'sum')}
    </dl>
  </article>

  <article class="box">
    <h3>Súvaha <small class="muted">majetok a dlhy</small></h3>
    <div class="suvaha">
      <dl class="rows"><div class="sum"><dt>Majetok</dt><dd></dd></div>
        ${riadok('Hotovosť', eur(p.hotovost))}
        ${p.aktiva.map(x => riadok(`${esc(x.nazov)}<small class="muted"> · ${TYPY[x.typ]}${RASTOVE.includes(x.typ) ? ', rastové' : ''}</small>`, eur(x.cena))).join('')}
      </dl>
      <dl class="rows"><div class="sum"><dt>Dlhy</dt><dd></dd></div>
        ${p.aktiva.filter(x => x.uver).map(x => riadok(`Úver: ${esc(x.nazov)}`, eur(x.uver))).join('')}
        ${p.dlhy.map(d => riadok(esc(d.nazov), eur(d.suma))).join('')}
        ${p.pozicka ? riadok('Pôžička z banky', eur(p.pozicka)) : ''}
        ${!p.dlhy.length && !p.pozicka && !p.aktiva.some(x => x.uver) ? riadok('Žiadne dlhy', '0 €', 'muted') : ''}
      </dl>
    </div>
    <dl class="rows">${riadok('Čisté imanie', eur(imanie(p)), 'sum')}</dl>
  </article>

  <article class="box banka">
    <h3>Banka</h3>
    <p class="muted">Pôžička po 500 €, splátka 2 % mesačne (10 € na každých 500 €). Môžeš si ešte požičať ${eur(limit)}.</p>
    <div class="btns">
      <button class="btn" data-banka="pozicaj" ${smiem && limit >= 500 ? '' : 'disabled'}>Požičať 500 €</button>
      <button class="btn" data-banka="splat" ${smiem && p.pozicka >= 500 && p.hotovost >= 500 ? '' : 'disabled'}>Splatiť 500 €</button>
      ${p.dlhy.map((d, i) => `<button class="btn" data-banka="dlh" data-i="${i}" ${smiem && p.hotovost >= d.suma ? '' : 'disabled'}>Splatiť: ${esc(d.nazov)} (${eur(d.suma)})</button>`).join('')}
    </div>
    ${smiem ? '' : '<p class="muted mala">Banka je otvorená, keď si na ťahu a ešte si nehodil(a).</p>'}
  </article>`;
}

function kresli() { kresliStred(); kresliHracov(); kresliRozvahu(); polozFigurky(); }

$('rozvaha').addEventListener('click', e => {
  const b = e.target.closest('[data-banka]');
  if (!b || faza !== 'hod') return;
  const p = naTahu(g);
  if (b.dataset.banka === 'pozicaj') pozicaj(g, p, 500);
  if (b.dataset.banka === 'splat') splat(g, p, 500);
  if (b.dataset.banka === 'dlh') splatDlh(g, p, +b.dataset.i);
  uloz(); kresli();
});
$('board').addEventListener('click', e => { if (e.target.id === 'btn-hod' && pokracuj) { const r = pokracuj; pokracuj = null; r(); } });
$('btn-posledne').addEventListener('click', () => { ukonciPoKole(g); uloz(); kresli(); });
$('btn-nova').addEventListener('click', () => {
  if (!g.koniec && !confirmVlastny()) return;
  try { localStorage.removeItem(ULOZENIE); } catch { /* nič */ }
  location.reload();
});
let potvrdNovu = 0;
function confirmVlastny() { // druhé kliknutie do 3 s potvrdí (alert/confirm v niektorých rámoch nefunguje)
  if (Date.now() - potvrdNovu < 3000) return true;
  potvrdNovu = Date.now(); $('btn-nova').textContent = 'Naozaj? Klikni znova'; setTimeout(() => { $('btn-nova').textContent = 'Nová hra'; }, 3000);
  return false;
}

function uloz() { try { localStorage.setItem(ULOZENIE, JSON.stringify(g)); } catch { /* bez úložiska */ } }

// ---------- dialógy ----------
function kartaHtml(druh, ctx) {
  const c = ctx.karta;
  if (druh === 'kupa') {
    const rast = RASTOVE.includes(c.typ);
    return `<div class="karta" data-t="P"><header><span class="pill" data-t="P">Príležitosť · ${c.id.startsWith('V') ? 'veľká' : 'malá'}</span><small>${c.id}</small></header>
      <h2 id="dlg-nazov">${esc(c.nazov)}</h2><p>${esc(c.popis)}</p>
      <dl class="rows">
        <div><dt>Cena</dt><dd>${eur(c.cena)}</dd></div>
        <div><dt>Vlastný vklad (platíš teraz)</dt><dd>${eur(c.vklad)}</dd></div>
        ${c.uver ? `<div><dt>Úver (už je v cashflow)</dt><dd>${eur(c.uver)}</dd></div>` : ''}
        ${c.ef?.mzda ? `<div><dt>Mzda</dt><dd class="pos">+${eur(c.ef.mzda)}/mes.</dd></div>` :
          `<div><dt>Cashflow</dt><dd class="${c.cf < 0 ? 'neg' : 'pos'}">${plus(c.cf)}/mes.</dd></div>
           <div><dt>Výnos z vkladu</dt><dd>${(roi(c) * 100).toFixed(1).replace('.', ',')} % ročne</dd></div>`}
      </dl>${rast ? '<p class="pozn">Rastové aktívum: mesačne nič neplatí, zarobíš až pri predaji na poli Trh.</p>' : ''}
      ${ctx.mozeKupit ? '' : '<p class="pozn zle">Na túto kartu nemáš peniaze ani dosť veľký limit pôžičky.</p>'}</div>`;
  }
  if (druh === 'predaj') {
    const a = ctx.aktivum;
    return `<div class="karta" data-t="T"><header><span class="pill" data-t="T">Trh</span></header>
      <h2 id="dlg-nazov">${esc(c.nazov)}</h2><p>${esc(c.popis)}</p>
      <dl class="rows"><div><dt>Tvoje aktívum</dt><dd>${esc(a.nazov)}</dd></div>
        <div><dt>Kúpil(a) si za / vklad</dt><dd>${eur(a.cena)} / ${eur(a.vklad)}</dd></div>
        <div><dt>Ponuka kupca</dt><dd>${eur(ctx.cena)}</dd></div>
        ${a.uver ? `<div><dt>Splatíš úver</dt><dd>−${eur(a.uver)}</dd></div>` : ''}
        <div><dt>Dostaneš do ruky</dt><dd class="${ctx.vynos >= a.vklad ? 'pos' : 'neg'}">${eur(ctx.vynos)}</dd></div>
        <div><dt>Prídeš o cashflow</dt><dd>${plus(-a.cf)}/mes.</dd></div></dl></div>`;
  }
  if (druh === 'podvod') return `<div class="karta" data-t="O"><header><span class="pill" data-t="O">Pozor!</span></header>
    <h2 id="dlg-nazov">${esc(c.nazov)}</h2><p>${esc(c.popis)}</p></div>`;
  if (druh === 'poucenie') return `<div class="karta" data-t="O"><header><span class="pill" data-t="O">${ctx.naletel ? 'Naletel(a) si' : 'Správne'}</span></header>
    <h2 id="dlg-nazov">${esc(c.nazov)}</h2><p>${esc(c.poucenie)}</p>${ctx.naletel ? '<p class="pozn zle">Na konci hry −10 bodov.</p>' : '<p class="pozn">Overiť sa oplatí vždy.</p>'}</div>`;
  if (druh === 'zivot') return `<div class="karta" data-t="R"><header><span class="pill" data-t="R">Rodina a život</span></header>
    <h2 id="dlg-nazov">${esc(c.nazov)}</h2><p>${esc(c.popis)}</p></div>`;
  if (druh === 'extra') return `<div class="karta" data-t="E"><header><span class="pill" data-t="E">Extra výdaj</span></header>
    <h2 id="dlg-nazov">${esc(c.nazov)}</h2><p class="velke neg">−${eur(c.ef.platba)}</p></div>`;
  if (druh === 'trh') return `<div class="karta" data-t="T"><header><span class="pill" data-t="T">Trh</span></header>
    <h2 id="dlg-nazov">${esc(c.nazov)}</h2><p>${esc(c.popis)}</p></div>`;
  return '';
}
const TEXTY = {
  balicek: ['Príležitosť', 'Vyber si balíček. Malé príležitosti stoja 100 – 20 000 €, veľké 25 000 – 140 000 €.', 'P'],
  vzdelanie: ['Vzdelanie', 'Kurz za 1 200 € ti zvýši mzdu o 90 € mesačne. Mzda však nie je pasívny príjem – do koeficientu slobody sa nepočíta.', 'K'],
  charita: ['Dobročinnosť', 'Daruj 10 % zo svojho príjmu a nasledujúce 3 ťahy hádžeš dvomi kockami.', 'D'],
};

function dialog(p, obsah, moznosti) {
  const d = $('dlg');
  d.innerHTML = `<div class="kto"><span class="mini-fig">${fig(p)}</span> Rozhoduje <b>${esc(p.meno)}</b></div>${obsah}
    <div class="btns">${moznosti.map((m, i) => `<button class="btn${i === 0 ? ' primary' : ''}" value="${i}">${esc(m)}</button>`).join('')}</div>`;
  d.showModal();
  return new Promise(res => {
    d.onclick = e => { const b = e.target.closest('button[value]'); if (b) { d.close(); res(+b.value); } };
    d.oncancel = e => e.preventDefault(); // rozhodnutie je povinné
  });
}

const io = {
  async vyber(p, druh, ctx, moznosti) {
    let obsah = kartaHtml(druh, ctx);
    if (!obsah) { const [n, t, typ] = TEXTY[druh] || [druh, '', 'P']; obsah = `<div class="karta" data-t="${typ}"><h2 id="dlg-nazov">${n}</h2><p>${t}</p></div>`; }
    if (druh === 'kupa' && !ctx.mozeKupit) moznosti = moznosti.slice(1);
    const v = await dialog(p, obsah, moznosti);
    return druh === 'kupa' && !ctx.mozeKupit ? 1 : v;
  },
  async ukaz(p, druh, ctx) {
    kresli();
    if (p.ai) { await cakaj(500); return; }
    await dialog(p, kartaHtml(druh, ctx), ['OK']);
  },
  async kocky(p, kocky) {
    for (let i = 0; i < 7; i++) {
      posledneKocky = kocky.map(() => 1 + Math.floor(Math.random() * 6)); kresliStred();
      document.querySelectorAll('#stred .kocka').forEach(k => k.classList.add('kotula'));
      await cakaj(70);
    }
    posledneKocky = kocky; kresliStred();
    document.querySelectorAll('#stred .kocka').forEach(k => k.classList.add('dopad'));
    await cakaj(350);
  },
  async krok(p, zostava) {
    const el = $(`fig-${g.hraci.indexOf(p)}`), pred = el.offsetLeft;
    const ms = p.ai ? 170 : 260;
    el.style.setProperty('--krok', ms + 'ms');
    el.classList.add('bezi'); polozFigurky(); kresliHracov();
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
      efekt(el, 'prach', '');
      if (animujem()) el.firstElementChild.animate([{ transform: 'scale(1.25, .75)' }, { transform: 'scale(.92, 1.1)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' });
      const seg = document.querySelector(`.seg[data-i="${p.pole}"]`);
      seg?.classList.add('dopad'); setTimeout(() => seg?.classList.remove('dopad'), 700);
      await cakaj(380);
    }
  },
  async vyplata(p, suma) {
    efekt($(`fig-${g.hraci.indexOf(p)}`), suma >= 0 ? 'plavaj' : 'plavaj neg', plus(suma));
    kresliHracov(); kresliRozvahu();
    await cakaj(p.ai ? 250 : 450);
  },
};

const animujem = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
// krátky efekt na mieste figúrky: prach pri dopade, plávajúca suma pri výplate
function efekt(fig, trieda, text) {
  if (!animujem()) return;
  const d = document.createElement('div');
  d.className = 'efekt ' + trieda; d.textContent = text;
  d.style.left = fig.style.left; d.style.top = fig.style.top;
  $('figurky').append(d);
  setTimeout(() => d.remove(), 1400);
}

async function hraj() {
  kresliDosku(); kresli();
  while (!g.koniec) {
    const p = naTahu(g);
    if (!p.ai && !p.stoj) { faza = 'hod'; kresli(); await new Promise(r => { pokracuj = r; }); }
    faza = 'tah'; kresli();
    await tah(g, io);
    uloz(); kresli();
    if (p.ai) await cakaj(350);
  }
  faza = 'nic';
  try { localStorage.removeItem(ULOZENIE); } catch { /* nič */ }
  koniec();
}

// ================= 4. koniec a debrief =================
function koniec() {
  const poradie = g.hraci.map(p => ({ p, s: skore(p) })).sort((x, y) => y.s.spolu - x.s.spolu);
  const maxK = Math.max(1, ...g.hraci.flatMap(p => p.koefHist)), maxN = Math.max(2, ...g.hraci.map(p => p.koefHist.length));
  const krivky = g.hraci.map(p => `<polyline style="stroke:${p.farba}" points="${p.koefHist.map((v, i) => `${(i / (maxN - 1)) * 600},${200 - (v / maxK) * 190}`).join(' ')}"/>`).join('');
  $('koniec').innerHTML = `
    <section class="box"><h1>Koniec hry</h1><p class="muted">Body: koeficient slobody × 100, 1 bod za každých 1 000 € čistého imania, rezerva +10, von z klietky +50, každý podvod −10.</p>
      <div class="scroll"><table class="tab"><thead><tr><th>#</th><th>Hráč</th><th>Koeficient</th><th>Imanie</th><th>Rezerva</th><th>Von</th><th>Podvody</th><th>Spolu</th></tr></thead><tbody>
      ${poradie.map(({ p, s }, i) => `<tr><td>${i + 1}.</td><td><span class="mini-fig">${fig(p)}</span> <b>${esc(p.meno)}</b><br><small class="muted">${esc(p.prof)}</small></td>
        <td>${koef(p).toFixed(2).replace('.', ',')} → ${s.koef}</td><td>${eur(imanie(p))} → ${s.imanie}</td><td>${s.rezerva}</td><td>${s.von}</td><td>${s.podvody}</td><td><b>${s.spolu}</b></td></tr>`).join('')}
      </tbody></table></div></section>
    <section class="box"><h2>Ako sa hýbal koeficient slobody</h2><p class="muted">Zapisuje sa po každej výplate. Čiara hore = 1,00 = von z klietky.</p>
      <svg class="krivky" viewBox="0 0 600 210" role="img" aria-label="Vývoj koeficientu slobody hráčov"><line x1="0" x2="600" y1="${200 - 190 / maxK}" y2="${200 - 190 / maxK}" class="ciara1"/>${krivky}</svg>
      <p>${g.hraci.map(p => `<span class="leg" style="--pc:${p.farba}">${esc(p.meno)}</span>`).join(' ')}</p></section>
    <section class="box"><h2>Debrief – 5 otázok</h2><ol class="debrief">
      <li>Aký bol môj koeficient slobody na začiatku a aký na konci?</li>
      <li>Ktoré rozhodnutie mi najviac pomohlo?</li>
      <li>Kúpil(a) som niečo, čo vyzeralo ako investícia a nebolo?</li>
      <li><b>Koľko by som v skutočnom živote potreboval(a) mesačne, aby som nemusel(a) chodiť do práce?</b></li>
      <li>Čo z toho urobím tento mesiac naozaj?</li></ol>
      <div class="btns"><button class="btn primary big" onclick="location.reload()">Nová hra</button></div></section>`;
  ukaz('koniec');
}

kresliNastavenie();
