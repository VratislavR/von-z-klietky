// Herné pravidlá Von z klietky (dizajn v1.0). Čistá logika bez DOM – beží v prehliadači aj v Node testoch.
import { PROFESIE, MALA, VELKA, TRH, EXTRA, ZIVOT, PODVOD, RASTOVE, TYPY, RAST, UVERY, RIZIKO, NEHNUTELNOSTI, rizikovy, moznyVypadok, MILNIKY, KURZY, POISTENIA, ZDRAVIE, SCENARE, DOPRAVA, MESTA, BYTY, STAV, BIZNISY } from './data.js';

export const POLIA = {
  V: 'Výplata', P: 'Príležitosť', E: 'Extra výdaj', T: 'Trh', R: 'Rodina', S: 'Strata práce',
  Z: 'Zdravie', K: 'Vzdelanie', D: 'Dobročinnosť', L: 'Výhra v lotto',
};
// 56 polí, Výplata na každom 7. poli (dizajn §4).
const BLOKY = ['PEEPRP', 'PTPEPZ', 'PEPPPT', 'KPEPSP', 'PTPEPL', 'PPPEPZ', 'DPEPTP', 'PRPETS'];
export const DOSKA = BLOKY.flatMap(b => ['V', ...b]);

const BALICKY = { MALA, VELKA, TRH, EXTRA, ZIVOT, PODVOD };
const KARTA = Object.fromEntries(Object.values(BALICKY).flat().map(c => [c.id, c]));
export const karta = id => KARTA[id];
export const KOL_ZA_ROK = 8; // jedno kolo ≈ 3,5 poľa ≈ 1/16 okruhu, okruh = 2 roky
// Výplata = štvrťrok (3 mesiace). Hry uložené pred touto zmenou majú g.mesiacov = 12 a dohrajú sa po starom.
export const mesiacov = g => g.mesiacov || 3;
export const kolZaRok = g => KOL_ZA_ROK * 3 / mesiacov(g);

// Každý hráč má vlastný vek: posunie ho o štvrťrok každý prechod cez Výplatu. Bez hráča = ten, kto je na ťahu.
// Staré uložené hry počítadlo nemajú, vek sa im dopočíta z kôl.
const stvrtroky = (g, p) => p.stvrtrokov ?? Math.round(g.kolo * 4 / kolZaRok(g));
export const rok = (g, p = naTahu(g)) => (g.vek0 ?? 20) + Math.floor(stvrtroky(g, p) / 4);
export const konVek = g => (g.vek0 ?? 20) + g.maxKol / kolZaRok(g);
export const naDochodku = (g, p) => rok(g, p) >= konVek(g); // dohral, už len čaká na ostatných

// ---------- inflácia: 2 % ročne (ceny aj mzdy) + mimoriadne skoky z kariet Trh ----------
export const INFLACIA = 0.02;
export const ZIVOTNY_STYL = 0.5; // koľko z reálneho zvýšenia mzdy hráč „prežije“ vyššími výdavkami
export const profesia = p => PROFESIE.find(x => x.id === p.profId) || PROFESIE.find(x => x.m === p.prof || x.z === p.prof);
export const index = g => (1 + INFLACIA) ** (stvrtroky(g, naTahu(g)) / 4) * (g.inflTrh || 1);
const r10 = (g, x) => Math.round(x * index(g) / 10) * 10; // suma v dnešných cenách, zaokrúhlená na 10 €
// prepočíta sumy „1 234 €“ v texte karty na dnešné ceny; presne = na 1 € ako cashflow kariet, inak na 10 € ako efekty
export const textCien = (g, text, presne) => index(g) === 1 || !text ? text
  : text.replace(/(\d{1,3}(?:[ \u00a0]\d{3})+|\d+)(\s?€)/g, (_, n, e) => (x => presne && x < 1000 ? Math.round(x * index(g)) : r10(g, x))(+n.replace(/[ \u00a0]/g, '')).toLocaleString('sk-SK') + e);
function upravEf(g, ef) {
  if (!ef || index(g) === 1) return ef;
  const x = { ...ef };
  for (const k of ['hotovost', 'platba', 'strata', 'mzda', 'zivot', 'najom', 'deti']) if (x[k]) x[k] = r10(g, x[k]);
  if (x.dlh) x.dlh = { ...x.dlh, suma: r10(g, x.dlh.suma), splatka: r10(g, x.dlh.splatka) };
  if (x.domov) x.domov = { ...x.domov, cena: r10(g, x.domov.cena), vklad: r10(g, x.domov.vklad) };
  return x;
}
export const upravKartu = (g, c) => index(g) === 1 ? c : {
  ...c, nazov: textCien(g, c.nazov), popis: textCien(g, c.popis, !!c.typ && !c.ef), ef: upravEf(g, c.ef),
  volby: c.volby?.map(v => ({ ...v, text: textCien(g, v.text), ef: upravEf(g, v.ef) })),
};

// ---------- výpočty hracieho archu ----------
export const A = p => p.aktiva.reduce((s, a) => s + a.cf, 0);
export const splatky = p => p.dlhy.reduce((s, d) => s + d.splatka, 0) + (p.pozickaSplatka ?? p.pozicka * 0.02);
export const poistne = p => POISTENIA.filter(x => p.poistky?.includes(x.id)).reduce((s, x) => s + cenaPoistky(p, x), 0);
export const cenaPoistky = (p, x) => Math.round(x.mesacne * (p.ix || 1)); // p.ix = ceny pri poslednej výplate
export const ma = (p, id) => !!p.poistky?.includes(id);
export const B = p => p.zivot + (p.najom || 0) + p.deti + splatky(p) + poistne(p);
export const C = p => p.mzda + A(p) - B(p);
export const koef = p => Math.max(0, A(p)) / B(p);
export const rezerva = p => p.hotovost >= 3 * B(p);
// čisté imanie = hotovosť + trhová hodnota majetku − všetky zostávajúce dlhy
export const imanie = p => p.hotovost + p.aktiva.reduce((s, a) => s + a.cena - a.uver, 0) - p.pozicka - p.dlhy.reduce((s, d) => s + d.suma, 0);
export const anuita = (suma, urok, roky) => { const i = urok / 12; return Math.round(suma * i / (1 - (1 + i) ** -(roky * 12))); };
export const UROK_BANKY = 0.11; // spotrebný úver: splátka 2 % mesačne ≈ splatenie za ~5,5 roka
const rokyHypo = g => Math.min(30, 70 - rok(g)); // banka chce hypotéku splatenú do 70 rokov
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

export function novaHra({ hraci, roky = 10, skratena = false, seed = Date.now(), scenar = 'prva' }) {
  const sc = SCENARE.find(x => x.id === scenar) || SCENARE[0];
  if (hraci.length < 1 || hraci.length > 6) throw new Error('Hra je pre 1 až 6 hráčov.');
  const g = { rs: seed | 0, kolo: 0, vek0: sc.vek, scenar: sc.id, mesiacov: 3, posledneKolo: null, koniec: false, skratena, na: 0, log: [], balicky: {} };
  g.maxKol = roky * kolZaRok(g);
  for (const k of Object.keys(BALICKY)) g.balicky[k] = zamiesaj(g, BALICKY[k].map(c => c.id));
  const volne = zamiesaj(g, PROFESIE);
  g.hraci = hraci.map((h, i) => {
    const pr = PROFESIE.find(x => x.id === h.prof) || volne[i % volne.length];
    const zivot = Math.round(pr.zivot * (sc.zivot || 1)), mzda = Math.round(pr.mzda * (sc.mzda || 1) / 10) * 10;
    const najom = Math.round(zivot * 0.38 / 5) * 5; // podnájom je časť výdavkov profesie, vedie sa zvlášť
    const nazov = h.zena ? pr.z : pr.m;
    const p = {
      meno: h.meno || `Hráč ${i + 1}`, ai: !!h.ai, zena: !!h.zena, farba: h.farba || FARBY[i],
      prof: sc.szco && !nazov.includes('SZČO') ? `${nazov} (SZČO)` : nazov, profId: pr.id, zakladMzda: mzda,
      mzda, zivot: zivot - najom, najom: sc.uRodicov ? 180 : najom, najomPodnajom: najom, uRodicov: !!sc.uRodicov, kolisNavyse: sc.szco ? 0.1 : 0,
      deti: 0, dlhy: [...(pr.dlh ? [{ urok: 0.08, ...pr.dlh }] : []), ...(sc.dlh ? [{ ...sc.dlh }] : [])], pozicka: 0, pozickaSplatka: 0,
      hotovost: pr.hotovost + (sc.hotovost || 0), aktiva: [], pole: 0, okruhy: 0, stvrtrokov: 0, bezVyplaty: 0, dveKocky: 0, lotto: 0, bankrot: false, podvody: 0, von: false,
      partner: false, auto: !!(pr.auto || sc.auto), milniky: [], poistky: [], kurzy: [], zivotRaz: [], pocetDeti: 0, koefHist: [0],
    };
    if (p.auto) noveAuto(p, pr.auto ? pr.dlh.suma : 4000, 'praca');
    p.imanieHist = [Math.round(imanie(p))];
    return p;
  });
  const n = g.hraci.length;
  zapis(g, `Hra začína. ${n} ${n === 1 ? 'hráč' : n < 5 ? 'hráči' : 'hráčov'}, ${roky} rokov.`);
  return g;
}

