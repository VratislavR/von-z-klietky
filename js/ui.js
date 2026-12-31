// Rozhranie hry: nastavenie, losovanie, doska so škrečkami, rozvaha, dialógy, koniec.
import {
  DOSKA, POLIA, novaHra, odohraj, posun, naTahu, A, B, C, koef, rezerva, imanie, skore, roi, limitPozicky,
  pozicaj, splat, splatDlh, poisti, ma, poistne, zrusIzp, zdravie, profesia, predajHned, predajDomov, dochodok, limitMinus, LIKVIDNE, ukonciPoKole, cenaPoistky, ponukyDopravy, zmenDopravu, opisDeti, sklon, textCien, rok, eur, RASTOVE, TYPY, kolZaRok, mesiacov, MAX_KUSOV,
} from './engine.js';
import { FARBY_OBLECENIA } from './skrecok.js';
import { hlavicka, postava } from './postavy.js';
import { navod } from './navod.js';
import { postavPlanetu, obnovPlanetu, stvrtrokRoka, obdobie } from './planeta.js';
import { PROFESIE, RAST, POISTENIA, CIEL_MAJETKU, SCENARE, rizikovy, moznyVypadok } from './data.js';
import { zapni, vypni, zvuk, nastavStyl, nastavHlasitost, stlm, STYLY } from './hudba.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const cakaj = ms => new Promise(r => setTimeout(r, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms));
const ULOZENIE = 'vzk-hra-v1';
const plus = n => (n > 0 ? '+' : n < 0 ? '−' : '') + eur(Math.abs(n));
const fig = p => hlavicka(p.farba, p.zena);
// vlastnosti povolania (istota práce, kariérny rast, kolísanie príjmu) – slovne
function vlastnosti(pr) {
  if (!pr?.lay) return '';
  const ist = pr.lay <= 0.012 ? ['ok', 'vysoká'] : pr.lay <= 0.04 ? ['', 'stredná'] : ['zle', 'nízka'];
  const rast = pr.strop >= 2.4 ? 'vysoký' : pr.strop >= 1.8 ? 'stredný' : 'nízky';
  const kol = pr.kolis >= 0.08 ? ['zle', 'veľké'] : pr.kolis >= 0.05 ? ['', 'stredné'] : ['ok', 'malé'];
  return `<p class="vlastnosti"><span class="tag ${ist[0]}">istota práce: ${ist[1]}</span> <span class="tag">kariérny rast: ${rast} (strop ×${String(pr.strop).replace('.', ',')})</span> <span class="tag ${kol[0]}">kolísanie príjmu: ${kol[1]}</span></p>`;
}

let g = null, faza = 'nic', pokracuj = null, zalozka = 'karta';
const tempoPC = 1.3; // pevné tempo počítača: medzi pomalým a normálnym
const pc = (p, ms) => (p.ai ? ms * tempoPC : ms);
const fmtK = k => k.toFixed(2).replace('.', ',');
const rod = (p, text) => text.replaceAll('(a)', p.zena ? 'a' : '').replace(/(\d) (?=\d{3}(?!\d)|€)/g, '$1\u00a0'); // tvar podľa pohlavia; suma sa nesmie zalomiť
const nazovA = a => esc(a.nazov) + ((a.ks || 1) > 1 ? ` (${a.ks} ks)` : '');

// ================= 1. nastavenie =================
const nastavenie = Array.from({ length: 4 }, (_, i) => ({
  meno: '', zena: i % 2 === 1, farba: FARBY_OBLECENIA[i], ai: false,
}));
let pocet = 2, rezimProf = 'los';
$('scenar').innerHTML = SCENARE.map(x => `<option value="${x.id}">${x.nazov}</option>`).join('');
const popisScenara = () => { $('scenar-popis').textContent = SCENARE.find(x => x.id === $('scenar').value).popis; };
$('scenar').addEventListener('change', popisScenara);

function kresliNastavenie() {
  $('pocet').innerHTML = [1, 2, 3, 4].map(n =>
    `<button class="btn${n === pocet ? ' primary' : ''}" data-pocet="${n}" aria-pressed="${n === pocet}">${n}</button>`).join('');
  $('hraci-setup').innerHTML = nastavenie.slice(0, pocet).map((h, i) => `
    <article class="box hrac-set">
      <div class="nahlad">${hlavicka(h.farba, h.zena)}</div>
      <label>Meno <input id="meno-${i}" value="${esc(h.meno)}" placeholder="Hráč ${i + 1}" maxlength="16" autocomplete="off"></label>
      <fieldset><legend>Postava</legend>
        <label class="radio"><input type="radio" name="poh-${i}" value="m" ${h.zena ? '' : 'checked'}> Škrečok</label>
        <label class="radio"><input type="radio" name="poh-${i}" value="z" ${h.zena ? 'checked' : ''}> Škrečica</label>
      </fieldset>
      <fieldset><legend>Farba oblečenia</legend><div class="farby">${FARBY_OBLECENIA.map(f => `
        <label class="farba" style="--f:${f}"><input type="radio" name="farba-${i}" value="${f}" ${f === h.farba ? 'checked' : ''} aria-label="farba ${f}"></label>`).join('')}</div>
      </fieldset>
      ${rezimProf === 'vyber' ? `<label>Povolanie <select id="prof-${i}">${PROFESIE.map(pr => {
        const c = pr.mzda - pr.zivot - (pr.dlh?.splatka || 0);
        return `<option value="${pr.id}" title="${esc(pr.popis || '')}" ${h.prof === pr.id ? 'selected' : ''}>${h.zena ? pr.z : pr.m} · ${eur(pr.mzda)} · C ${plus(c)}</option>`;
      }).join('')}</select></label>` : ''}
      <label class="check"><input type="checkbox" id="ai-${i}" ${h.ai ? 'checked' : ''}> Hrá počítač</label>
    </article>`).join('');
  try { $('btn-pokracuj').hidden = !localStorage.getItem(ULOZENIE); } catch { /* bez úložiska */ }
}

$('setup').addEventListener('click', e => {
  const b = e.target.closest('[data-pocet]');
  if (b) { pocet = +b.dataset.pocet; kresliNastavenie(); }
});
$('setup').addEventListener('input', e => {
  if (e.target.id === 'rezim-prof') { rezimProf = e.target.value; nastavenie.forEach((h, i) => { h.prof ??= PROFESIE[i * 3].id; }); return kresliNastavenie(); }
  const m = e.target.id.match(/^(meno|ai|prof)-(\d)$/) || e.target.name?.match(/^(poh|farba)-(\d)$/);
  if (!m) return;
  const h = nastavenie[+m[2]];
  if (m[1] === 'meno') h.meno = e.target.value;
  if (m[1] === 'ai') h.ai = e.target.checked;
  if (m[1] === 'prof') h.prof = e.target.value;
  if (m[1] === 'poh') h.zena = e.target.value === 'z';
  if (m[1] === 'farba') h.farba = e.target.value;
  if (m[1] === 'poh' && rezimProf === 'vyber') return kresliNastavenie(); // názvy povolaní podľa pohlavia
  if (m[1] === 'poh' || m[1] === 'farba') e.target.closest('.hrac-set').querySelector('.nahlad').innerHTML = hlavicka(h.farba, h.zena);
});

