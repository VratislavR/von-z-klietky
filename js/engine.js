// Herné pravidlá Von z klietky (dizajn v1.0). Čistá logika bez DOM – beží v prehliadači aj v Node testoch.
import { PROFESIE, MALA, VELKA, TRH, EXTRA, ZIVOT, PODVOD, RASTOVE, TYPY } from './data.js';

export const POLIA = {
  V: 'Výplata', P: 'Príležitosť', E: 'Extra výdaj', T: 'Trh', R: 'Rodina', S: 'Strata práce',
  Z: 'Zdravie', O: 'Podvod', K: 'Vzdelanie', D: 'Dobročinnosť', L: 'Výhra v lotto',
};
// 56 polí, Výplata na každom 7. poli (dizajn §4).
const BLOKY = ['PEEPRP', 'PTPEPZ', 'PEPOPT', 'KPEPSP', 'PTPEPL', 'POPEPZ', 'DPEPTP', 'PRPETS'];
export const DOSKA = BLOKY.flatMap(b => ['V', ...b]);

const BALICKY = { MALA, VELKA, TRH, EXTRA, ZIVOT, PODVOD };
const KARTA = Object.fromEntries(Object.values(BALICKY).flat().map(c => [c.id, c]));
export const karta = id => KARTA[id];
export const KOL_ZA_ROK = 8; // jedno kolo ≈ 3,5 poľa ≈ 1/16 okruhu, okruh = 2 roky

// ---------- výpočty hracieho archu ----------
export const A = p => p.aktiva.reduce((s, a) => s + a.cf, 0);
export const splatky = p => p.dlhy.reduce((s, d) => s + d.splatka, 0) + p.pozicka * 0.02;
export const B = p => p.zivot + p.deti + splatky(p);
export const C = p => p.mzda + A(p) - B(p);
export const koef = p => Math.max(0, A(p)) / B(p);
export const rezerva = p => p.hotovost >= 3 * B(p);
export const imanie = p => p.hotovost + p.aktiva.reduce((s, a) => s + a.vklad, 0) - p.pozicka - p.dlhy.reduce((s, d) => s + d.suma, 0);
export const roi = c => c.vklad > 0 ? c.cf * 12 / c.vklad : 0;
export const limitPozicky = p => p.bankrot ? 0 : Math.max(0, Math.floor(12 * C(p) / 500) * 500);

export function skore(p) {
  const s = {
    koef: Math.round(koef(p) * 100),
    imanie: Math.floor(imanie(p) / 1000),
    rezerva: rezerva(p) ? 10 : 0,
    von: koef(p) >= 1 ? 50 : 0,
    podvody: -10 * p.podvody,
  };
  s.spolu = s.koef + s.imanie + s.rezerva + s.von + s.podvody;
  return s;
}