export const naTahu = g => g.hraci[g.na];
function zapis(g, text, p) { if (p) text = text.replaceAll('(a)', p.zena ? 'a' : ''); g.log.push(text); if (g.log.length > 60) g.log.shift(); }
const eur = n => `${Math.round(n).toLocaleString('sk-SK')} €`;
export { eur };

// ---------- poistenie: uzavrieť / zrušiť (ako banka – keď si na ťahu) ----------
export function poisti(g, p, id) {
  const x = POISTENIA.find(y => y.id === id);
  if (!x) return false;
  p.poistky ??= [];
  if (ma(p, id)) { p.poistky = p.poistky.filter(y => y !== id); zapis(g, `${p.meno} zrušil(a) ${x.nazov}.`, p); }
  else { p.poistky.push(id); zapis(g, `${p.meno} uzavrel(a) ${x.nazov} za ${eur(cenaPoistky(p, x))} mesačne.`, p); }
  return true;
}

// Zrušenie investičného životného poistenia: dostaneš odkupnú hodnotu, platby skončia.
export function zrusIzp(g, p) {
  const a = p.aktiva.find(x => x.typ === 'izp');
  if (!a) return false;
  p.aktiva.splice(p.aktiva.indexOf(a), 1);
  p.hotovost += a.cena;
  zapis(g, `${p.meno} zrušil(a) investičné životné poistenie: zaplatené ${eur(a.zaplatene || 0)}, odkupná hodnota ${eur(a.cena)}.`, p);
  return true;
}