// ================= 2. losovanie =================
$('btn-losuj').addEventListener('click', () => {
  g = novaHra({
    hraci: nastavenie.slice(0, pocet).map((h, i) => ({ ...h, prof: rezimProf === 'vyber' ? h.prof : undefined, meno: h.meno.trim() || `Hráč ${i + 1}` })),
    scenar: $('scenar').value, roky: VEK_DOCHODOK - SCENARE.find(x => x.id === $('scenar').value).vek, skratena: $('skratena').checked, // hrá sa do 65 rokov
  });
  $('los').innerHTML = g.hraci.map((p, i) => {
    const d = p.dlhy[0];
    return `<article class="box los-karta" style="--d:${i * 0.35}s">
      <div class="los-hlava">${fig(p)}<div><strong>${esc(p.meno)}</strong><small class="muted">${rok(g)} rokov</small></div></div>
      <div class="los-prof"><span class="muted">Povolanie</span><b>${esc(p.prof)}</b><small>${esc(profesia(p)?.popis || '')}</small></div>
      ${vlastnosti(profesia(p))}
      <dl class="rows">
        <div><dt>Čistá mzda</dt><dd>${eur(p.mzda)}</dd></div>
        <div><dt>B · výdavky</dt><dd class="neg">${eur(B(p))}</dd></div>
        <div><dt>C · zostane mesačne</dt><dd class="pos">${plus(C(p))}</dd></div>
        <div><dt>Hotovosť</dt><dd>${eur(p.hotovost)}</dd></div>
        <div><dt>Dlh</dt><dd>${d ? `${eur(d.suma)} <small>${esc(d.nazov)}</small>` : 'žiadny'}</dd></div>
      </dl></article>`;
  }).join('');
  g.hraci.forEach(p => postava(p.farba, p.zena)); // nech sú postavy pripravené skôr, než sa začne hra
  ukaz('losovanie');
});
// hudba: zvuk smie začať až po kliknutí; voľby sa pamätajú v prehliadači
const pamat = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
let hudba = pamat('vzk-hudba') !== '0';
$('styl-hudby').innerHTML = Object.entries(STYLY).map(([k, s]) => `<option value="${k}">${s.nazov}</option>`).join('');
$('styl-hudby').value = STYLY[pamat('vzk-styl')] ? pamat('vzk-styl') : 'lofi';
$('hlasitost').value = pamat('vzk-hlasitost') ?? 60;
nastavStyl($('styl-hudby').value);
nastavHlasitost($('hlasitost').value / 100);
document.addEventListener('pointerdown', e => { if (e.target.closest('.btn, .zalozky button')) zvuk('klik'); });
const kresliHudbu = () => { $('btn-hudba').setAttribute('aria-pressed', hudba); $('btn-hudba').classList.toggle('vyp', !hudba); };
$('btn-hudba').addEventListener('click', () => {
  hudba = !hudba; kresliHudbu(); pamat('vzk-hudba', hudba ? '1' : '0');
  hudba ? zapni() : vypni();
});
$('styl-hudby').addEventListener('change', e => { nastavStyl(e.target.value); pamat('vzk-styl', e.target.value); if (hudba) zapni(); });
$('hlasitost').addEventListener('input', e => { nastavHlasitost(e.target.value / 100); pamat('vzk-hlasitost', e.target.value); });
kresliHudbu();
for (const id of ['btn-start', 'btn-pokracuj']) $(id).addEventListener('click', () => { if (hudba) zapni(); });

$('btn-start').addEventListener('click', () => { navodNaZaciatku = $('navod-zapni').checked; ukaz('hra'); hraj(); });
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
const polozFigurky = ms => obnovPlanetu((faza === 'hod' || faza === 'nic') && !naTahu(g).dveKocky, ms);
let sirkaPlochy = '';
new ResizeObserver(([e]) => { // scéna sa kreslí na mieru pomeru strán
  const v = `${Math.round(e.contentRect.width)}x${Math.round(e.contentRect.height)}`;
  if (!g || !e.contentRect.width || v === sirkaPlochy) return;
  sirkaPlochy = v; postavPlanetu(g); kresli();
}).observe($('board'));

function kocka(n) {
  const body = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] }[n] || [];
  return `<span class="kocka" aria-label="Kocka: ${n}">${Array.from({ length: 9 }, (_, i) => `<i${body.includes(i + 1) ? ' class="on"' : ''}></i>`).join('')}</span>`;
}
let posledneKocky = [];

function kresliStred() {
  const p = naTahu(g), mozeHodit = faza === 'hod';
  $('cas').innerHTML = `${mesiacov(g) === 3 ? `${stvrtrokRoka(g) + 1}. štvrťrok · ` : ''}${obdobie(g)}<br><small>kolo ${g.kolo + 1}${g.posledneKolo !== null ? ' · posledné kolo' : ''}</small>`;
  $('stred').innerHTML = `
    <p class="udalost">${esc(g.log.at(-1) || '')}</p>
    <div class="riadok-hod"><div class="kocky">${(posledneKocky.length ? posledneKocky : [1]).map(kocka).join('')}</div>
    ${mozeHodit ? `<button class="btn primary big" id="btn-hod">Hodiť kockou${p.dveKocky ? 'mi' : ''}</button>` : ''}
    ${faza === 'koniec' ? '<button class="btn primary big" id="btn-koniec" title="Pred ukončením ešte môžeš splatiť dlh, požičať si alebo uzavrieť poistenie">Ukončiť ťah</button>' : ''}</div>`;
  ($('btn-hod') || $('btn-koniec'))?.focus({ preventScroll: true });
}

function kresliHracov() {
  $('rohy').innerHTML = g.hraci.map((p, i) => {
    const k = koef(p);
    return `<li class="roh r${i}${i === g.na ? ' active' : ''}">
      <span class="kruh" role="img" aria-label="Koeficient slobody ${fmtK(k)}" title="Koeficient slobody ${fmtK(k)} – kruh sa naplní pri 1,00">
        <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" class="dno"/><circle cx="32" cy="32" r="28" class="plny" pathLength="100" stroke-dasharray="${Math.min(100, k * 100).toFixed(1)} 100"/></svg>
        <span class="mini-fig">${fig(p)}</span></span>
      <div><strong>${esc(p.meno)}${p.ai ? ' <small class="tag">PC</small>' : ''}</strong><small class="muted">${esc(p.prof)}</small>
        <span class="suma${p.hotovost < 0 ? ' neg' : ''}" id="suma-${i}">${pocitadlo(`suma-${i}`, p.hotovost)}</span></div></li>`;
  }).join('');
  if (zalozka === 'dennik') kresliRozvahu();
}

// rozdelenie výdavkov na život do riadkov hracieho archu
function riadkyZivota(p) {
  const z = p.zivot;
  const r = [['Jedlo', 0.4], ['Energie', 0.16], [p.auto ? 'Doprava (auto: benzín, PZP, servis)' : 'Doprava (MHD)', 0.16], ['Telefón a internet', 0.05]]
    .map(([n, k]) => [n, Math.round(z * k / 5) * 5]);
  r.push(['Ostatné', z - r.reduce((s, x) => s + x[1], 0)]);
  if (p.najom) r.unshift([p.partner ? 'Nájom (delený s partnerom)' : 'Nájom (podnájom)', p.najom]);
  return r;
}