// ---------- náhoda so seedom (kvôli testom a uloženiu hry) ----------
function rnd(g) {
  let t = (g.rs = (g.rs + 0x6D2B79F5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const kocka = g => 1 + Math.floor(rnd(g) * 6);
function zamiesaj(g, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(g) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function tahaj(g, balicek) {
  if (!g.balicky[balicek].length) g.balicky[balicek] = zamiesaj(g, BALICKY[balicek].map(c => c.id));
  return KARTA[g.balicky[balicek].pop()];
}

// ---------- nová hra ----------
export const FARBY = ['#e03131', '#1c7ed6', '#f08c00', '#7048e8', '#0ca678', '#d6336c'];

export function novaHra({ hraci, roky = 10, skratena = false, seed = Date.now() }) {
  if (hraci.length < 1 || hraci.length > 6) throw new Error('Hra je pre 1 až 6 hráčov.');
  const g = { rs: seed | 0, kolo: 0, maxKol: roky * KOL_ZA_ROK, posledneKolo: null, koniec: false, skratena, na: 0, log: [], balicky: {} };
  for (const k of Object.keys(BALICKY)) g.balicky[k] = zamiesaj(g, BALICKY[k].map(c => c.id));
  const volne = zamiesaj(g, PROFESIE);
  g.hraci = hraci.map((h, i) => {
    const pr = PROFESIE.find(x => x.id === h.prof) || volne[i % volne.length];
    return {
      meno: h.meno || `Hráč ${i + 1}`, ai: !!h.ai, zena: !!h.zena, farba: h.farba || FARBY[i], prof: h.zena ? pr.z : pr.m,
      mzda: pr.mzda, zivot: pr.zivot, deti: 0, dlhy: pr.dlh ? [{ ...pr.dlh }] : [], pozicka: 0, hotovost: pr.hotovost,
      aktiva: [], pole: 0, okruhy: 0, stoj: 0, dveKocky: 0, lotto: 0, bankrot: false, podvody: 0, von: false, koefHist: [0],
    };
  });
  zapis(g, `Hra začína. ${g.hraci.length} hráčov, ${roky} rokov.`);
  return g;
}

export const naTahu = g => g.hraci[g.na];
function zapis(g, text, p) { if (p) text = text.replaceAll('(a)', p.zena ? 'a' : ''); g.log.push(text); if (g.log.length > 60) g.log.shift(); }
const eur = n => `${Math.round(n).toLocaleString('sk-SK')} €`;
export { eur };

// ---------- banka ----------
export function pozicaj(g, p, suma) {
  if (suma <= 0 || suma % 500 || suma > limitPozicky(p)) return false;
  p.pozicka += suma; p.hotovost += suma;
  zapis(g, `${p.meno} si požičal(a) ${eur(suma)} (splátka +${eur(suma * 0.02)}/mes.).`, p);
  return true;
}
export function splat(g, p, suma) {
  if (suma <= 0 || suma % 500 || suma > p.pozicka || suma > p.hotovost) return false;
  p.pozicka -= suma; p.hotovost -= suma;
  zapis(g, `${p.meno} splatil(a) banke ${eur(suma)}.`, p);
  return true;
}
export function splatDlh(g, p, i) {
  const d = p.dlhy[i];
  if (!d || d.suma > p.hotovost) return false;
  p.hotovost -= d.suma; p.dlhy.splice(i, 1);
  zapis(g, `${p.meno} splatil(a) dlh „${d.nazov}“ (${eur(d.suma)}), výdavky −${eur(d.splatka)}/mes.`, p);
  return true;
}

// Povinná platba: hotovosť → pôžička → predaj banke za polovicu vkladu → bankrot (dizajn §3.4).
function zaplat(g, p, suma, za, vyplata = false) {
  if (suma <= 0) return;
  if (p.hotovost >= suma) { p.hotovost -= suma; return; }
  const chyba = Math.ceil((suma - p.hotovost) / 500) * 500;
  if (pozicaj(g, p, chyba)) { p.hotovost -= suma; return; }
  // Výdavok mimo výplaty: núdzová pôžička aj nad limit. Bankrot rieši až výplata so záporným cashflow (dizajn §3.4).
  if (!vyplata && !p.bankrot) {
    p.pozicka += chyba; p.hotovost += chyba - suma;
    zapis(g, `${p.meno} nemal(a) na ${za} – banka dala núdzovú pôžičku ${eur(chyba)}.`, p);
    return;
  }
  const poradie = [...p.aktiva].sort((a, b) => a.cf - b.cf);
  for (const a of poradie) {
    if (p.hotovost >= suma) break;
    p.aktiva.splice(p.aktiva.indexOf(a), 1);
    p.hotovost += Math.floor(a.vklad / 2);
    zapis(g, `${p.meno} musí predať banke ${a.nazov} za ${eur(a.vklad / 2)}.`);
  }
  if (p.hotovost >= suma) {
    p.hotovost -= suma; p.stoj += 1;
    zapis(g, `${p.meno} zaplatil(a) ${za}, ale za cenu predaja majetku. Vynecháva 1 kolo.`, p);
  } else {
    p.hotovost = 0; p.bankrot = true;
    zapis(g, `${p.meno} zbankrotoval(a): nulová hotovosť, bez práva požičiavať si. Hrá ďalej.`, p);
  }
}

// ---------- efekty kariet ----------
function efekt(g, p, ef, nazov) {
  if (ef.hotovost) p.hotovost += ef.hotovost;
  if (ef.trinasty) p.hotovost += p.mzda;
  if (ef.mzda) p.mzda += ef.mzda;
  if (ef.zivot) p.zivot = Math.max(0, p.zivot + ef.zivot);
  if (ef.deti) p.deti += ef.deti;
  if (ef.dlh) p.dlhy.push({ ...ef.dlh });
  if (ef.strata) p.hotovost -= Math.min(ef.strata, p.hotovost);
  if (ef.podvod) p.podvody += 1;
  if (ef.platba) zaplat(g, p, ef.platba, nazov);
}

// ---------- rozhodovanie: človek cez io.vyber, počítač cez ai() ----------
async function rozhodni(g, io, p, druh, ctx, moznosti) {
  if (p.ai) return ai(g, p, druh, ctx, moznosti);
  return io.vyber(p, druh, ctx, moznosti);
}

export function ai(g, p, druh, ctx, moznosti) {
  const r = rnd(g), b = B(p);
  switch (druh) {
    case 'balicek': return p.hotovost + limitPozicky(p) >= 25000 && r < 0.7 ? 1 : 0;
    case 'kupa': {
      const c = ctx.karta, nie = moznosti.length - 1; // počítač kupuje vždy 1 kus
      if (!ctx.mozeKupit) return nie;
      if (c.ef?.mzda) return p.hotovost - c.vklad >= b ? 0 : nie;
      const dobra = c.cf > 0 && roi(c) >= 0.08, rast = RASTOVE.includes(c.typ) && p.hotovost - c.vklad >= 2 * b;
      if (r < 0.1) return 0; // aj počítač sa občas nechá nalákať
      if ((dobra || (rast && r < 0.4)) && p.hotovost - c.vklad >= -2000) return 0;
      return nie;
    }
    case 'predaj': {
      const { aktivum: a, vynos } = ctx;
      if (vynos < 0) return 1;
      if (a.cf <= 0) return vynos >= a.vklad * 0.8 ? 0 : 1;
      return vynos >= a.vklad * 2 ? 0 : 1;
    }
    case 'podvod': return r < 0.2 ? 0 : 1;
    case 'zivot': {
      const v = ctx.karta.volby, ma = v.findIndex(x => x.aiAkMa && p.hotovost - x.aiAkMa >= b);
      return ma >= 0 ? ma : Math.max(0, v.findIndex(x => x.ai));
    }
    case 'vzdelanie': return p.hotovost >= 1200 + b ? 0 : 1;
    case 'charita': return p.hotovost >= ctx.suma + 2 * b && r < 0.4 ? 0 : 1;
    default: return moznosti.length - 1;
  }
}

// Rozumný hráč najprv spláca drahé dlhy, ak mu ostane rezerva aspoň na 2 mesiace.
function aiSplacaj(g, p) {
  const b = B(p);
  for (const [i, d] of [...p.dlhy.entries()].reverse()) if (p.hotovost - d.suma >= 2 * b) splatDlh(g, p, i);
  while (p.pozicka >= 500 && p.hotovost - 500 >= 2 * b) splat(g, p, 500);
}

// ---------- kúpa a predaj ----------
// Viac kusov naraz sa dá kúpiť z finančných aktív a z kariet s viac: true (automaty, stánky...).
// Ostatné (konkrétna nehnuteľnosť, firma, fotovoltika rodičom) môžeš vlastniť len raz.
export const MAX_KUSOV = 3;
export const viacKusov = c => !c.ef && (c.viac || ['etf', 'akcie', 'dlhopis', 'zlato', 'krypto'].includes(c.typ));

export async function prilezitost(g, io, p) {
  const bal = await rozhodni(g, io, p, 'balicek', {}, ['Malá príležitosť', 'Veľká príležitosť']);
  const c = tahaj(g, bal ? 'VELKA' : 'MALA');
  const mam = p.aktiva.find(a => a.id === c.id);
  const uzMa = !!mam && !viacKusov(c);
  const kusy = [];
  for (let ks = 1; ks <= (viacKusov(c) ? MAX_KUSOV : 1) && !uzMa; ks++) {
    const chyba = Math.max(0, ks * c.vklad - p.hotovost), uver = Math.ceil(chyba / 500) * 500;
    if (uver > limitPozicky(p)) break;
    kusy.push({ ks, uver });
  }
  const moznosti = [...kusy.map(({ ks, uver }) => `Kúpiť${viacKusov(c) ? ` ${ks} ks` : ''} za ${eur(ks * c.vklad)}${uver ? ` (pôžička ${eur(uver)})` : ''}`), 'Nechať tak'];
  const v = await rozhodni(g, io, p, 'kupa', { karta: c, mozeKupit: kusy.length > 0, uzMa, mamKs: mam ? mam.ks || 1 : 0 }, moznosti);
  if (v >= kusy.length) { zapis(g, uzMa ? `${p.meno}: ${c.nazov} už vlastní, druhú kúpiť nemôže.` : `${p.meno} si nechal(a) ujsť: ${c.nazov}.`, p); return; }
  const { ks, uver } = kusy[v];
  if (uver) pozicaj(g, p, uver);
  p.hotovost -= ks * c.vklad;
  if (c.ef) efekt(g, p, c.ef, c.nazov);
  else if (mam) for (const k of ['cena', 'vklad', 'uver', 'cf']) mam[k] += ks * c[k];
  else p.aktiva.push({ id: c.id, nazov: c.nazov, typ: c.typ, cena: ks * c.cena, vklad: ks * c.vklad, uver: ks * c.uver, cf: ks * c.cf, ks });
  if (mam && !c.ef) mam.ks = (mam.ks || 1) + ks; // staré uložené hry nemajú ks
  p.lotto = 0;
  zapis(g, `${p.meno} kúpil(a): ${c.nazov}${ks > 1 ? ` (${ks} ks)` : ''} za ${eur(ks * c.vklad)}${c.cf ? `, cashflow ${c.cf > 0 ? '+' : ''}${eur(ks * c.cf)}/mes.` : ''}.`, p);
  await io.ukaz?.(p, 'kupene', { karta: c, ks });
}

async function trh(g, io, p) {
  const c = tahaj(g, 'TRH');
  await io.ukaz?.(p, 'trh', { karta: c });
  zapis(g, `Trh: ${c.nazov}.`);
  if (c.vsetci) {
    const v = c.vsetci;
    for (const h of g.hraci) {
      if (v.zivotPct) h.zivot = Math.round(h.zivot * (1 + v.zivotPct / 100));
      if (v.mzdaPct) h.mzda = Math.round(h.mzda * (1 + v.mzdaPct / 100));
      for (const a of h.aktiva) {
        if (v.cfUver && a.uver > 0 && ['byt', 'garsonka', 'dom'].includes(a.typ)) a.cf += v.cfUver;
        if (v.cfTyp && a.typ === v.cfTyp.typ) a.cf = Math.round(a.cf * v.cfTyp.nasobok);
      }
    }
    return;
  }
  for (const h of g.hraci) {
    for (const a of [...h.aktiva]) {
      const nas = c.ponuka[a.typ];
      if (!nas) continue;
      const cena = Math.round(a.cena * nas), vynos = cena - a.uver;
      const v = await rozhodni(g, io, h, 'predaj', { karta: c, aktivum: a, cena, vynos },
        [`Predať za ${eur(cena)} (dostaneš ${eur(vynos)})`, 'Nechať si']);
      if (v === 0 && h.hotovost + vynos >= 0) {
        h.aktiva.splice(h.aktiva.indexOf(a), 1);
        h.hotovost += vynos;
        zapis(g, `${h.meno} predal(a) ${a.nazov} za ${eur(cena)} a dostal(a) ${eur(vynos)} (vklad bol ${eur(a.vklad)}).`, h);
        await io.ukaz?.(h, 'predane', { aktivum: a, vynos });
      }
    }
  }
}

// ---------- ťah ----------
function vyplata(g, p) {
  const c = C(p);
  if (c >= 0) p.hotovost += 3 * c; else zaplat(g, p, -3 * c, 'záporný cashflow', true);
  p.koefHist.push(Math.round(koef(p) * 100) / 100);
  zapis(g, `${p.meno}: výplata ${c >= 0 ? '+' : '−'}${eur(Math.abs(3 * c))} (3 × cashflow).`);
}

async function pole(g, io, p) {
  const typ = DOSKA[p.pole], b = B(p);
  if (g.skratena && (typ === 'R' || typ === 'O')) { zapis(g, `${p.meno}: pole ${POLIA[typ]} sa v skrátenej hre preskakuje.`); return; }
  switch (typ) {
    case 'P': return prilezitost(g, io, p);
    case 'T': return trh(g, io, p);
    case 'E': {
      const c = tahaj(g, 'EXTRA');
      await io.ukaz?.(p, 'extra', { karta: c });
      zapis(g, `${p.meno} – extra výdaj: ${c.nazov} −${eur(c.ef.platba)}.`);
      return efekt(g, p, c.ef, c.nazov);
    }
    case 'R': {
      const c = tahaj(g, 'ZIVOT');
      let ef = c.ef;
      if (c.volby) ef = c.volby[await rozhodni(g, io, p, 'zivot', { karta: c }, c.volby.map(v => v.text))].ef;
      else await io.ukaz?.(p, 'zivot', { karta: c });
      zapis(g, `${p.meno} – život: ${c.nazov}.`);
      return efekt(g, p, ef, c.nazov);
    }
    case 'O': {
      const c = tahaj(g, 'PODVOD');
      const v = await rozhodni(g, io, p, 'podvod', { karta: c }, c.volby.map(x => x.text));
      efekt(g, p, c.volby[v].ef, c.nazov);
      zapis(g, v === 0 ? `${p.meno} naletel(a): ${c.nazov}. ${c.poucenie}` : `${p.meno} odhalil(a) podvod: ${c.nazov}.`, p);
      await io.ukaz?.(p, 'poucenie', { karta: c, naletel: v === 0 });
      return;
    }
    case 'S':
      zapis(g, `${p.meno} prišiel o prácu: platí ${eur(b)} a 2 kolá stojí.`);
      await io.ukaz?.(p, 'praca', { suma: b });
      zaplat(g, p, b, 'stratu práce'); p.stoj += 2; return;
    case 'Z': {
      const suma = rezerva(p) ? 100 : 200;
      zapis(g, `${p.meno} je na PN: −${eur(suma)}${rezerva(p) ? ' (rezerva → polovica)' : ''}.`);
      await io.ukaz?.(p, 'zdravie', { suma, rezerva: rezerva(p) });
      return zaplat(g, p, suma, 'PN');
    }
    case 'K': {
      const v = await rozhodni(g, io, p, 'vzdelanie', {}, ['Zaplatiť kurz 1 200 € (+90 € k mzde)', 'Nie']);
      if (v === 0 && p.hotovost >= 1200) { p.hotovost -= 1200; p.mzda += 90; zapis(g, `${p.meno} absolvoval(a) kurz: mzda +90 €.`, p); await io.ukaz?.(p, 'kurz', {}); }
      return;
    }
    case 'D': {
      const suma = Math.round(0.1 * (p.mzda + Math.max(0, A(p))));
      const v = await rozhodni(g, io, p, 'charita', { suma }, [`Darovať ${eur(suma)} (3 ťahy dve kocky)`, 'Nie']);
      if (v === 0 && p.hotovost >= suma) { p.hotovost -= suma; p.dveKocky = 3; zapis(g, `${p.meno} daroval(a) ${eur(suma)} na dobrú vec.`, p); await io.ukaz?.(p, 'dar', { suma }); }
      return;
    }
    case 'L':
      p.hotovost += 5000; p.lotto = 2;
      zapis(g, `${p.meno} vyhral(a) v lotte 5 000 €! Ak ich do 2 ťahov neinvestuje, polovicu minie.`, p);
      return io.ukaz?.(p, 'lotto', { suma: 5000 });
    case 'V':
      return io.ukaz?.(p, 'vyplata', { suma: p.poslednaVyplata });
  }
}

// Jeden ťah hráča na ťahu. io = { vyber, ukaz?, kocky? } – UI alebo test.
export async function tah(g, io) {
  if (g.koniec) return;
  const p = naTahu(g);
  if (p.stoj > 0) {
    p.stoj--; zapis(g, `${p.meno} tento ťah stojí.`);
  } else {
    if (p.lotto) {
      p.lotto--;
      if (!p.lotto) { const m = Math.min(2500, p.hotovost); p.hotovost -= m; zapis(g, `${p.meno} neinvestoval(a) výhru – minul(a) ${eur(m)}.`, p); }
    }
    if (p.ai) aiSplacaj(g, p);
    const kocky = p.dveKocky > 0 ? [kocka(g), kocka(g)] : [kocka(g)];
    if (p.dveKocky > 0) p.dveKocky--;
    const bolBankrot = p.bankrot;
    await io.kocky?.(p, kocky);
    for (let s = kocky.reduce((a, b) => a + b); s > 0; s--) {
      p.pole = (p.pole + 1) % DOSKA.length;
      if (p.pole === 0) p.okruhy++;
      await io.krok?.(p, s - 1);
      if (DOSKA[p.pole] === 'V') { const c = C(p); p.poslednaVyplata = 3 * c; vyplata(g, p); await io.vyplata?.(p, 3 * c); }
    }
    await pole(g, io, p);
    if (p.bankrot && !bolBankrot) await io.ukaz?.(p, 'bankrot', {});
    if (!p.von && koef(p) >= 1) {
      p.von = true;
      if (g.posledneKolo === null) g.posledneKolo = g.kolo;
      zapis(g, `${p.meno} je VON Z KLIETKY! Pasívny príjem pokryje výdavky. Dohrá sa toto kolo.`);
      await io.ukaz?.(p, 'von', { a: A(p), b: B(p) });
    }
  }
  g.na = (g.na + 1) % g.hraci.length;
  if (g.na === 0) {
    g.kolo++;
    if (g.kolo >= g.maxKol || (g.posledneKolo !== null && g.kolo > g.posledneKolo)) {
      g.koniec = true; zapis(g, 'Koniec hry. Ideme rátať body.');
    }
  }
}

// Učiteľ ukončí hru po dohraní aktuálneho kola.
export function ukonciPoKole(g) { if (g.posledneKolo === null) g.posledneKolo = g.kolo; }
export const rok = g => 20 + Math.floor(g.kolo / KOL_ZA_ROK);
export { TYPY, RASTOVE };