// ---------- banka ----------
export function pozicaj(g, p, suma) {
  if (suma <= 0 || suma % 500 || suma > limitPozicky(p)) return false;
  p.pozicka += suma; p.pozickaSplatka += suma * 0.02; p.hotovost += suma;
  zapis(g, `${p.meno} si požičal(a) ${eur(suma)} (splátka +${eur(suma * 0.02)}/mes.).`, p);
  return true;
}
export function splat(g, p, suma) {
  suma = Math.min(suma, Math.ceil(p.pozicka)); // posledná splátka môže byť menšia ako 500 €
  if (suma <= 0 || suma > p.hotovost) return false;
  p.pozicka -= suma; p.hotovost -= suma;
  p.pozickaSplatka = p.pozicka < 1 ? 0 : Math.max(0, p.pozickaSplatka - suma * 0.02);
  if (p.pozicka < 1) p.pozicka = 0;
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

// Chýbajúcu časť plánovaného nákupu (vklad na byt, auto) dorovná lacnejšia pôžička, až potom mínus na účte.
function dopozicaj(g, p, suma) {
  const chyba = Math.ceil(Math.max(0, suma - p.hotovost) / 500) * 500;
  if (chyba) pozicaj(g, p, Math.min(chyba, limitPozicky(p)));
}

// ---------- doprava: zmeniť sa dá kedykoľvek počas ťahu ----------
const PREVADZKA_AUTA = 90; // € mesačne v cenách 2026
const jeDlhAuta = d => /auto na úver|dodávka/i.test(d.nazov);
const mojeAuto = p => p.aktiva.find(a => a.typ === 'doprava');
function noveAuto(p, cena, druh) {
  p.auto = true;
  p.aktiva.push({ id: 'AUTO', nazov: druh === 'nove' ? 'Nové auto' : 'Auto', typ: 'doprava', druh, cena, vklad: cena, uver: 0, cf: 0, ks: 1 });
}
// Možnosti zmeny aj s dopadom: naHotovost (+/−), mesacne = zmena výdavkov, dovod = prečo to nejde.
export function ponukyDopravy(g, p) {
  const auto = mojeAuto(p), teraz = p.auto ? auto?.druh : 'mhd', prev = r10(g, PREVADZKA_AUTA);
  const dlhy = p.dlhy.filter(jeDlhAuta), dlh = Math.round(dlhy.reduce((s, d) => s + d.suma, 0));
  const predaj = auto ? Math.round(auto.cena * 0.9) - dlh : 0;
  return DOPRAVA.filter(d => d.id !== teraz).map(d => {
    const naHotovost = predaj - r10(g, d.cena), splatka = r10(g, d.splatka);
    const mesacne = (d.id === 'mhd' ? 0 : prev) - (p.auto ? prev : 0) + splatka - dlhy.reduce((s, x) => s + x.splatka, 0);
    const dovod = d.id === 'mhd' && profesia(p)?.auto ? 'auto potrebuješ k práci'
      : d.uver && p.bankrot ? 'po bankrote ti úver nedajú'
      : naHotovost < 0 && p.hotovost + naHotovost + limitPozicky(p) < 0 ? 'nemáš dosť peňazí ani limit pôžičky' : '';
    return { ...d, cena: r10(g, d.cena), uver: r10(g, d.uver), splatka, naHotovost, mesacne, dovod };
  });
}
export function zmenDopravu(g, p, druh) {
  const x = ponukyDopravy(g, p).find(d => d.id === druh);
  if (!x || x.dovod) return false;
  const prev = r10(g, PREVADZKA_AUTA), auto = mojeAuto(p);
  if (x.naHotovost < 0) dopozicaj(g, p, -x.naHotovost);
  p.hotovost += x.naHotovost;
  p.dlhy = p.dlhy.filter(d => !(auto && jeDlhAuta(d)));
  p.aktiva = p.aktiva.filter(a => a !== auto);
  if (p.auto) p.zivot = Math.max(0, p.zivot - prev);
  p.auto = false;
  if (druh !== 'mhd') { noveAuto(p, x.cena || x.uver, druh); p.zivot += prev; }
  if (x.uver) p.dlhy.push({ nazov: 'Nové auto na úver', suma: x.uver, splatka: x.splatka, urok: x.urok });
  zapis(g, `${p.meno} zmenil(a) dopravu: ${x.nazov} (hotovosť ${x.naHotovost < 0 ? '−' : '+'}${eur(Math.abs(x.naHotovost))}, výdavky ${x.mesacne < 0 ? '−' : '+'}${eur(Math.abs(x.mesacne))}/mes.).`, p);
  return true;
}

// Povinná platba: hotovosť môže ísť do mínusu (prečerpanie účtu, úrok 15 % ročne) až po hranicu 3 mesačných miezd.
// Za hranicou osobný bankrot: banka predá majetok za polovicu vkladu, a ak to nestačí, nasleduje oddlženie.
export const UROK_MINUS = 0.15;
export const NEPREDAJNE = ['fotovoltika', 'doprava']; // panely na streche rodičov nikto nekúpi, autom sa chodí do práce
export const limitMinus = p => (p.bankrot ? 0 : 3 * p.mzda);
function zaplat(g, p, suma, za) {
  if (suma <= 0) return;
  const pred = p.hotovost;
  p.hotovost -= suma;
  if (p.hotovost >= -limitMinus(p)) {
    if (p.hotovost < 0 && pred >= 0) zapis(g, `${p.meno} nemal(a) na ${za} – účet je v mínuse ${eur(-p.hotovost)} (úrok 15 % ročne).`, p);
    return;
  }
  const poradie = p.aktiva.filter(a => !NEPREDAJNE.includes(a.typ)).sort((a, b) => (a.typ === 'domov') - (b.typ === 'domov') || a.cf - b.cf); // strecha nad hlavou ide posledná
  for (const a of poradie) {
    if (p.hotovost >= -limitMinus(p)) break;
    if (a.typ === 'domov') { predajDomov(g, p); continue; } // splatí sa hypotéka a začne nájom
    p.aktiva.splice(p.aktiva.indexOf(a), 1);
    p.hotovost += Math.floor(a.vklad / 2);
    zapis(g, `${p.meno} musí predať banke ${a.nazov} za ${eur(a.vklad / 2)}.`);
  }
  if (p.hotovost < -limitMinus(p)) {
    p.hotovost = 0; p.bankrot = true; p.dlhy = []; p.pozicka = 0; p.pozickaSplatka = 0;
    zapis(g, `${p.meno} zbankrotoval(a): mínus presiahol hranicu, nasleduje oddlženie a zvyšné dlhy sú odpísané. Hrá ďalej bez práva požičiavať si.`, p);
  } else zapis(g, `${p.meno} zaplatil(a) ${za}, ale za cenu predaja majetku.`, p);
}

// ---------- efekty kariet ----------
function efekt(g, p, ef, nazov) {
  if (ef.hotovost) p.hotovost += ef.hotovost;
  if (ef.trinasty) p.hotovost += p.mzda;
  if (ef.mzda) p.mzda += ef.mzda;
  if (ef.zivot) p.zivot = Math.max(0, p.zivot + ef.zivot);
  if (ef.deti) { p.deti += ef.deti; if (ef.deti > 0) { p.pocetDeti = (p.pocetDeti || 0) + 1; (p.detiRoky ||= []).push(rok(g)); } }
  if (ef.kurz) (p.kurzy ||= []).push(ef.kurz);
  if (ef.dlh) p.dlhy.push({ urok: 0.08, ...ef.dlh });
  if (ef.najom) p.najom = Math.max(0, p.najom + ef.najom);
  if (ef.najomPct) p.najom = Math.round(p.najom * (1 + ef.najomPct / 100) / 5) * 5;
  if (ef.partner) p.partner = true;
  if (ef.odRodicov) { p.najom = Math.round((p.najomPodnajom || 450) * index(g) * ef.odRodicov / 5) * 5; p.uRodicov = false; }
  if (ef.doprava) zmenDopravu(g, p, ef.doprava);
  if (ef.vymena) predajDomov(g, p); // výmena: najprv predaj súčasného bytu
  if (ef.domov) { // vlastné bývanie: nájom končí, pribudne hypotéka (dlh) a byt (majetok bez príjmu)
    const { nazov: n, cena, vklad } = ef.domov, uver = cena - vklad;
    p.najom = 0;
    dopozicaj(g, p, vklad);
    zaplat(g, p, vklad, n);
    p.dlhy.push({ nazov: 'Hypotéka na vlastný byt', suma: uver, splatka: anuita(uver, 0.038, rokyHypo(g)), urok: 0.038 });
    p.aktiva.push({ id: 'DOMOV', nazov: n, typ: 'domov', cena, vklad, uver: 0, cf: 0, ks: 1 });
  }
  if (ef.strata) p.hotovost -= Math.min(ef.strata, Math.max(0, p.hotovost)); // podvodník vezme len to, čo máš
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
      if (a.cf < 0) return vynos >= a.vklad * 0.8 ? 0 : 1; // zbav sa stratového
      if (a.cf === 0) return vynos >= a.vklad * 1.5 ? 0 : 1; // rastové predaj so ziskom
      return vynos >= a.vklad * 2 ? 0 : 1;
    }
    case 'podvod': return r < 0.2 ? 0 : 1;
    case 'zivot': {
      const v = ctx.karta.volby, ma = v.findIndex(x => x.aiAkMa && p.hotovost - x.aiAkMa >= b);
      return ma >= 0 ? ma : Math.max(0, v.findIndex(x => x.ai));
    }
    case 'milnik': {
      const v = ctx.volby, id = ctx.milnik.druh || ctx.milnik.id;
      let i = v.findIndex(x => x.ai);
      // dieťa len keď ho cashflow utiahne s rezervou; s každým ďalším menej často
      if (id === 'dieta') i = r < [0.5, 0.25, 0.05][Math.min(2, p.pocetDeti || 0)] && C(p) >= 1.5 * (v[0].ef.deti + v[0].ef.mzda) ? 0 : v.length - 1;
      if (id === 'byvanie') { // kúpi len to, čo po novej splátke (mínus ušetrený nájom a stará hypotéka) ešte utiahne
        const stara = p.dlhy.find(d => d.nazov.startsWith('Hypotéka'))?.splatka || 0;
        const k = v.findIndex(x => x.ef.domov && p.hotovost >= x.ef.domov.vklad + 3 * b
          && C(p) - (anuita(x.ef.domov.cena - x.ef.domov.vklad, 0.038, rokyHypo(g)) - (p.najom || 0) - stara) >= 0.25 * b);
        if (k >= 0 && r < 0.5) i = k;
      }
      return Math.max(0, i);
    }
    case 'vzdelanie': {
      const i = ctx.kurzy.findIndex(k => p.hotovost >= k.cena + (k.rekvalifikacia ? 2 : 1) * b && (!k.rekvalifikacia || r < 0.5));
      return i >= 0 ? i : moznosti.length - 1;
    }
    case 'praca-ponuka': return ctx.mzda >= p.mzda + 50 ? 0 : 1;
    case 'charita': return p.hotovost >= ctx.suma + 2 * b && r < 0.4 ? 0 : 1;
    default: return moznosti.length - 1;
  }
}

// Rozumný hráč najprv spláca drahé dlhy, ak mu ostane rezerva aspoň na 2 mesiace.
function aiSplacaj(g, p) {
  const b = B(p);
  if (p.hotovost < 0) pozicaj(g, p, Math.min(Math.ceil(-p.hotovost / 500) * 500, Math.floor(limitPozicky(p) / 500) * 500));
  for (const [i, d] of [...p.dlhy.entries()].reverse()) if (p.hotovost - d.suma >= 2 * b) splatDlh(g, p, i);
  while (p.pozicka >= 500 && p.hotovost - 500 >= 2 * b) splat(g, p, 500);
}

// ---------- kúpa a predaj ----------
// Viac kusov naraz sa dá kúpiť z finančných aktív a z kariet s viac: true (automaty, stánky...).
// Ostatné (konkrétna nehnuteľnosť, firma, fotovoltika rodičom) môžeš vlastniť len raz.
export const MAX_KUSOV = 3;
export const viacKusov = c => !c.ef && (c.viac || ['etf', 'akcie', 'dlhopis', 'zlato', 'krypto'].includes(c.typ));