// karta hráča, súvaha s bankou a výkaz; vOkne = kópia do dialógu, bez tlačidiel a bez animovaných súm
function prehlad(p, vOkne = false) {
  const a = A(p), b = B(p), c = C(p), k = koef(p), smiem = (faza === 'hod' || faza === 'koniec') && !p.ai;
  const riadok = (n, v, cls = '') => `<div class="${cls}"><dt>${n}</dt><dd>${v}</dd></div>`;
  const hist = p.koefHist.slice(-24), maxK = Math.max(1, ...hist);
  const spark = hist.map((v, i) => `${hist.length < 2 ? 0 : (i / (hist.length - 1)) * 120},${30 - (v / maxK) * 28}`).join(' ');
  const stavy = [rezerva(p) && '<span class="tag ok">REZERVA</span>', p.stoj && `<span class="tag">stojí ${p.stoj}×</span>`,
    p.dveKocky && `<span class="tag">dve kocky ${p.dveKocky}×</span>`, p.lotto && `<span class="tag">výhra ${eur(p.lottoSuma)}: investuj do ${p.lotto} ${sklon(p.lotto, 'ťahu', 'ťahov', 'ťahov')}</span>`,
    p.bankrot && '<span class="tag zle">BANKROT</span>', koef(p) >= 1 && '<span class="tag ok">VON Z KLIETKY</span>',
    p.partner && '<span class="tag">s partnerom</span>', p.deti && `<span class="tag">${opisDeti(g, p)}</span>`,
p.hotovost < 0 && '<span class="tag zle">účet v mínuse</span>',
    `<span class="tag">${p.auto ? 'auto' : 'MHD'}</span>`, p.aktiva.some(x => x.typ === 'domov') && '<span class="tag">vlastné bývanie</span>'].filter(Boolean).join(' ');
  const limit = limitPozicky(p);
  const karta = `
  <article class="box sheet">
    <header class="me"><span class="mini-fig velka">${fig(p)}</span>
      <div><strong>${esc(p.meno)}</strong><small class="muted">${esc(p.prof)} · ${rok(g)} r.</small></div>
      <span class="cash${p.hotovost < 0 ? ' neg' : ''}" title="Hotovosť" ${vOkne ? '' : `id="cash-${g.na}"`}>${vOkne ? eur(p.hotovost) : pocitadlo(`cash-${g.na}`, p.hotovost)}</span></header>
    ${stavy ? `<p class="stavy">${stavy}</p>` : ''}
    ${vlastnosti(profesia(p))}
    <div class="abc">
      <div><span>Mzda</span><b>${eur(p.mzda)}</b></div>
      <div class="a"><span>A · pasívny príjem</span><b>${eur(a)}</b></div>
      <div class="b"><span>B · výdavky</span><b>${eur(b)}</b></div>
      <div class="c"><span>C · cashflow</span><b>${plus(c)}</b></div>
    </div>
    <p class="vzorec muted">C = mzda + A − B = ${eur(p.mzda)} + ${eur(a)} − ${eur(b)} · výplata = ${mesiacov(g)} × C = <b>${plus(mesiacov(g) * c)}</b></p>
    <div class="koef">
      <div class="koef-top"><span>Koeficient slobody A ÷ B</span><b>${k.toFixed(2).replace('.', ',')}</b></div>
      <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="1" aria-valuenow="${k.toFixed(2)}" aria-label="Koeficient slobody"><i style="width:${Math.min(100, k * 100)}%"></i><em>klietka</em><em>von</em></div>
      <svg class="spark" viewBox="0 0 120 30" aria-hidden="true"><polyline points="${spark}"/></svg>
    </div>
  </article>`;
  const vykaz = `
  <article class="box">
    <h3>Výkaz príjmov a výdavkov <small class="muted">mesačne</small></h3>
    <dl class="rows">
      ${riadok('Čistá mzda', eur(p.mzda))}
      ${p.aktiva.filter(x => x.cf).map(x => riadok(nazovA(x), plus(x.cf), x.cf < 0 ? 'neg' : 'pos')).join('') || riadok('Pasívne príjmy', '0 €', 'muted')}
      ${riadok('Príjmy spolu', eur(p.mzda + a), 'sum')}
      ${riadkyZivota(p).map(([n, v]) => riadok(n, eur(v))).join('')}
      ${p.deti ? riadok(`Výdavky na ${opisDeti(g, p)}`, eur(p.deti)) : ''}
      ${p.dlhy.map(d => riadok(`Splátka: ${esc(d.nazov)}<small class="muted"> · zostáva ${eur(d.suma)}</small>`, eur(d.splatka))).join('')}
      ${POISTENIA.filter(x => ma(p, x.id)).map(x => riadok(`Poistenie: ${x.nazov}`, eur(cenaPoistky(p, x)))).join('')}
      ${p.pozicka ? riadok(`Splátka pôžičky z banky<small class="muted"> · zostáva ${eur(p.pozicka)}</small>`, eur(p.pozickaSplatka)) : ''}
      ${riadok('B · výdavky spolu', eur(b), 'sum')}
    </dl>
  </article>`;
  const suvaha = `
  <article class="box">
    <h3>Súvaha <small class="muted">majetok a dlhy</small></h3>
    <div class="suvaha">
      <dl class="rows"><div class="sum"><dt>Majetok</dt><dd></dd></div>
        ${riadok(p.hotovost < 0 ? 'Hotovosť – účet v mínuse' : 'Hotovosť', eur(p.hotovost), p.hotovost < 0 ? 'neg' : '')}
        ${p.aktiva.map((x, i) => riadok(`${nazovA(x)}<small class="muted"> · ${TYPY[x.typ]}${RASTOVE.includes(x.typ) ? ', rastové' : ''} · vklad ${eur(x.vklad)}</small>
          ${LIKVIDNE.includes(x.typ) ? `<button class="btn maly" data-banka="predaj" data-i="${i}" ${smiem ? '' : 'disabled'}>Predať za ${eur(x.cena * 0.99 - x.uver)}</button>` : ''}
          ${x.typ === 'domov' ? `<button class="btn maly" data-banka="domov" ${smiem ? '' : 'disabled'}>Predať byt a ísť do nájmu</button>` : ''}`, eur(x.cena), x.cena - x.uver >= x.vklad ? '' : 'neg')).join('')}
      </dl>
      <dl class="rows"><div class="sum"><dt>Dlhy</dt><dd></dd></div>
        ${p.aktiva.filter(x => x.uver).map(x => riadok(`Úver: ${nazovA(x)}`, eur(x.uver))).join('')}
        ${p.dlhy.map(d => riadok(esc(d.nazov), eur(d.suma))).join('')}
        ${p.pozicka ? riadok('Pôžička z banky', eur(p.pozicka)) : ''}
        ${!p.dlhy.length && !p.pozicka && !p.aktiva.some(x => x.uver) ? riadok('Žiadne dlhy', '0 €', 'muted') : ''}
      </dl>
    </div>
    <dl class="rows">${riadok('Čisté imanie', eur(imanie(p)), 'sum')}</dl>
  </article>

  <article class="box banka">
    <h3>Banka</h3>
    <p class="muted">Pôžička po 500 €, splátka 2 % mesačne (úrok 11 % ročne). Pri každej výplate splátka znižuje dlh, po ~5,5 roku je splatený. Keď nemáš na výdavok, účet ide do mínusu (úrok 15 % ročne, najviac ${eur(limitMinus(p))}) – pôžičkou ho splatíš lacnejšie. Môžeš si ešte požičať ${eur(limit)}.</p>
    <div class="btns">
      <button class="btn" data-banka="pozicaj" ${smiem && limit >= 500 ? '' : 'disabled'}>Požičať 500 €</button>
      <button class="btn" data-banka="splat" ${smiem && p.pozicka > 0 && p.hotovost >= Math.min(500, p.pozicka) ? '' : 'disabled'}>Splatiť ${eur(Math.min(500, Math.ceil(p.pozicka)) || 500)}</button>
      ${p.dlhy.map((d, i) => `<button class="btn" data-banka="dlh" data-i="${i}" ${smiem && p.hotovost >= d.suma ? '' : 'disabled'}>Splatiť naraz: ${esc(d.nazov)} (${eur(d.suma)})</button>`).join('')}
    </div>
    ${smiem ? '' : `<p class="muted mala">${'Banka je otvorená, keď si na ťahu – pred hodom aj po ňom, kým neukončíš ťah.'}</p>`}
  </article>

  <article class="box poistenie">
    <h3>Poistenie <small class="muted">${poistne(p) ? `spolu ${eur(poistne(p))} mesačne` : 'nemáš žiadne'}</small></h3>
    <ul class="poistky">${POISTENIA.map(x => `<li><button class="btn${ma(p, x.id) ? ' primary' : ''}" data-poistka="${x.id}" aria-pressed="${ma(p, x.id)}" ${smiem ? '' : 'disabled'}>${ma(p, x.id) ? 'Poistené ✓' : 'Poistiť'}</button>
      <div><strong>${x.nazov} · ${eur(cenaPoistky(p, x))}/mes.</strong><small class="muted">${textCien(g, x.popis)}</small></div></li>`).join('')}</ul>
    ${(izp => izp ? `<p class="pozn zle">Investičné životné poistenie: zaplatené ${eur(izp.zaplatene || 0)}, odkupná hodnota len ${eur(izp.cena)}.</p>
      <button class="btn" data-banka="izp" ${smiem ? '' : 'disabled'}>Zrušiť IŽP a vziať odkupnú hodnotu ${eur(izp.cena)}</button>` : '')(p.aktiva.find(x => x.typ === 'izp'))}
  </article>

  <article class="box doprava">
    <h3>Doprava <small class="muted">teraz ${p.auto ? 'jazdíš autom' : 'chodíš MHD a na bicykli'}</small></h3>
    <p class="muted">Dopravu môžeš zmeniť kedykoľvek počas svojho ťahu. Staré auto predáš o 10 % pod trhovou cenou a splatíš z neho úver. Auto každý rok stráca 15 % hodnoty.</p>
    <ul class="poistky">${ponukyDopravy(g, p).map(d => `<li><button class="btn" data-doprava="${d.id}" ${smiem && !d.dovod ? '' : 'disabled'}>${d.id === 'mhd' ? 'Prejsť' : 'Kúpiť'}</button>
      <div><strong>${d.nazov}${d.cena || d.uver ? ` za ${eur(d.cena || d.uver)}` : ''}</strong><small class="muted">Hotovosť ${plus(d.naHotovost)}, výdavky ${plus(d.mesacne)} mesačne${d.dovod ? ` – ${d.dovod}` : ''}</small></div></li>`).join('')}</ul>
  </article>`;
  return { karta, suvaha, vykaz };
}
function kresliRozvahu() {
  const { karta, suvaha, vykaz } = prehlad(naTahu(g));
  const dennik = `<article class="box"><h3>Denník hry</h3><ol class="log">${g.log.slice(-30).reverse().map(l => `<li>${esc(l)}</li>`).join('')}</ol></article>`;
  $('rozvaha').innerHTML = { karta: karta + suvaha, vykaz, dennik }[zalozka];
  document.querySelectorAll('#zalozky [data-zal]').forEach(t => t.setAttribute('aria-selected', t.dataset.zal === zalozka));
}