// Generátor príležitostí: byt v meste (cena a nájom za m², hypotéka a náklady v cashflow) alebo vedľajší biznis.
// Ceny v roku 2026, inflácia sa pripočíta rovnako ako pri pevných kartách. Malá: vklad do 20 000 €, veľká od 25 000 €.
export const PODIEL_GENEROVANYCH = 0.5;
const vyber = (g, arr) => arr[Math.floor(rnd(g) * arr.length)];
const medzi = (g, [a, b]) => a + (b - a) * rnd(g);
export function generujPrilezitost(g, velka) {
  for (let pokus = 0; pokus < 40; pokus++) {
    let c;
    if (rnd(g) < 0.55) {
      const m = vyber(g, MESTA), b = vyber(g, BYTY), st = vyber(g, STAV);
      const cena = Math.round(b.m2 * m.cena * st.cena * medzi(g, [0.9, 1.1]) / 1000) * 1000;
      const vklad = Math.round(cena * 0.2 / 500) * 500, uver = cena - vklad;
      const najom = Math.round(b.m2 * m.najom * st.najom * medzi(g, [0.9, 1.1]) / 5) * 5;
      const splatka = anuita(uver, 0.038, 30), naklady = Math.round(najom * 0.08 + b.m2 * 0.6);
      c = { nazov: `${b.n} ${m.v} ${st.n}`, typ: b.typ, cena, vklad, uver, cf: najom - splatka - naklady,
        popis: `${b.m2} m², nájom ${najom} €/mes. Hypotéka ${splatka} €/mes. (80 % ceny, 3,8 %, 30 rokov) a náklady ${naklady} €/mes. (správa, fond opráv) sú už v cashflow.` };
    } else {
      const z = vyber(g, BIZNISY.filter(x => !!x.velka === velka || (!velka && !x.velka)));
      const zly = rnd(g) < 0.1, vklad = Math.round(medzi(g, z.vklad) / 100) * 100, roi = zly ? medzi(g, [-0.05, 0.04]) : medzi(g, z.roi);
      c = { nazov: `${z.n} ${vyber(g, z.kde)}`, typ: vklad >= 25000 ? 'biznis' : 'biznis-maly', cena: vklad, vklad, uver: 0, cf: Math.round(vklad * roi / 12),
        popis: z.popis + (zly ? ' Predávajúci sa však vyhýba otázkam a nevie ukázať účtovníctvo.' : '') };
    }
    if (velka ? c.vklad >= 25000 : c.vklad <= 20000) {
      g.genId = (g.genId || 0) + 1;
      return { ...c, id: `G${g.genId}`, velka, gen: true };
    }
  }
  return tahaj(g, velka ? 'VELKA' : 'MALA'); // shortcut: keď generátor netrafí rozsah, vezme pevnú kartu
}

// Podvody sú zamiešané medzi príležitosti a tvária sa ako ony; v skrátenej hre nie sú.
export const PODIEL_PODVODOV = 0.2;
async function podvod(g, io, p) {
  const c = upravKartu(g, tahaj(g, 'PODVOD'));
  const v = await rozhodni(g, io, p, 'podvod', { karta: c }, c.volby.map(x => x.text));
  efekt(g, p, c.volby[v].ef, c.nazov);
  zapis(g, v === 0 ? `${p.meno} naletel(a): ${c.nazov}. ${c.poucenie}` : `${p.meno} odhalil(a) podvod: ${c.nazov}.`, p);
  await io.ukaz?.(p, 'poucenie', { karta: c, naletel: v === 0 });
}

export async function prilezitost(g, io, p) {
  const bal = await rozhodni(g, io, p, 'balicek', {}, ['Malá príležitosť', 'Veľká príležitosť']);
  if (!g.skratena && rnd(g) < (g.podielPodvod ?? PODIEL_PODVODOV)) return podvod(g, io, p);
  const ix = index(g), mamUz = c => (p.aktiva.some(a => a.id === c.id) && !viacKusov(c)) || (!!c.ef?.kurz && p.kurzy?.includes(c.ef.kurz));
  let c0;
  for (let i = 0; i < 20; i++) { // čo už hráč vlastní a druhýkrát kúpiť nemôže, nahradí iná príležitosť
    c0 = rnd(g) < (g.podielGen ?? PODIEL_GENEROVANYCH) ? generujPrilezitost(g, !!bal) : tahaj(g, bal ? 'VELKA' : 'MALA');
    if (!mamUz(c0)) break;
  }
  const c = ix === 1 ? c0 : { ...upravKartu(g, c0), cena: r10(g, c0.cena), vklad: r10(g, c0.vklad), uver: r10(g, c0.uver), cf: Math.round(c0.cf * ix) };
  const mam = p.aktiva.find(a => a.id === c.id);
  const uzMa = mamUz(c);
  const kusy = [];
  for (let ks = 1; ks <= (viacKusov(c) ? MAX_KUSOV : 1) && !uzMa; ks++) {
    const chyba = Math.max(0, ks * c.vklad - p.hotovost), uver = Math.ceil(chyba / 500) * 500;
    if (uver > limitPozicky(p)) break;
    kusy.push({ ks, uver });
  }
  const moznosti = [...kusy.map(({ ks, uver }) => c.vklad === 0 ? `Podpísať zmluvu (${eur(-c.cf)} mesačne)` : `Kúpiť${viacKusov(c) ? ` ${ks} ks` : ''} za ${eur(ks * c.vklad)}${uver ? ` (pôžička ${eur(uver)})` : ''}`), 'Nechať tak'];
  const v = await rozhodni(g, io, p, 'kupa', { karta: c, mozeKupit: kusy.length > 0, uzMa, mamKs: mam ? mam.ks || 1 : 0 }, moznosti);
  if (v >= kusy.length) { zapis(g, uzMa ? `${p.meno}: ${c.nazov} už vlastní, druhú kúpiť nemôže.` : `${p.meno} si nechal(a) ujsť: ${c.nazov}.`, p); return; }
  const { ks, uver } = kusy[v];
  if (uver) pozicaj(g, p, uver);
  p.hotovost -= ks * c.vklad;
  if (c.ef) efekt(g, p, c.ef, c.nazov);
  else if (mam) { for (const k of ['cena', 'vklad', 'uver', 'cf']) mam[k] += ks * c[k]; if (mam.splatkaUveru) mam.splatkaUveru += anuita(ks * c.uver, ...UVERY[c.typ]); }
  else p.aktiva.push({ id: c.id, nazov: c.nazov, typ: c.typ, cena: ks * c.cena, vklad: ks * c.vklad, uver: ks * c.uver, cf: ks * c.cf, ks, ...(c.rast ? { rast: c.rast } : {}) });
  if (mam && !c.ef) mam.ks = (mam.ks || 1) + ks; // staré uložené hry nemajú ks
  if (c.vklad) p.lotto = 0;
  zapis(g, `${p.meno} kúpil(a): ${c.nazov}${ks > 1 ? ` (${ks} ks)` : ''} za ${eur(ks * c.vklad)}${c.cf ? `, cashflow ${c.cf > 0 ? '+' : ''}${eur(ks * c.cf)}/mes.` : ''}.`, p);
  await io.ukaz?.(p, 'kupene', { karta: c, ks });
}

async function trh(g, io, p) {
  const c = tahaj(g, 'TRH');
  await io.ukaz?.(p, 'trh', { karta: c });
  zapis(g, `Trh: ${c.nazov}.`);
  (g.spravy ||= []).push(c.nazov); // pre súhrn roka
  if (c.vsetci) {
    const v = c.vsetci;
    if (v.zivotPct) g.inflTrh = (g.inflTrh || 1) * (1 + v.zivotPct / 100); // ceny kariet
    for (const h of g.hraci) {
      if (naDochodku(g, h)) continue; // kto dohral, toho výsledok sa už nemení
      if (v.zivotPct) for (const k of ['zivot', 'najom', 'deti']) h[k] = Math.round((h[k] || 0) * (1 + v.zivotPct / 100));
      if (v.mzdaPct) h.mzda = Math.round(h.mzda * (1 + v.mzdaPct / 100));
      for (const a of h.aktiva) {
        if (v.cfUver && a.uver > 0 && ['byt', 'garsonka', 'dom'].includes(a.typ)) a.cf += v.cfUver;
        if (v.cfTyp && a.typ === v.cfTyp.typ) a.cf = Math.round(a.cf * v.cfTyp.nasobok);
        if (v.cenaTyp?.[a.typ]) a.cena = Math.round(a.cena * v.cenaTyp[a.typ]);
      }
    }
    if (!c.ponuka) return;
  }
  for (const h of g.hraci) {
    if (naDochodku(g, h)) continue;
    for (const a of [...h.aktiva]) {
      const nas = c.ponuka[a.typ];
      if (!nas) continue;
      const cena = Math.round(a.cena * nas), vynos = cena - a.uver;
      if (vynos < 0 && h.hotovost + vynos < 0) continue; // na doplatenie úveru nemá
      const v = await rozhodni(g, io, h, 'predaj', { karta: c, aktivum: a, cena, vynos },
        [`Predať za ${eur(cena)} (dostaneš ${eur(vynos)})`, 'Nechať si']);
      if (v === 0) {
        h.aktiva.splice(h.aktiva.indexOf(a), 1);
        h.hotovost += vynos;
        zapis(g, `${h.meno} predal(a) ${a.nazov} za ${eur(cena)} a dostal(a) ${eur(vynos)} (vklad bol ${eur(a.vklad)}).`, h);
        await io.ukaz?.(h, 'predane', { aktivum: a, vynos });
      }
    }
  }
}

// ---------- štvrťrok: splácanie dlhov, hodnota majetku, riziko podnikania ----------
function udalost(g, p, druh, ctx) { (g.udalosti ||= []).push({ i: g.hraci.indexOf(p), druh, ctx }); }
const splacaj = (zostatok, splatka, urok, mes) => { for (let m = 0; m < mes; m++) zostatok -= splatka - zostatok * urok / 12; return zostatok; };

export function stvrtrok(g, p) {
  const mes = mesiacov(g), sanca = x => 1 - (1 - x) ** (mes / 3); // riziká sú zadané za štvrťrok
  if (p.hotovost < 0) { // úrok z prečerpania účtu
    const urok = Math.round(-p.hotovost * UROK_MINUS * mes / 12);
    p.hotovost -= urok;
    zapis(g, `${p.meno}: úrok z mínusu na účte −${eur(urok)}.`, p);
  }
  p.ix = index(g); // poistné rastie s cenami
  const f = (1 + INFLACIA) ** (mes / 12); // za obdobie výplaty rastú ceny aj mzdy, nájomné z nehnuteľností tiež
  for (const k of ['mzda', 'zivot', 'najom', 'deti']) p[k] = Math.round((p[k] || 0) * f);
  for (const y of [...(p.detiRoky || [])]) if (rok(g) - y >= 24) { // dieťa sa osamostatní: výdavky aj daňový bonus končia
    p.detiRoky.splice(p.detiRoky.indexOf(y), 1);
    p.deti = Math.max(0, p.deti - Math.round(p.deti / (p.pocetDeti || 1)));
    p.mzda -= r10(g, 100); p.pocetDeti = Math.max(0, (p.pocetDeti || 1) - 1);
    zapis(g, `${p.meno}: dieťa sa osamostatnilo – výdavky na neho aj daňový bonus končia.`, p);
    udalost(g, p, 'detiOdchod', {});
  }
  const pr = profesia(p); // kariérny rast nad infláciu, kým nedosiahneš strop povolania
  if (pr?.rast && p.mzda < (p.zakladMzda || pr.mzda) * pr.strop * index(g)) {
    const nova = Math.round(p.mzda * (1 + pr.rast) ** (mes / 12));
    p.zivot += Math.round((nova - p.mzda) * ZIVOTNY_STYL); // rast životného štýlu: časť zvýšenia sa minie
    p.mzda = nova;
  }
  for (const a of p.aktiva) if (NEHNUTELNOSTI.includes(a.typ) && a.cf > 0) a.cf = Math.round(a.cf * f);
  for (const d of [...p.dlhy]) {
    d.suma = splacaj(d.suma, d.splatka, d.urok ?? 0.08, mes);
    if (d.suma < 1) {
      p.dlhy.splice(p.dlhy.indexOf(d), 1);
      zapis(g, `${p.meno} splatil(a) celý dlh „${d.nazov}“ – výdavky −${eur(d.splatka)}/mes.`, p);
      udalost(g, p, 'splatene', { nazov: d.nazov, splatka: d.splatka });
    }
  }
  if (p.pozicka > 0) {
    p.pozicka = splacaj(p.pozicka, p.pozickaSplatka, UROK_BANKY, mes);
    if (p.pozicka < 1) {
      zapis(g, `${p.meno} splatil(a) pôžičku z banky – výdavky −${eur(p.pozickaSplatka)}/mes.`, p);
      udalost(g, p, 'splatene', { nazov: 'Pôžička z banky', splatka: p.pozickaSplatka });
      p.pozicka = 0; p.pozickaSplatka = 0;
    }
  }
  for (const a of p.aktiva) {
    if (a.uver > 0) {
      const [u, roky] = UVERY[a.typ] || [0.05, 20];
      a.splatkaUveru ||= anuita(a.uver, u, roky);
      a.uver = splacaj(a.uver, a.splatkaUveru, u, mes);
      if (a.uver < 1) {
        a.uver = 0; a.cf += a.splatkaUveru;
        zapis(g, `${p.meno} splatil(a) úver na ${a.nazov} – cashflow +${eur(a.splatkaUveru)}/mes.`, p);
        udalost(g, p, 'splatene', { nazov: `Úver: ${a.nazov}`, splatka: a.splatkaUveru, cf: true });
      }
    }
    if (a.typ === 'izp') { // prvé 2 roky zjedia poplatky, potom sa sporí 85 % platieb
      a.mesiace = (a.mesiace ?? 3 * (a.stvrtroky || 0)) + mes; a.zaplatene = (a.zaplatene || 0) - mes * a.cf;
      a.cena += Math.round(-a.cf * 0.85 * Math.max(0, Math.min(mes, a.mesiace - 24)));
    }
    const r = RAST[a.typ];
    if (r) a.cena = Math.max(0, Math.round(a.cena * ((1 + (a.rast ?? r[0])) ** (mes / 12) + r[1] * Math.sqrt(mes / 3) * (2 * rnd(g) - 1))));
  }
  let strata = 0;
  for (const a of p.aktiva.filter(rizikovy)) {
    if (rnd(g) >= sanca(RIZIKO[a.typ])) continue;
    p.aktiva.splice(p.aktiva.indexOf(a), 1);
    if (a.uver > 0) p.dlhy.push({ nazov: `Úver po krachu: ${a.nazov}`, suma: a.uver, splatka: anuita(a.uver, 0.06, 10), urok: 0.06 });
    zapis(g, `${p.meno}: krach podniku ${a.nazov}${a.uver > 0 ? `, úver ${eur(a.uver)} treba splácať ďalej` : ''}.`, p);
    udalost(g, p, 'krach', { aktivum: a });
  }
  const podniky = p.aktiva.filter(x => rizikovy(x) && x.cf > 0);
  if (podniky.length && rnd(g) < sanca(RIZIKO.cas) * podniky.length) {
    const a = podniky[Math.floor(rnd(g) * podniky.length)];
    strata = mes * a.cf;
    zapis(g, `${p.meno} popri práci nestíhal(a): ${a.nazov} – ${mes === 12 ? 'rok' : 'štvrťrok'} bez zisku (−${eur(strata)}).`, p);
    udalost(g, p, 'cas', { aktivum: a, strata, pocet: podniky.length });
  }
  const najmy = p.aktiva.filter(moznyVypadok); // prázdny byt, pokazený automat: najviac jeden mesiac bez príjmu
  if (najmy.length && rnd(g) < sanca(RIZIKO.vypadok) * najmy.length) {
    const a = najmy[Math.floor(rnd(g) * najmy.length)];
    strata += a.cf;
    zapis(g, `${p.meno}: ${a.nazov} – mesiac bez príjmu (−${eur(a.cf)}).`, p);
    udalost(g, p, 'vypadok', { aktivum: a, strata: a.cf });
  }
  return strata;
}