function kresli() { kresliStred(); kresliHracov(); kresliRozvahu(); polozFigurky(); }

$('rozvaha').addEventListener('click', e => {
  const b = e.target.closest('[data-banka], [data-poistka], [data-doprava]');
  if (!b || (faza !== 'hod' && faza !== 'koniec')) return;
  const p = naTahu(g);
  if (b.dataset.banka === 'pozicaj') pozicaj(g, p, 500);
  if (b.dataset.banka === 'splat') splat(g, p, 500);
  if (b.dataset.banka === 'dlh') splatDlh(g, p, +b.dataset.i);
  if (b.dataset.poistka) poisti(g, p, b.dataset.poistka);
  if (b.dataset.doprava) {
    if (b.dataset.potvrd !== '1') { b.dataset.potvrd = '1'; b.textContent = 'Naozaj?'; return; } // druhé kliknutie potvrdí
    zmenDopravu(g, p, b.dataset.doprava);
  }
  if (b.dataset.banka === 'izp') zrusIzp(g, p);
  if (b.dataset.banka === 'predaj') predajHned(g, p, +b.dataset.i);
  if (b.dataset.banka === 'domov') {
    const a = p.aktiva.find(x => x.typ === 'domov'), hypo = p.dlhy.find(d => d.nazov.startsWith('Hypotéka'));
    if (b.dataset.potvrd !== '1') { // druhé kliknutie potvrdí (veľké rozhodnutie)
      b.dataset.potvrd = '1';
      b.textContent = `Naozaj? Dostaneš ${eur(a.cena * 0.97 - (hypo?.suma || 0))}, nájom ~${eur(a.cena * 0.05 / 12 / (p.partner ? 2 : 1))}/mes.`;
      return;
    }
    predajDomov(g, p);
  }
  uloz(); kresli();
});
$('zalozky').addEventListener('click', e => {
  const t = e.target.closest('[data-zal]');
  if (t) { zalozka = t.dataset.zal; kresliRozvahu(); }
});
$('board').addEventListener('click', e => { if ((e.target.id === 'btn-hod' || e.target.id === 'btn-koniec') && pokracuj) { const r = pokracuj; pokracuj = null; r(); } });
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
  const c = ctx.karta, p = ctx.p;
  if (druh === 'kupa') {
    const rast = RASTOVE.includes(c.typ);
    return `<div class="karta" data-t="P"><header><span class="pill" data-t="P">Príležitosť · ${(c.velka ?? c.id.startsWith('V')) ? 'veľká' : 'malá'}</span><small>${c.id}</small></header>
      <h2 id="dlg-nazov">${esc(c.nazov)}</h2><p>${esc(c.popis)}</p>
      <dl class="rows">
        <div><dt>Cena</dt><dd>${eur(c.cena)}</dd></div>
        <div><dt>Vlastný vklad (platíš teraz)</dt><dd>${eur(c.vklad)}</dd></div>
        ${c.uver ? `<div><dt>Úver (už je v cashflow)</dt><dd>${eur(c.uver)}</dd></div>` : ''}
        ${c.ef?.mzda ? `<div><dt>Mzda</dt><dd class="pos">+${eur(c.ef.mzda)}/mes.</dd></div>` :
          `<div><dt>Cashflow</dt><dd class="${c.cf < 0 ? 'neg' : 'pos'}">${plus(c.cf)}/mes.</dd></div>
           ${c.vklad ? `<div><dt>Výnos z vkladu</dt><dd>${(roi(c) * 100).toFixed(1).replace('.', ',')} % ročne</dd></div>` : ''}`}
      </dl>${rast ? '<p class="pozn">Rastové aktívum: mesačne nič neplatí, zarobíš až pri predaji na poli Trh.</p>' : ''}
      ${RAST[c.typ] && !c.ef && c.typ !== 'izp' ? `<p class="pozn">Hodnota sa mení pri každej výplate: v priemere ${Math.round((c.rast ?? RAST[c.typ][0]) * 100)} % ročne${RAST[c.typ][1] ? `, s výkyvmi${RAST[c.typ][1] >= 0.05 ? ' – aj prudko dole' : ''}` : ''}.</p>` : ''}
      ${rizikovy(c) ? '<p class="pozn">Rizikové podnikanie: vyžaduje tvoj čas a môže skrachovať.</p>' : moznyVypadok(c) ? '<p class="pozn">Zaniknúť nemôže, občas však jeden mesiac nezarobí.</p>' : ''}
      ${c.typ === 'izp' ? `<p class="pozn zle">Porovnaj: rovnakých ${eur(-c.cf)} mesačne v ETF na celý svet by malo po 10 rokoch hodnotu ~${eur(-c.cf * 180)}. Toto poistenie po 10 rokoch ~${eur(-c.cf * 90)}. Poistenie a investovanie je lepšie mať zvlášť.</p>` : ''}
      ${ctx.mamKs && !ctx.uzMa ? `<p class="pozn">Už vlastníš ${ctx.mamKs} ks – môžeš dokúpiť ďalšie (najviac ${MAX_KUSOV} naraz).</p>` : ''}
      ${ctx.uzMa ? '<p class="pozn zle">Toto už máš. Druhú takú istú kúpiť nemôžeš.</p>' : ctx.mozeKupit ? '' : '<p class="pozn zle">Na túto kartu nemáš peniaze ani dosť veľký limit pôžičky.</p>'}</div>`;
  }
  if (druh === 'predaj') {
    const a = ctx.aktivum;
    return `<div class="karta" data-t="T"><header><span class="pill" data-t="T">Trh</span></header>
      <h2 id="dlg-nazov">${esc(c.nazov)}</h2><p>${esc(c.popis)}</p>
      <dl class="rows"><div><dt>Tvoje aktívum</dt><dd>${nazovA(a)}</dd></div>
        <div><dt>Trhová hodnota / tvoj vklad</dt><dd>${eur(a.cena)} / ${eur(a.vklad)}</dd></div>
        <div><dt>Ponuka kupca</dt><dd>${eur(ctx.cena)}</dd></div>
        ${a.uver ? `<div><dt>Splatíš úver</dt><dd>−${eur(a.uver)}</dd></div>` : ''}
        <div><dt>Dostaneš do ruky</dt><dd class="${ctx.vynos >= a.vklad ? 'pos' : 'neg'}">${eur(ctx.vynos)}</dd></div>
        <div><dt>Prídeš o cashflow</dt><dd>${plus(-a.cf)}/mes.</dd></div></dl></div>`;
  }
  if (druh === 'podvod') return `<div class="karta" data-t="P"><header><span class="pill" data-t="P">Príležitosť</span></header>
    <h2 id="dlg-nazov">${esc(c.nazov)}</h2><p>${esc(c.popis)}</p></div>`;
  if (druh === 'poucenie') return `<div class="karta" data-t="O"><header><span class="pill" data-t="O">${ctx.naletel ? rod(p, 'Naletel(a) si') : 'Správne'}</span></header>
    <h2 id="dlg-nazov">${esc(c.nazov)}</h2><p>${esc(c.poucenie)}</p>${ctx.naletel ? '<p class="pozn zle">Na konci hry −10 bodov.</p>' : '<p class="pozn">Overiť sa oplatí vždy.</p>'}</div>`;
  if (druh === 'zivot') return `<div class="karta" data-t="R"><header><span class="pill" data-t="R">Rodina a život</span></header>
    <h2 id="dlg-nazov">${esc(c.nazov)}</h2><p>${esc(c.popis)}</p>${ctx.poistene ? '<p class="pozn">Poistené – škodu zaplatila poisťovňa.</p>' : ''}</div>`;
  if (druh === 'extra') return `<div class="karta" data-t="E"><header><span class="pill" data-t="E">Extra výdaj</span></header>
    <h2 id="dlg-nazov">${esc(c.nazov)}</h2><p class="velke neg">−${eur(ctx.platba ?? c.ef.platba)}</p>${ctx.poistene ? `<p class="pozn">Poistené: zvyšok ${eur(c.ef.platba - ctx.platba)} zaplatila poisťovňa.</p>` : ''}</div>`;
  const k = (typ, pill, nazov, text, velke = '') => `<div class="karta" data-t="${typ}"><header><span class="pill" data-t="${typ}">${pill}</span></header>
    <h2 id="dlg-nazov">${nazov}</h2><p>${text}</p>${velke}</div>`;
  const suma = (n, neg) => `<p class="velke ${neg ? 'neg' : 'pos'}">${neg ? '−' + eur(n) : plus(n)}</p>`;
  switch (druh) {
    case 'lotto': return k('L', 'Výhra v lotte', `Vyhral(a) si ${eur(ctx.suma)}!`, `Peniaze máš v hotovosti. Ak ich v najbližších 2 ťahoch neinvestuješ, ${eur(ctx.suma / 2)} minieš – tak to býva aj pri skutočných výhrach.`, suma(ctx.suma));
    case 'vyplata': return k('V', 'Výplata', rod(p, 'Pristál(a) si na výplate'), `Výplata za ${mesiacov(g) === 12 ? 'rok (12 mesiacov)' : 'štvrťrok (3 mesiace)'}: ${mesiacov(g)} × mesačný cashflow C.`, suma(ctx.suma, ctx.suma < 0));
    case 'praca': return ctx.ista ? k('S', 'Strata práce', 'Vo firme prepúšťali', `Ty si ostal${p.zena ? 'a' : ''} – tvoja práca je istá. Riziko prepustenia pri tvojom povolaní je ${Math.round(ctx.sanca * 100)} %.`)
      : ctx.szco ? k('S', 'Bez zákaziek', 'Živnosti sa nedarí', 'Ako SZČO nemáš teraz zákazky: 3 kolá stojíš. Príjem sa ti nemení, ale čas plynie.')
      : k('S', 'Strata práce', 'Firma prepúšťa', 'Kým nájdeš novú prácu, zaplatíš jeden mesiac výdavkov a 2 kolá stojíš. Tu pomôže núdzová rezerva.', suma(ctx.suma, true));
    case 'zdravie': return k('Z', 'Zdravie', 'Si na PN', ctx.poistene ? 'Poistenie PN a úrazu preplatilo celý výpadok príjmu.' : ctx.rezerva ? 'Núdzová rezerva ti ušetrila polovicu nákladov.' : 'Bez núdzovej rezervy (3 × výdavky v hotovosti) ani poistenia platíš celú sumu.', ctx.suma ? suma(ctx.suma, true) : '');
    case 'kupene': return k('P', 'Kúpené', esc(c.nazov) + (ctx.ks > 1 ? ` · ${ctx.ks} ks` : ''), c.ef?.mzda ? `Mzda +${eur(c.ef.mzda)} mesačne.` : `Cashflow ${plus(ctx.ks * c.cf)} mesačne${RASTOVE.includes(c.typ) ? ', zarobíš pri predaji na Trhu' : ''}.`, suma(ctx.ks * c.vklad, true));
    case 'predane': return k('T', 'Predané', nazovA(ctx.aktivum), 'Peniaze z predaja sú v hotovosti. Čo s nimi teraz?', suma(ctx.vynos));
    case 'kurz': return k('K', 'Vzdelanie', ctx.nova ? 'Nové povolanie!' : 'Kurz je hotový', ctx.nova ? `Rekvalifikácia: z povolania ${esc(ctx.stara)} na ${esc(ctx.nova)}. Mzda ${eur(p.mzda)} mesačne.` : `${esc(ctx.kurz.nazov)}: mzda +${eur(ctx.kurz.mzda)} mesačne. Pozor: mzda nie je pasívny príjem.`);
    case 'dar': return k('D', 'Dobročinnosť', 'Ďakujeme!', 'Nasledujúce 3 ťahy hádžeš dvomi kockami.', suma(ctx.suma, true));
    case 'von': return k('L', 'Sloboda', 'VON Z KLIETKY!', `Pasívny príjem ${eur(ctx.a)} pokryje všetky výdavky ${eur(ctx.b)}. Hrá sa ďalej, kým nebudú von všetci – sleduj, ako rastie tvoj majetok.`);
    case 'krach': return k('S', 'Krach podniku', nazovA(ctx.aktivum), ctx.aktivum.uver > 0 ? `Podnik zanikol, ale úver ${eur(ctx.aktivum.uver)} ostáva a treba ho splácať ďalej. Takto vyzerá riziko podnikania.` : `Podnik zanikol a vklad ${eur(ctx.aktivum.vklad)} je preč. Preto sa neoplatí dať všetko do jedného podniku.`);
    case 'cas': return k('E', 'Nestíhaš', 'Podnikanie popri práci', `Popri práci a ${ctx.pocet} ${ctx.pocet > 1 ? 'podnikoch' : 'podniku'} nestíhaš všetko. ${nazovA(ctx.aktivum)}: ${mesiacov(g) === 12 ? 'celý rok' : 'tento štvrťrok'} bez zisku. Čím viac podnikov, tým častejšie sa to stane.`, suma(ctx.strata, true));
    case 'vypadok': return k('E', 'Výpadok príjmu', nazovA(ctx.aktivum), 'Tento mesiac nezarobí nič: nájomník odišiel, stroj sa pokazil alebo nebol zákazník. Majetok ti však ostáva a ďalší mesiac zarába znova.', suma(ctx.strata, true));
    case 'dvojicky': return k('R', 'Rodina', 'Dvojičky!', `Čakali ste jedno, prišli dve. Výdavky na deti stúpli o ${eur(ctx.deti)} mesačne a výbavička vyšla na ${eur(ctx.platba)}. Aj daňový bonus je dvojnásobný.`);
    case 'detiOdchod': return k('R', 'Rodina', 'Dieťa sa osamostatnilo', 'Má 24 rokov, vlastnú prácu aj bývanie. Výdavky na dieťa aj daňový bonus končia.');
    case 'splatene': return k('V', 'Dlh splatený', esc(ctx.nazov), ctx.cf ? `Úver je splatený – cashflow z aktíva stúpa o ${eur(ctx.splatka)} mesačne.` : `Posledná splátka! Výdavky klesajú o ${eur(ctx.splatka)} mesačne.`);
    case 'bankrot': return k('S', 'Bankrot', 'Peniaze došli', 'Majetok predala banka a zvyšné dlhy ti odpísali. Hráš ďalej, ale bez hotovosti a bez práva požičiavať si.');
  }
  if (druh === 'milnik') return k('R', `Život · ${rok(g)} rokov`, esc(ctx.milnik.nazov), esc(ctx.milnik.popis));
  if (druh === 'praca-ponuka') return k('R', 'Ponuka práce', esc(c.nazov), `Nová práca: <b>${esc(ctx.nova)}</b> za ${eur(ctx.mzda)} mesačne (teraz máš ${eur(p.mzda)}). Výdavky na život sa nezmenia.`);
  if (druh === 'trh') return `<div class="karta" data-t="T"><header><span class="pill" data-t="T">Trh</span></header>
    <h2 id="dlg-nazov">${esc(c.nazov)}</h2><p>${esc(c.popis)}</p></div>`;
  return '';
}
const TEXTY = {
  balicek: ['Príležitosť', 'Vyber si balíček. Malé príležitosti stoja 500 € až 20 000 €, veľké 25 000 € až 80 000 €.', 'P'],
  vzdelanie: ['Vzdelanie', 'Vyber si kurz (ponúkame len tie, na ktoré máš hotovosť). Kurz zvýši mzdu, ale mzda nie je pasívny príjem. Každý kurz môžeš absolvovať len raz. Rekvalifikácia ti náhodne vylosuje nové, lepšie platené povolanie.', 'K'],
  charita: ['Dobročinnosť', 'Daruj 10 % zo svojho príjmu a nasledujúce 3 ťahy hádžeš dvomi kockami.', 'D'],
};