// ---------- zmena povolania ----------
const novaMzda = (g, p, pr) => r10(g, pr.mzda) + r10(g, 100) * (p.pocetDeti || 0); // daňový bonus na deti ostáva aj v novej práci
function zmenPracu(g, p, pr) { p.prof = p.zena ? pr.z : pr.m; p.mzda = novaMzda(g, p, pr); p.kolisNavyse = 0; p.profId = pr.id; p.zakladMzda = pr.mzda; } // mzda v dnešných cenách; výdavky ostávajú

async function ponukaPrace(g, io, p, c) {
  const ine = PROFESIE.filter(x => x.m !== p.prof && x.z !== p.prof);
  const pr = ine[Math.floor(rnd(g) * ine.length)];
  const mzda = novaMzda(g, p, pr);
  const v = await rozhodni(g, io, p, 'praca-ponuka', { karta: c, nova: p.zena ? pr.z : pr.m, mzda },
    [`Prijať: ${p.zena ? pr.z : pr.m} za ${eur(mzda)}`, 'Ostať v súčasnej práci']);
  if (v !== 0) { zapis(g, `${p.meno} odmietol(a) ponuku práce: ${p.zena ? pr.z : pr.m}.`, p); return; }
  const stara = p.prof;
  zmenPracu(g, p, pr);
  zapis(g, `${p.meno} zmenil(a) prácu: ${stara} → ${p.prof}, mzda ${eur(p.mzda)}.`, p);
}

// ---------- ťah ----------
function vyplata(g, p) {
  p.stvrtrokov = stvrtroky(g, p) + mesiacov(g) / 3;
  const strata = stvrtrok(g, p);
  const mes = mesiacov(g), c = C(p) - strata / mes;
  const kolis = (profesia(p)?.kolis || 0) + (p.kolisNavyse || 0), odchylka = Math.round(mes * p.mzda * kolis * (2 * rnd(g) - 1)); // provízie, prepitné, zákazky
  const vypadok = p.bezVyplaty > 0; // PN alebo strata práce: štvrťrok bez výplaty (záporný cashflow treba zaplatiť aj tak)
  if (vypadok) p.bezVyplaty--;
  const suma = vypadok ? Math.min(0, mes * c) : mes * c + odchylka;
  if (suma >= 0) p.hotovost += suma; else zaplat(g, p, -suma, 'záporný cashflow');
  p.koefHist.push(Math.round(koef(p) * 100) / 100);
  p.imanieHist.push(Math.round(imanie(p)));
  zapis(g, vypadok ? `${p.meno}: štvrťrok bez výplaty${suma < 0 ? `, treba doplatiť ${eur(-suma)}` : ''}.` : `${p.meno}: výplata ${suma >= 0 ? '+' : '−'}${eur(Math.abs(suma))} (${mes} × cashflow${Math.abs(odchylka) >= 50 ? `, ${odchylka > 0 ? 'lepší' : 'slabší'} ${mes === 12 ? 'rok' : 'štvrťrok'} o ${eur(Math.abs(odchylka))}` : ''}).`);
}

export async function pole(g, io, p) {
  const typ = DOSKA[p.pole];
  if (g.skratena && typ === 'R') { zapis(g, `${p.meno}: pole ${POLIA[typ]} sa v skrátenej hre preskakuje.`); return; }
  switch (typ) {
    case 'P': return prilezitost(g, io, p);
    case 'T': return trh(g, io, p);
    case 'E': {
      let c = tahaj(g, 'EXTRA');
      // bez auta žiadny servis ani pokuta, s autom žiadna autoškola
      const maDomov = p.aktiva.some(a => a.typ === 'domov'); // majiteľ bytu neplatí kauciu ani sťahovanie do podnájmu
      for (let i = 0; ((c.auto && !p.auto) || (c.bezAuta && p.auto) || (c.najomnik && (maDomov || p.uRodicov))) && i < 10; i++) c = tahaj(g, 'EXTRA');
      c = { ...c, ef: { platba: r10(g, c.ef.platba) } };
      const dom = POISTENIA[0];
      const poistene = ma(p, 'domacnost') && dom.kryje.includes(c.id);
      const platba = poistene ? r10(g, dom.spoluucast) : c.ef.platba;
      await io.ukaz?.(p, 'extra', { karta: c, platba, poistene });
      zapis(g, `${p.meno} – extra výdaj: ${c.nazov} −${eur(platba)}${poistene ? ' (zvyšok zaplatila poisťovňa)' : ''}.`);
      return zaplat(g, p, platba, c.nazov);
    }
    case 'R': {
      let c0 = tahaj(g, 'ZIVOT');
      for (let i = 0; c0.raz && p.zivotRaz.includes(c0.id) && i < 20; i++) c0 = tahaj(g, 'ZIVOT');
      if (c0.novaPraca) return ponukaPrace(g, io, p, c0);
      const c = upravKartu(g, c0);
      let ef = c.ef;
      if (c.volby) ef = c.volby[await rozhodni(g, io, p, 'zivot', { karta: c }, c.volby.map(v => v.text))].ef;
      if (c0.raz && Object.keys(ef).length) p.zivotRaz.push(c0.id); // odmietnutá ponuka sa môže vrátiť
      const poistene = !!c.poistka && ma(p, c.poistka);
      if (poistene) ef = { ...ef, platba: c.poistka === 'domacnost' ? r10(g, POISTENIA[0].spoluucast) : 0 };
      if (!c.volby) await io.ukaz?.(p, 'zivot', { karta: c, poistene });
      zapis(g, `${p.meno} – život: ${c.nazov}.`);
      return efekt(g, p, ef, c.nazov);
    }
    case 'S':
      const sanca = Math.min(0.95, Math.max(0.05, (profesia(p)?.lay ?? 0.05) * 10)); // istota práce podľa povolania
      if (rnd(g) >= sanca) {
        zapis(g, `${p.meno}: vo firme prepúšťali, ale ${p.zena ? 'ona ostala' : 'on ostal'} – istá práca.`, p);
        return io.ukaz?.(p, 'praca', { ista: true, sanca });
      }
      p.bezVyplaty = (p.bezVyplaty || 0) + 1;
      zapis(g, p.prof.includes('SZČO') ? `${p.meno} nemá zákazky: najbližšia výplata nepríde.` : `${p.meno} ${p.zena ? 'prišla' : 'prišiel'} o prácu: najbližšia výplata nepríde.`, p);
      return io.ukaz?.(p, 'praca', { szco: p.prof.includes('SZČO') });
    case 'Z': {
      const poistene = ma(p, 'pn');
      if (!poistene) p.bezVyplaty = (p.bezVyplaty || 0) + 1;
      zapis(g, `${p.meno} je na PN: ${poistene ? 'výpadok príjmu kryje poistenie' : 'najbližšia výplata nepríde'}.`);
      return io.ukaz?.(p, 'zdravie', { poistene });
    }
    case 'K': {
      const kurzy = KURZY.filter(k => !p.kurzy.includes(k.id)).map(k => ({ ...k, cena: r10(g, k.cena), mzda: k.mzda && r10(g, k.mzda) })).filter(k => k.cena <= p.hotovost);
      const v = await rozhodni(g, io, p, 'vzdelanie', { kurzy }, [...kurzy.map(k => `${k.nazov} – ${eur(k.cena)}`), 'Nie, ďakujem']);
      const k = kurzy[v];
      if (!k) return;
      p.hotovost -= k.cena; p.kurzy.push(k.id);
      if (k.mzda) {
        p.mzda += k.mzda;
        zapis(g, `${p.meno} absolvoval(a) kurz: ${k.nazov}, mzda +${eur(k.mzda)}.`, p);
        return io.ukaz?.(p, 'kurz', { kurz: k });
      }
      const lepsie = PROFESIE.filter(x => novaMzda(g, p, x) >= p.mzda + r10(g, 100));
      const pr = lepsie.length ? lepsie[Math.floor(rnd(g) * lepsie.length)] : null;
      const stara = p.prof;
      if (pr) zmenPracu(g, p, pr); else { k.mzda = r10(g, 150); p.mzda += k.mzda; }
      zapis(g, pr ? `${p.meno} sa rekvalifikoval(a): z povolania ${stara} na ${p.prof}, mzda ${eur(p.mzda)}.` : `${p.meno} sa rekvalifikoval(a) v odbore, mzda +${eur(k.mzda)}.`, p);
      return io.ukaz?.(p, 'kurz', { kurz: k, stara, nova: pr ? p.prof : null });
    }
    case 'D': {
      const suma = Math.round(0.1 * (p.mzda + Math.max(0, A(p))));
      const v = await rozhodni(g, io, p, 'charita', { suma }, p.hotovost >= suma ? [`Darovať ${eur(suma)} (3 ťahy dve kocky)`, 'Nie'] : [`Na dar ${eur(suma)} teraz nemám`]);
      if (v === 0 && p.hotovost >= suma) { p.hotovost -= suma; p.dveKocky = 3; zapis(g, `${p.meno} daroval(a) ${eur(suma)} na dobrú vec.`, p); await io.ukaz?.(p, 'dar', { suma }); }
      return;
    }
    case 'L':
    { const vyhra = r10(g, 5000);
      p.hotovost += vyhra; p.lotto = 2; p.lottoSuma = vyhra;
      zapis(g, `${p.meno} vyhral(a) v lotte ${eur(vyhra)}! Ak ich do 2 ťahov neinvestuje, polovicu minie.`, p);
      return io.ukaz?.(p, 'lotto', { suma: vyhra }); }
    case 'V':
      return io.ukaz?.(p, 'vyplata', { suma: p.poslednaVyplata });
  }
}

// Jeden ťah hráča na ťahu. io = { vyber, ukaz?, kocky? } – UI alebo test.
// Opakované otázky: dieťa každé 3 roky (s partnerom, 26 – 40), bývanie každých 5 rokov (30 – 60).
const DOM = { nazov: 'Rodinný dom', cena: 260000, vklad: 26000 };
function opakovanaOtazka(g, p) {
  const vek = rok(g); p.otazky ??= {};
  if (p.partner && vek >= 26 && vek <= 40 && vek >= (p.otazky.dieta ?? 26)) {
    p.otazky.dieta = vek + 3;
    const n = p.pocetDeti || 0;
    return { id: `dieta-${vek}`, druh: 'dieta', nazov: n ? 'Ďalšie dieťa?' : 'Dieťa?',
      popis: `${n ? `Máte ${opisDeti(g, p)}. ` : ''}Dieťa stojí ~250 € mesačne, kým sa o 24 rokov neosamostatní. Štát prispeje daňovým bonusom ~100 € mesačne, výbavička vyjde na ~1 000 €. S pravdepodobnosťou 2 % prídu dvojičky a všetko je dvojnásobné.`,
      volby: [{ text: n ? 'Áno, chceme ďalšie dieťa' : 'Áno, chceme dieťa', ef: { deti: 250, mzda: 100, platba: 1000 } }, { text: 'Teraz nie', ef: {}, ai: true }] };
  }
  if (vek >= 30 && vek <= 60 && vek >= (p.otazky.byvanie ?? 30)) {
    p.otazky.byvanie = vek - ((vek - 30) % 5) + 5;
    const domov = p.aktiva.find(a => a.typ === 'domov');
    if (domov?.nazov.startsWith('Rodinný dom')) return null;
    return domov
      ? { id: `byvanie-${vek}`, druh: 'byvanie', nazov: 'Väčšie bývanie?', popis: 'Predáš byt (3 % realitke, zvyšok hypotéky splatíš) a kúpiš rodinný dom s novou hypotékou? Dom stojí viac, ale ostane ti.',
          volby: [{ text: 'Ostať v súčasnom byte', ef: {}, ai: true }, { text: 'Vymeniť byt za rodinný dom 260 000 € (vklad 26 000 €)', ef: { vymena: true, domov: DOM } }] }
      : { id: `byvanie-${vek}`, druh: 'byvanie', nazov: 'Vlastné bývanie alebo nájom?', popis: 'Stále bývaš v nájme. Vlastné bývanie nie je investícia, ktorá ti platí – nájom však skončí a byt či dom ti ostane.',
          volby: [{ text: 'Ostať v nájme', ef: {}, ai: true },
            { text: 'Starší 2-izbový byt 120 000 € (vklad 12 000 €)', ef: { domov: { nazov: 'Vlastný byt – starší 2-izbový', cena: 120000, vklad: 12000 } } },
            { text: 'Nový 2-izbový byt 180 000 € (vklad 18 000 €)', ef: { domov: { nazov: 'Vlastný byt – novostavba', cena: 180000, vklad: 18000 } } },
            { text: 'Rodinný dom 260 000 € (vklad 26 000 €)', ef: { domov: DOM } }] };
  }
  return null;
}

async function milnik(g, io, p) {
  let m = MILNIKY.find(x => !p.milniky.includes(x.id) && x.vek <= rok(g)
    && (!x.podmienka || (x.podmienka === 'deti' ? p.deti > 0 : x.podmienka === 'bezAuta' ? !p.auto : p[x.podmienka])));
  if (m) p.milniky.push(m.id); else m = opakovanaOtazka(g, p);
  if (!m) return;
  m = upravKartu(g, m);
  const dopravy = ponukyDopravy(g, p);
  const byt = p.aktiva.find(a => a.typ === 'domov'), hypo = p.dlhy.find(d => d.nazov.startsWith('Hypotéka'));
  const zPredaja = byt ? Math.round(byt.cena * 0.97) - (hypo ? hypo.suma : 0) : 0; // pri výmene pomôže predaj bytu
  const volby = m.volby.filter(v => !dopravy.some(d => d.id === v.ef.doprava && d.dovod)).filter(v => !v.ef.domov || v.ef.domov.vklad <= p.hotovost + limitPozicky(p) + (v.ef.vymena ? zPredaja : 0))
    .map(v => v.ef.domov ? { ...v, text: `${v.text}, splátka ${eur(anuita(v.ef.domov.cena - v.ef.domov.vklad, 0.038, rokyHypo(g)))}/mes. na ${rokyHypo(g)} rokov` } : v);
  const v = volby[await rozhodni(g, io, p, 'milnik', { milnik: m, volby }, volby.map(x => x.text))];
  zapis(g, `${p.meno} – ${m.nazov}: ${v.text}.`, p);
  efekt(g, p, v.ef, m.nazov);
  if (v.ef.deti && rnd(g) < (g.sancaDvojiciek ?? 0.02)) { // druhé dieťa = tie isté výdavky ešte raz
    efekt(g, p, v.ef, m.nazov);
    zapis(g, `${p.meno}: narodili sa dvojičky!`, p);
    await io.ukaz?.(p, 'dvojicky', { deti: 2 * v.ef.deti, platba: 2 * v.ef.platba });
  }
}

export const sklon = (n, jeden, dva, vela) => (n === 1 ? jeden : n > 1 && n < 5 ? dva : vela);
// „2 deti (3 a 6 r.)“ – počet aj vek sa menia s časom
export function opisDeti(g, p) {
  const n = p.pocetDeti || 0, veky = (p.detiRoky || []).map(y => rok(g, p) - y).sort((a, b) => a - b);
  return `${n} ${sklon(n, 'dieťa', 'deti', 'detí')}${veky.length ? ` (${veky.join(' a ')} r.)` : ''}`;
}

// staré uložené hry nemajú nové polia
function doplnStav(g, p) {
  p.najom ??= 0; p.pozickaSplatka ??= p.pozicka * 0.02; p.milniky ??= []; p.imanieHist ??= []; p.poistky ??= [];
  p.stvrtrokov ??= stvrtroky(g, p);
  if (p.stoj) { p.bezVyplaty = 1; p.stoj = 0; } // predtým sa stálo, teraz vypadne výplata
  p.kurzy ??= []; p.zivotRaz ??= []; p.pocetDeti ??= Math.round(p.deti / 250);
  if (p.auto && !mojeAuto(p)) noveAuto(p, 3000, 'praca');
}