// pri rozhodovaní má hráč po ruke svoje peniaze, kartu aj výkaz
function prostriedky(p) {
  const { karta, suvaha, vykaz } = prehlad(p, true), okno = (n, s) => `<details name="prehlad"><summary>${n}</summary><div>${s.replace(/<button[\s\S]*?<\/button>/g, '')}</div></details>`;
  return `<div class="prostriedky"><dl><div><dt>Hotovosť</dt><dd class="${p.hotovost < 0 ? 'neg' : ''}">${eur(p.hotovost)}</dd></div><div><dt>Cashflow</dt><dd class="${C(p) < 0 ? 'neg' : ''}">${plus(C(p))}/mes.</dd></div><div><dt>Môžeš si požičať</dt><dd>${eur(limitPozicky(p))}</dd></div></dl>
    ${okno('Karta hráča', karta + suvaha.split('<article class="box banka">')[0])}${okno('Finančný výkaz', vykaz)}</div>`;
}

// auto = ms: okno sa zavrie samo (ťah počítača, aby trieda videla, čo sa stalo)
function dialog(p, obsah, moznosti, auto = 0, siroky = false) {
  const d = $('dlg');
  d.innerHTML = `${siroky ? '' : `<div class="kto"><span class="mini-fig">${fig(p)}</span> ${moznosti.length > 1 ? 'Rozhoduje' : 'Na ťahu'} <b>${esc(p.meno)}</b></div>`}${obsah}
    <div class="btns">${moznosti.map((m, i) => `<button class="btn${i === 0 ? ' primary' : ''}" value="${i}">${esc(m)}</button>`).join('')}</div>`;
  d.classList.remove('tras');
  d.classList.toggle('siroky', !!siroky);
  d.showModal(); zvuk('karta'); stlm(true);
  return new Promise(res => {
    const zavri = v => { d.close(); stlm(false); res(v); };
    d.onclick = e => { const b = e.target.closest('button[value]'); if (b) zavri(+b.value); };
    d.oncancel = e => e.preventDefault(); // rozhodnutie je povinné
    if (auto) setTimeout(() => zavri(0), matchMedia('(prefers-reduced-motion: reduce)').matches ? 600 : auto);
  });
}