// Celý ťah = odohraj + posun. UI medzi ne vkladá tlačidlo „Ukončiť ťah“ (banka je otvorená aj po hode).
export async function tah(g, io) {
  if (g.koniec) return;
  await odohraj(g, io);
  posun(g);
}

export async function odohraj(g, io) {
  const p = naTahu(g);
  doplnStav(g, p);
  const cakaVyhra = p.lotto > 0; // ťah, v ktorom vyhral, sa do lehoty nepočíta
  if (p.ai) { aiSplacaj(g, p); for (const id of ['pn', 'domacnost']) if (!ma(p, id) && C(p) >= 120) poisti(g, p, id); }
  await milnik(g, io, p);
  const kocky = p.dveKocky > 0 ? [kocka(g), kocka(g)] : [kocka(g)];
  if (p.dveKocky > 0) p.dveKocky--;
  const bolBankrot = p.bankrot;
  await io.kocky?.(p, kocky);
  for (let s = kocky.reduce((a, b) => a + b); s > 0; s--) {
    p.pole = (p.pole + 1) % DOSKA.length;
    if (p.pole === 0) p.okruhy++;
    await io.krok?.(p, s - 1);
    if (DOSKA[p.pole] === 'V') { const pred = p.hotovost; vyplata(g, p); p.poslednaVyplata = p.hotovost - pred; await io.vyplata?.(p, p.poslednaVyplata); }
  }
  for (const u of g.udalosti?.splice(0) || []) await io.ukaz?.(g.hraci[u.i], u.druh, u.ctx);
  await pole(g, io, p);
  if (p.bankrot && !bolBankrot) await io.ukaz?.(p, 'bankrot', {});
  if (cakaVyhra && p.lotto && !--p.lotto) { // celé 2 ťahy na investovanie, až potom sa polovica minie
    const m = Math.min(Math.round((p.lottoSuma || 5000) / 2), Math.max(0, p.hotovost));
    p.hotovost -= m; zapis(g, `${p.meno} neinvestoval(a) výhru – minul(a) ${eur(m)}.`, p);
  }
  if (!p.von && koef(p) >= 1) {
    p.von = true;
    zapis(g, `${p.meno} je VON Z KLIETKY! Pasívny príjem pokryje výdavky. Hrá sa ďalej, kým nebudú von všetci.`);
    await io.ukaz?.(p, 'von', { a: A(p), b: B(p) });
  }
  if (!p.dochodca && naDochodku(g, p)) {
    p.dochodca = true;
    zapis(g, `${p.meno} má ${konVek(g)} rokov a odchádza do dôchodku. Ostatní hrajú ďalej.`);
    await io.ukaz?.(p, 'dochodca', { vek: konVek(g) });
  }
}


export function posun(g) {
  do {
    g.na = (g.na + 1) % g.hraci.length;
    if (g.na === 0) {
      g.kolo++;
      if (g.hraci.every(p => koef(p) >= 1)) { // všetci sú von z klietky – nie je na čo čakať
        g.koniec = true; g.vsetciVon = true; zapis(g, 'Všetci hráči majú pasívny príjem aspoň na úrovni výdavkov – všetci sú von z klietky! Koniec hry.');
      } else if (g.hraci.every(p => koef(p) >= 1 || naDochodku(g, p)) || (g.posledneKolo !== null && g.kolo > g.posledneKolo)) {
        g.koniec = true; zapis(g, 'Koniec hry. Ideme rátať body.');
      }
    }
  } while (!g.koniec && naDochodku(g, naTahu(g))); // kto je na dôchodku, už nehádže
}

// ---------- finančné zdravie: rovnaké pravidlá ako kalkulačka 7 stupňov na anitaklimkova.sk ----------
const INVESTICIE = ['etf', 'akcie', 'dlhopis', 'zlato', 'krypto', 'izp'];
export function zdravie(p) {
  const pasivny = Math.max(0, A(p)), prijem = p.mzda + pasivny, vydavky = B(p), uspory = p.hotovost;
  const investicie = p.aktiva.filter(a => INVESTICIE.includes(a.typ)).reduce((s, a) => s + a.cena, 0);
  const majetok = p.aktiva.filter(a => !INVESTICIE.includes(a.typ)).reduce((s, a) => s + a.cena, 0);
  const cf = prijem - vydavky, rez = vydavky > 0 ? uspory / vydavky : 0, pp = prijem > 0 ? pasivny / prijem : 0;
  let u;
  if (cf < 0) u = 1;
  else if (rez < 1) u = 2;
  else if (rez < 3) u = 3;
  else if (pp < 0.1 && investicie < prijem * 6) u = 4;
  else if (pp < 0.5) u = 5;
  else if (pp < 1) u = 6;
  else u = 7;
  const hypo = p.dlhy.filter(d => d.nazov.startsWith('Hypotéka')).reduce((s, d) => s + d.splatka, 0);
  return {
    uroven: u, ...ZDRAVIE[u - 1], prijem, vydavky,
    ukazovatele: {
      rezerva: rez, // mesiace
      dlh: prijem > 0 ? splatky(p) / prijem : 0,
      byvanie: prijem > 0 ? ((p.najom || 0) + hypo) / prijem : 0,
      sporenie: prijem > 0 && cf > 0 ? cf / prijem : 0,
      pasivny: pp,
      majetok: uspory + majetok + investicie,
    },
  };
}

// ---------- likvidné aktíva sa dajú predať kedykoľvek počas ťahu (poplatok 1 %) ----------
export const LIKVIDNE = ['etf', 'akcie', 'dlhopis', 'zlato', 'krypto'];
export function predajHned(g, p, i) {
  const a = p.aktiva[i];
  if (!a || !LIKVIDNE.includes(a.typ)) return false;
  const vynos = Math.round(a.cena * 0.99) - a.uver;
  p.aktiva.splice(i, 1); p.hotovost += vynos;
  zapis(g, `${p.meno} predal(a) ${a.nazov} za ${eur(vynos)} (trhová cena − 1 % poplatok, vklad bol ${eur(a.vklad)}).`, p);
  return true;
}

// ---------- predaj vlastného bytu a návrat do nájmu ----------
// Cena po 3 % provízii realitke, z výťažku sa splatí hypotéka. Nájom ~5 % ročne z ceny bytu, s partnerom napoly.
export function predajDomov(g, p) {
  const a = p.aktiva.find(x => x.typ === 'domov');
  if (!a) return false;
  const hypo = p.dlhy.find(d => d.nazov.startsWith('Hypotéka')), zostatok = hypo ? Math.round(hypo.suma) : 0;
  const vynos = Math.round(a.cena * 0.97) - zostatok;
  p.aktiva.splice(p.aktiva.indexOf(a), 1);
  if (hypo) p.dlhy.splice(p.dlhy.indexOf(hypo), 1);
  p.hotovost += vynos;
  p.najom = Math.round(a.cena * 0.05 / 12 / (p.partner ? 2 : 1) / 5) * 5;
  zapis(g, `${p.meno} predal(a) ${a.nazov} za ${eur(a.cena * 0.97)}, po splatení hypotéky ${eur(zostatok)} ostalo ${eur(vynos)}. Nájom ${eur(p.najom)}/mes.`, p);
  return { vynos, najom: p.najom };
}

// ---------- dôchodok v 65: štátny dôchodok (orientačne polovica mzdy) + pasívny príjem oproti výdavkom ----------
export const DOCHODOK_PODIEL = 0.5;
export function dochodok(p) {
  // živnostník platí nižšie odvody, a preto má nižší dôchodok
  const statny = Math.round((p.prof.includes('SZČO') ? 0.35 : DOCHODOK_PODIEL) * p.mzda), pasivny = Math.max(0, A(p)), vydavky = B(p);
  return { statny, pasivny, vydavky, rozdiel: statny + pasivny - vydavky };
}

// Učiteľ ukončí hru po dohraní aktuálneho kola.
export function ukonciPoKole(g) { if (g.posledneKolo === null) g.posledneKolo = g.kolo; }
export { TYPY, RASTOVE };