// efekty k udalostiam: konfety, mince, srdiečka, dážď, zatrasenie oknom
const FX = { lotto: ['konfety', 'mince'], von: ['konfety', 'konfety', 'mince'], kupene: ['mince'], predane: ['mince'], vyplata: ['mince'],
  kurz: ['konfety'], dar: ['srdce'], detiOdchod: ['srdce'], krach: ['dazd', 'tras'], cas: ['tras'], vypadok: ['tras'], splatene: ['konfety', 'mince'], praca: ['dazd', 'tras'], bankrot: ['dazd', 'tras'], zdravie: ['tras'], extra: ['tras'], dvojicky: ['srdce', 'konfety'] };
function efektyPre(druh, ctx) {
  if (druh === 'poucenie') return ctx.naletel ? ['tras', 'dazd'] : ['konfety'];
  if (druh === 'praca') return ctx.ista ? ['konfety'] : ctx.szco ? ['tras'] : ['dazd', 'tras'];
  if (druh === 'zivot') { const ef = ctx.karta.ef || {}; return ef.hotovost || ef.trinasty ? ['mince'] : ef.mzda > 0 ? ['konfety'] : ['srdce']; }
  if (druh === 'vyplata' && ctx.suma < 0) return ['tras'];
  return FX[druh] || [];
}
const ZVUK_EFEKTU = { konfety: 'zvonky', mince: 'mince', srdce: 'srdce', dazd: 'smutny', tras: 'bzuk' };
const zvukPre = (druh, efekty) => (druh === 'lotto' || druh === 'von' ? 'fanfara' : ZVUK_EFEKTU[efekty.find(e => e !== 'tras') || efekty[0]]);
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
  async vyber(p, druh, ctx, moznosti) {
    let obsah = kartaHtml(druh, { ...ctx, p });
    if (!obsah) { const [n, t, typ] = TEXTY[druh] || [druh, '', 'P']; obsah = `<div class="karta" data-t="${typ}"><h2 id="dlg-nazov">${n}</h2><p>${textCien(g, t)}</p></div>`; }
    const okno = dialog(p, rod(p, obsah) + prostriedky(p), moznosti.map(m => rod(p, m)));
    const ef = efektyPre(druh, ctx); fx(ef); zvuk(zvukPre(druh, ef));
    const v = await okno;
    return v;
  },
  async ukaz(p, druh, ctx) {
    kresli();
    const obsah = rod(p, kartaHtml(druh, { ...ctx, p }));
    if (!obsah) return;
    const okno = p.ai ? dialog(p, obsah, [], 2400 * tempoPC) : dialog(p, obsah, ['OK']);
    const ef = efektyPre(druh, ctx); fx(ef); zvuk(zvukPre(druh, ef));
    await okno;
  },
  async kocky(p, kocky) {
    zvuk('kocka');
    for (let i = 0; i < 9; i++) {
      posledneKocky = kocky.map(() => 1 + Math.floor(Math.random() * 6)); kresliStred();
      document.querySelectorAll('#stred .kocka').forEach(k => k.classList.add('kotula'));
      await cakaj(70 + i * 12); // kocka sa postupne spomaľuje
    }
    posledneKocky = kocky; kresliStred();
    document.querySelectorAll('#stred .kocka').forEach(k => k.classList.add('dopad'));
    await cakaj(pc(p, 550));
  },
  async krok(p, zostava) {
    const el = $(`fig-${g.hraci.indexOf(p)}`), telo = el.querySelector('.telo');
    const ms = Math.round(pc(p, p.ai ? 280 : 320));
    el.classList.add('bezi'); polozFigurky(ms);
    const naklon = 9;
    if (animujem()) telo.animate([
      { transform: 'translateY(0) rotate(0) scale(1, 1)' },
      { transform: `translateY(-12px) rotate(${naklon / 3}deg)`, offset: 0.45 },
      { transform: `translateY(0) rotate(${naklon / 5}deg)`, offset: 0.85 },
      { transform: 'translateY(0) rotate(0) scale(1, 1)' },
    ], { duration: ms, easing: 'ease-in-out' });
    await cakaj(ms);
    if (!zostava) {
      el.classList.remove('bezi');
      efekt(el, 'prach', '');
      if (animujem()) telo.animate([{ transform: 'scale(1.03, .96)' }, { transform: 'scale(.99, 1.01)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' });
      const seg = document.querySelector(`.seg[data-i="${p.pole}"]`);
      seg?.classList.add('dopad'); setTimeout(() => seg?.classList.remove('dopad'), 700);
      await cakaj(380);
    }
  },
  async vyplata(p, suma) {
    const i = g.hraci.indexOf(p);
    efekt($(`fig-${i}`), suma >= 0 ? 'plavaj' : 'plavaj neg', plus(suma));
    if (suma > 0) { leteMince(document.querySelector(`#fig-${i} .ram`), document.querySelector(`.roh.r${i} .kruh`)); zvuk('mince'); }
    kresliStred(); kresliHracov(); kresliRozvahu(); polozFigurky(); // výplata = nový štvrťrok, zmení sa ročné obdobie
    await cakaj(pc(p, 650));
  },
};

const animujem = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;

// B5: sumy sa „pretočia“ k novej hodnote; animácia prežije aj prekreslenie (hľadá prvok podľa id každý snímok)
const pocitadla = {};
function pocitadlo(id, ciel) {
  const a = pocitadla[id];
  if (!a || !animujem()) { pocitadla[id] = { od: ciel, ciel, t0: 0, hodnota: ciel }; return eur(ciel); }
  if (a.ciel !== ciel) { a.od = a.hodnota; a.ciel = ciel; a.t0 = performance.now(); requestAnimationFrame(tikPocitadiel); }
  return eur(a.hodnota);
}
function tikPocitadiel(t) {
  let bezi = false;
  for (const [id, a] of Object.entries(pocitadla)) {
    if (a.hodnota === a.ciel) continue;
    const k = Math.min(1, (t - a.t0) / 900), e = 1 - (1 - k) ** 3;
    a.hodnota = k >= 1 ? a.ciel : a.od + (a.ciel - a.od) * e;
    const el = document.getElementById(id);
    if (el) { el.textContent = eur(a.hodnota); el.classList.toggle('plus', k < 1 && a.ciel > a.od); el.classList.toggle('minus', k < 1 && a.ciel < a.od); }
    if (k < 1) bezi = true;
  }
  if (bezi) requestAnimationFrame(tikPocitadiel);
}
// mince preletia od škrečka ku kartičke hráča v rohu
function leteMince(od, kam) {
  if (!animujem() || !od || !kam) return;
  const a = od.getBoundingClientRect(), b = kam.getBoundingClientRect();
  for (let i = 0; i < 7; i++) {
    const m = document.createElement('i');
    m.className = 'leta-minca'; m.textContent = '€';
    m.style.left = a.left + a.width / 2 + 'px'; m.style.top = a.top + a.height / 3 + 'px';
    document.body.append(m);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 3);
    m.animate([{ transform: 'translate(-50%, -50%) scale(.6)', opacity: 0 }, { transform: `translate(calc(-50% + ${dx * 0.3 + (i - 3) * 14}px), calc(-50% + ${dy * 0.3 - 60}px)) scale(1.1)`, opacity: 1, offset: 0.35 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.5)`, opacity: 0.2 }], { duration: 900, delay: i * 70, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'forwards' })
      .finished.then(() => m.remove());
  }
}
// krátky efekt na mieste figúrky: prach pri dopade, plávajúca suma pri výplate
function efekt(fig, trieda, text) {
  if (!animujem()) return;
  const d = document.createElement('div');
  d.className = 'efekt ' + trieda; d.textContent = text;
  const f = fig.querySelector('.ram').getBoundingClientRect(), b = $('figurky').getBoundingClientRect();
  d.style.left = f.left + f.width / 2 - b.left + 'px'; d.style.top = f.bottom - b.top - (trieda === 'prach' ? 6 : f.height / 2) + 'px';
  $('figurky').append(d);
  setTimeout(() => d.remove(), 1400);
}

// A3: pás „Na ťahu“ pri striedaní hráčov
async function pas(p) {
  const b = $('banner');
  b.innerHTML = `<span class="mini-fig">${fig(p)}</span><div><small>Na ťahu</small><b>${esc(p.meno)}</b></div>`;
  b.classList.remove('ukaz'); void b.offsetWidth; b.classList.add('ukaz');
  if (p.ai) await cakaj(pc(p, 900));
}

// A1: súhrn roka – pri bežnej hre každý rok, pri dlhej (ročné výplaty) každých 5 rokov
const KALENDAR = 2026, VEK_DOCHODOK = 65;
const snimka = () => g.hraci.map(p => ({ imanie: imanie(p), a: A(p), b: B(p), k: koef(p) }));
async function suhrnRoka(stara, odRoka) {
  const roky = rok(g) - odRoka, koniecRoka = KALENDAR + rok(g) - (g.vek0 ?? 20) - 1;
  const spravy = [...new Set(g.spravy || [])].slice(-3); g.spravy = [];
  const riadky = g.hraci.map((p, i) => {
    const s = stara[i], im = imanie(p), k = koef(p), d = im - s.imanie;
    return { p, d, html: `<tr><td><span class="mini-fig">${fig(p)}</span> <b>${esc(p.meno)}</b></td>
      <td>${eur(im)} <small class="${d >= 0 ? 'pos' : 'neg'}">${plus(d)}</small></td>
      <td>${eur(A(p))} <small class="${A(p) >= s.a ? 'pos' : 'neg'}">${plus(A(p) - s.a)}</small></td>
      <td>${eur(B(p))} <small class="${B(p) <= s.b ? 'pos' : 'neg'}">${plus(B(p) - s.b)}</small></td>
      <td><span class="mini"><i style="width:${Math.min(100, k * 100)}%"></i></span> ${fmtK(s.k)} → <b>${fmtK(k)}</b></td></tr>` };
  });
  const naj = riadky.reduce((x, y) => (y.d > x.d ? y : x));
  const obsah = `<div class="suhrn"><p class="muted">${roky > 1 ? `Roky ${koniecRoka - roky + 1} – ${koniecRoka} sú za nami` : `Rok ${koniecRoka} je za nami`}</p>
    <h2 id="dlg-nazov">${roky > 1 ? `Uplynulo ${roky} rokov` : `Rok ${koniecRoka} sa skončil`}</h2>
    ${spravy.length ? `<div class="spravy"><b>Správy zo sveta</b><ul>${spravy.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '<p class="spravy">Pokojný rok na trhoch – bez veľkých správ.</p>'}
    <div class="scroll"><table class="tab"><thead><tr><th>Hráč</th><th>Majetok</th><th>Pasívny príjem</th><th>Výdavky</th><th>Koeficient slobody</th></tr></thead>
    <tbody>${riadky.map(r => r.html).join('')}</tbody></table></div>
    ${g.hraci.length > 1 && naj.d > 0 ? `<p class="pozn">Najväčší pokrok: <b>${esc(naj.p.meno)}</b> – majetok ${plus(naj.d)}.</p>` : ''}</div>`;
  zvuk('rok');
  await dialog(naTahu(g), obsah, g.hraci.every(p => p.ai) ? [] : [`Pokračovať do roku ${koniecRoka + 1}`], g.hraci.every(p => p.ai) ? 5000 * tempoPC : 0, true);
}

// Bilancia vo veku 30, 40, 50, 60: úroveň finančného zdravia (7 stupňov) a porovnanie s orientačným cieľom pre vek
const pct = x => `${Math.round(x * 100)} %`;
function ukazovatel(nazov, hodnota, stav, popis) { return `<div class="uk ${stav}"><small>${nazov}</small><b>${hodnota}</b><span>${popis}</span></div>`; }
async function bilancia(vek) {
  const spravy = [...new Set(g.spravy || [])].slice(-3); g.spravy = [];
  const karty = g.hraci.map(p => {
    const z = zdravie(p), u = z.ukazovatele, rocny = 12 * z.prijem, nasobok = rocny > 0 ? imanie(p) / rocny : 0, ciel = CIEL_MAJETKU[vek];
    return `<article class="bil" style="--zc:${z.c}">
      <header><span class="mini-fig">${fig(p)}</span><div><b>${esc(p.meno)}</b><small class="muted">${esc(p.prof)}</small></div>
        <span class="stupen">Úroveň ${z.uroven} z 7</span></header>
      <div class="schody" aria-hidden="true">${[1, 2, 3, 4, 5, 6, 7].map(i => `<i class="${i <= z.uroven ? 'on' : ''}"></i>`).join('')}</div>
      <h3>${z.t}</h3><p>${z.d}</p>
      <p class="pozn ${nasobok >= ciel ? '' : 'zle'}"><b>Majetok ${eur(imanie(p))}</b> = ${nasobok.toFixed(1).replace('.', ',')} × ročný príjem.
        Orientačný cieľ v ${vek} rokoch: ${ciel} ×. ${nasobok >= ciel ? 'Darí sa ti lepšie ako bežne odporúčané.' : 'Si pod bežne odporúčanou úrovňou.'}</p>
      <div class="uks">
        ${ukazovatel('Rezervný fond', `${u.rezerva.toFixed(1).replace('.', ',')} mes.`, u.rezerva >= 3 ? 'ok' : u.rezerva >= 1 ? 'warn' : 'bad', 'cieľ min. 3 mesiace')}
        ${ukazovatel('Dlh / príjem', pct(u.dlh), u.dlh <= 0.2 ? 'ok' : u.dlh <= 0.35 ? 'warn' : 'bad', 'zdravé do 20 %')}
        ${ukazovatel('Bývanie / príjem', pct(u.byvanie), u.byvanie <= 0.3 ? 'ok' : u.byvanie <= 0.4 ? 'warn' : 'bad', 'zdravé do 30 %')}
        ${ukazovatel('Miera sporenia', pct(u.sporenie), u.sporenie >= 0.2 ? 'ok' : u.sporenie >= 0.1 ? 'warn' : 'bad', 'cieľ 20 %')}
        ${ukazovatel('Pasívny príjem', pct(u.pasivny), u.pasivny >= 0.5 ? 'ok' : u.pasivny >= 0.1 ? 'warn' : 'bad', 'z celkového príjmu')}
        ${ukazovatel('Celkový majetok', eur(u.majetok), u.majetok >= z.prijem * 12 ? 'ok' : u.majetok >= z.prijem * 3 ? 'warn' : 'bad', 'aspoň ročný príjem')}
      </div>
      <p class="muted"><b>Ďalší krok:</b> ${z.tip}</p></article>`;
  }).join('');
  const obsah = `<div class="suhrn"><p class="muted">Bilancia života</p><h2 id="dlg-nazov">Máš ${vek} rokov – ako sa ti darí?</h2>
    ${spravy.length ? `<div class="spravy"><b>Správy zo sveta</b><ul>${spravy.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
    <div class="bilancie">${karty}</div>
    <p class="muted mala">Úrovne podľa metodiky <b>7 stupňov finančného zdravia</b> (Mgr. Anita Klimková).
      Cieľ majetku podľa veku je orientačné pravidlo (1× ročný príjem v 30, 3× v 40, 6× v 50, 8× v 60), nie slovenský priemer.
      <a href="https://www.anitaklimkova.sk/financne-sluzby/financne-zdravie/" target="_blank" rel="noopener">Vypočítaj si svoje skutočné finančné zdravie →</a></p></div>`;
  zvuk('rok');
  const ai = g.hraci.every(p => p.ai);
  await dialog(naTahu(g), obsah, ai ? [] : ['Pokračovať v hre'], ai ? 7000 * tempoPC : 0, true);
}

const spustiNavod = () => navod(z => { zalozka = z; kresliRozvahu(); });
let navodNaZaciatku = false;
$('btn-navod').addEventListener('click', () => { if (faza === 'hod' || faza === 'koniec') spustiNavod(); });

// celá obrazovka (prehliadač ju môže odmietnuť, napr. vo vloženom rámci)
$('btn-cela').addEventListener('click', () => {
  const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
  p?.catch?.(() => {});
});
document.addEventListener('fullscreenchange', () => $('btn-cela').setAttribute('aria-pressed', !!document.fullscreenElement));

async function hraj() {
  postavPlanetu(g); kresli();
  if (navodNaZaciatku) { navodNaZaciatku = false; await spustiNavod(); }
  let stara = snimka(), odRoka = rok(g);
  const kazdych = g.mesiacov === 12 ? 5 : 1;
  const bilancie = Object.keys(CIEL_MAJETKU).map(Number).filter(v => v > rok(g));
  while (!g.koniec) {
    const p = naTahu(g);
    await pas(p);
    if (!p.ai && !p.stoj) { faza = 'hod'; kresli(); await new Promise(r => { pokracuj = r; }); }
    faza = 'tah'; kresli();
    await odohraj(g, io);
    if (!p.ai) { faza = 'koniec'; kresli(); await new Promise(r => { pokracuj = r; }); }
    posun(g);
    uloz(); kresli();
    if (p.ai) await cakaj(pc(p, 600));
    if (!g.koniec && bilancie.length && rok(g) >= bilancie[0]) { await bilancia(bilancie.shift()); stara = snimka(); odRoka = rok(g); }
    else if (!g.koniec && g.mesiacov !== 12 && rok(g) - odRoka >= kazdych) { await suhrnRoka(stara, odRoka); stara = snimka(); odRoka = rok(g); } // krátke hry: súhrn každý rok
  }
  faza = 'nic';
  try { localStorage.removeItem(ULOZENIE); } catch { /* nič */ }
  koniec();
}

// ================= 4. koniec a debrief =================
function koniec() {
  for (const p of g.hraci) { p.koefHist.push(koef(p)); p.imanieHist?.push(Math.round(imanie(p))); } // graf končí skutočným výsledkom, nie poslednou výplatou
  const poradie = g.hraci.map(p => ({ p, s: skore(p) })).sort((x, y) => y.s.spolu - x.s.spolu);
  const maxK = Math.max(1, ...g.hraci.flatMap(p => p.koefHist)), maxN = Math.max(2, ...g.hraci.map(p => p.koefHist.length));
  const krivky = g.hraci.map(p => `<polyline style="stroke:${p.farba}" points="${p.koefHist.map((v, i) => `${(i / (maxN - 1)) * 600},${200 - (v / maxK) * 190}`).join(' ')}"/>`).join('');
  const im = g.hraci.flatMap(p => p.imanieHist || []), minI = Math.min(0, ...im), maxI = Math.max(1000, ...im), nI = Math.max(2, ...g.hraci.map(p => (p.imanieHist || []).length));
  const yI = v => 200 - (v - minI) / (maxI - minI) * 190;
  const krivkyI = g.hraci.map(p => `<polyline style="stroke:${p.farba}" points="${(p.imanieHist || []).map((v, i) => `${(i / (nI - 1)) * 600},${yI(v)}`).join(' ')}"/>`).join('');
  $('koniec').innerHTML = `
    <section class="box"><h1>${g.vsetciVon ? 'Všetci sú von z klietky!' : 'Koniec hry'}</h1>${g.vsetciVon ? `<p class="pozn">Hra skončila v ${rok(g)} rokoch, lebo všetkým hráčom pasívny príjem pokrýva výdavky.</p>` : ''}<p class="muted">Body: koeficient slobody × 100, 1 bod za každých 1 000 € čistého imania, rezerva +10, von z klietky +50, každý podvod −10.</p>
      <div class="scroll"><table class="tab"><thead><tr><th>#</th><th>Hráč</th><th>Finančné zdravie</th><th>Koeficient</th><th>Imanie</th><th>Rezerva</th><th>Von</th><th>Podvody</th><th>Spolu</th></tr></thead><tbody>
      ${poradie.map(({ p, s }, i) => `<tr><td>${i + 1}.</td><td><span class="mini-fig">${fig(p)}</span> <b>${esc(p.meno)}</b><br><small class="muted">${esc(p.prof)}</small></td>
        <td><b style="color:${zdravie(p).c}">${zdravie(p).uroven}/7</b> <small>${zdravie(p).t}</small></td>
        <td>${koef(p).toFixed(2).replace('.', ',')} → ${s.koef}</td><td>${eur(imanie(p))} → ${s.imanie}</td><td>${s.rezerva}</td><td>${s.von}</td><td>${s.podvody}</td><td><b>${s.spolu}</b></td></tr>`).join('')}
      </tbody></table></div></section>
    <section class="box"><h2>Ako sa hýbal koeficient slobody</h2><p class="muted">Zapisuje sa po každej výplate a na konci hry. Čiara hore = 1,00 = von z klietky.</p>
      <svg class="krivky" viewBox="0 0 600 210" role="img" aria-label="Vývoj koeficientu slobody hráčov"><line x1="0" x2="600" y1="${200 - 190 / maxK}" y2="${200 - 190 / maxK}" class="ciara1"/>${krivky}</svg>
      <p>${g.hraci.map(p => `<span class="leg" style="--pc:${p.farba}">${esc(p.meno)}</span>`).join(' ')}</p></section>
    <section class="box"><h2>Ako rástol majetok (čisté imanie)</h2><p class="muted">Hotovosť + trhová hodnota majetku − všetky dlhy, po každej výplate. Prerušovaná čiara = 0 €. Najvyššie: ${eur(maxI)}${minI < 0 ? `, najnižšie: ${eur(minI)}` : ''}.</p>
      <svg class="krivky" viewBox="0 0 600 210" role="img" aria-label="Vývoj čistého imania hráčov"><line x1="0" x2="600" y1="${yI(0)}" y2="${yI(0)}" class="ciara1"/>${krivkyI}</svg>
      <p>${g.hraci.map(p => `<span class="leg" style="--pc:${p.farba}">${esc(p.meno)}: ${eur(imanie(p))}</span>`).join(' ')}</p></section>
    <section class="box"><h2>Vyžiješ na dôchodku?</h2>
      <p class="muted">Štátny dôchodok orientačne polovica poslednej mzdy + pasívny príjem z majetku oproti mesačným výdavkom v ${rok(g)} rokoch.${rok(g) < VEK_DOCHODOK ? ` Hra skončila skôr, štátny dôchodok by si dostal(a) až v ${VEK_DOCHODOK} rokoch – dovtedy by si žil(a) z pasívneho príjmu a mzdy.` : ''}</p>
      <div class="scroll"><table class="tab"><thead><tr><th>Hráč</th><th>Štátny dôchodok</th><th>Pasívny príjem</th><th>Výdavky</th><th>Výsledok</th></tr></thead><tbody>
      ${g.hraci.map(p => { const d = dochodok(p); return `<tr><td><span class="mini-fig">${fig(p)}</span> <b>${esc(p.meno)}</b></td><td>${eur(d.statny)}</td><td>${eur(d.pasivny)}</td><td>${eur(d.vydavky)}</td>
        <td class="${d.rozdiel >= 0 ? 'pos' : 'neg'}"><b>${d.rozdiel >= 0 ? `Vyžije, zvýši ${eur(d.rozdiel)} mesačne` : `Chýba ${eur(-d.rozdiel)} mesačne`}</b></td></tr>`; }).join('')}
      </tbody></table></div></section>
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
popisScenara();
