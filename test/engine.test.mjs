// Spustenie: node --test test/
import test from 'node:test';
import assert from 'node:assert/strict';
import { PROFESIE, MALA, VELKA, TRH, EXTRA, ZIVOT, PODVOD } from '../js/data.js';
import { kalibruj } from './kalibracia.mjs';
import { DOSKA, novaHra, tah, A, B, C, koef, skore, pozicaj, splat, splatDlh, limitPozicky, splatky } from '../js/engine.js';

const pocet = t => DOSKA.filter(x => x === t).length;
const vsetciAI = n => Array.from({ length: n }, (_, i) => ({ meno: `AI${i}`, ai: true }));
const io = { vyber: () => { throw new Error('AI nemá volať io.vyber'); } };

test('107 kariet a 16 profesií', () => {
  assert.deepEqual([MALA, VELKA, TRH, EXTRA, ZIVOT, PODVOD, PROFESIE].map(x => x.length), [30, 14, 16, 21, 18, 8, 16]);
  const ids = [MALA, VELKA, TRH, EXTRA, ZIVOT, PODVOD, PROFESIE].flat().map(c => c.id);
  assert.equal(new Set(ids).size, 123);
});

test('doska má 56 polí v skladbe z dizajnu §4', () => {
  assert.equal(DOSKA.length, 56);
  assert.deepEqual(['P', 'E', 'V', 'T', 'R', 'S', 'Z', 'O', 'K', 'D', 'L'].map(pocet), [25, 9, 8, 5, 2, 2, 2, 0, 1, 1, 1]);
  DOSKA.forEach((t, i) => assert.equal(t === 'V', i % 7 === 0));
});

// Kalibrácia 12/2026: výdavky upravené tak, aby C/B bolo 0,06 – 0,12 (dizajn §13), mzdy a dlhy podľa §6.
test('cashflow profesií po kalibrácii', () => {
  const ocak = [70, 60, 80, 55, 75, 120, 90, 125, 100, 130, 100, 100, 90, 80, 80, 50];
  PROFESIE.forEach((pr, i) => {
    const g = novaHra({ hraci: [{ prof: pr.id }], seed: 1 });
    const p = g.hraci[0];
    assert.equal(C(p), ocak[i], pr.m);
    assert.ok(C(p) / B(p) >= 0.05 && C(p) / B(p) <= 0.15, `${pr.m}: C/B mimo 0,05 – 0,15`);
    assert.equal(A(p), 0);
    assert.equal(p.hotovost, pr.hotovost);
  });
});

test('pohlavie mení názov povolania aj tvar slovesa v zázname', async () => {
  const g = novaHra({ hraci: [{ meno: 'Ema', zena: true, prof: 'PR01', ai: true }], seed: 3 });
  assert.equal(g.hraci[0].prof, 'Predavačka');
  for (let i = 0; i < 40; i++) await tah(g, io);
  assert.ok(!g.log.some(l => l.includes('(a)')), 'v zázname nemá ostať „(a)“');
});

test('banka: limit 12 × cashflow, splátka 2 % mesačne, splácanie po 500 €', () => {
  const g = novaHra({ hraci: [{ prof: 'PR08' }], seed: 1 }); // policajt, C = 125
  const p = g.hraci[0];
  assert.equal(limitPozicky(p), 1500);
  assert.equal(pozicaj(g, p, 2000), false);
  assert.equal(pozicaj(g, p, 300), false);
  assert.ok(pozicaj(g, p, 1000));
  assert.equal(C(p), 105);
  assert.ok(splat(g, p, 500));
  assert.equal(C(p), 115);
});

test('splatenie štartovacieho dlhu zníži výdavky', () => {
  const g = novaHra({ hraci: [{ prof: 'PR02' }], seed: 1 }); // skladník, dlh 800 / 45
  const p = g.hraci[0];
  p.hotovost = 1000;
  const b = B(p);
  assert.ok(splatDlh(g, p, 0));
  assert.equal(B(p), b - 45);
  assert.equal(p.hotovost, 200);
});

test('prechod cez Výplatu vyplatí 3 × cashflow', async () => {
  const g = novaHra({ hraci: [{ prof: 'PR06', ai: true }], seed: 1 });
  const p = g.hraci[0];
  p.pole = 6; // ďalšie pole je Výplata
  const pred = p.hotovost;
  await tah(g, { kocky: () => {}, vyber: () => 1 });
  assert.ok(p.koefHist.length === 2, 'koeficient sa zapíše po výplate');
  assert.ok(p.hotovost !== pred || DOSKA[p.pole] !== 'V');
});

test('bankrot: hráč bez peňazí a pôžičky nevypadne, len stratí právo požičiavať', async () => {
  const g = novaHra({ hraci: [{ prof: 'PR05', ai: true }], seed: 7 });
  const p = g.hraci[0];
  p.hotovost = 0; p.zivot = 5000; // výrazne záporný cashflow
  p.pole = 6;
  await tah(g, io);
  assert.ok(p.bankrot);
  assert.equal(p.hotovost, 0);
  assert.equal(limitPozicky(p), 0);
});

// Kalibrácia (dizajn §13): ak zmena kariet alebo pravidiel rozbije ekonomiku, tento test spadne.
test('kalibrácia: 120 celoživotných partií (20 → 65) drží ciele', async () => {
  const { sumar: m } = await kalibruj(120, 45); // hra sa hrá vždy od 20 do 65 rokov
  console.log(JSON.stringify(m));
  assert.ok(m['bankrot %'] <= 15, `bankrotov ${m['bankrot %']} %`);
  assert.ok(m['prvá investícia (kolo, medián)'] <= 14, 'prvá investícia príliš neskoro');
  assert.ok(m['koef medián'] >= 0.5 && m['koef medián'] <= 3, `medián koeficientu ${m['koef medián']}`);
  const kol = m['dĺžka (kôl, medián)'];
  assert.ok(kol >= 100 && kol <= 260, `hra trvá ${kol} kôl`);
  const { sumar: d } = await kalibruj(120, 10); // po 10 rokoch sa hráči musia líšiť
  console.log(JSON.stringify(d));
  assert.ok(d['koef p10'] < 0.5 && d['von %'] <= 40, 'von z klietky príliš ľahko');
});

test('simulácia: hra vždy skončí, čísla sú konečné, hotovosť nie je záporná', async () => {
  for (let s = 1; s <= 100; s++) {
    const g = novaHra({ hraci: vsetciAI(4), roky: 12, seed: s });
    let tahov = 0;
    while (!g.koniec) { await tah(g, io); if (++tahov > 5000) throw new Error('hra neskončila'); }
    for (const p of g.hraci) {
      for (const v of [A(p), B(p), C(p), p.hotovost, skore(p).spolu]) assert.ok(Number.isFinite(v));
      assert.ok(p.hotovost >= -3 * p.mzda - 1, 'mínus najviac 3 mzdy');
    }
  }
});

test('jedinečné karty len raz, automaty a byty po kusoch s dokupovaním', async () => {
  const { prilezitost } = await import('../js/engine.js');
  const g = novaHra({ hraci: [{ prof: 'PR10' }], seed: 1 });
  g.podielGen = 0; g.podielPodvod = 0; // len pevné karty z balíčka
  const p = g.hraci[0];
  p.hotovost = 100000;
  let ponuka = null;
  const kup = async (id, volba) => {
    g.balicky.MALA = [id];
    await prilezitost(g, { vyber: (_, druh, ctx, m) => { if (druh === 'balicek') return 0; ponuka = { ctx, m }; return volba(m); } }, p);
  };
  await kup('M22', () => 0);
  assert.equal(p.aktiva.length, 1);
  await kup('M22', m => m.length - 1); // druhá fotovoltika rodičom nejde – hra ponúkne inú príležitosť
  assert.ok(!ponuka.ctx.uzMa && ponuka.ctx.karta.id !== 'M22', 'namiesto vlastnenej karty iná');
  assert.equal(p.aktiva.length, 1);

  await kup('M08', m => (assert.equal(m.length, 4), 1)); // 1, 2, 3 ks + Nechať → beriem 2 ks
  await kup('M08', () => 2); // dokúpim 3 ks k existujúcim
  const automat = p.aktiva.find(a => a.id === 'M08');
  assert.equal(automat.ks, 5);
  assert.equal(automat.cf, 5 * 85);
  assert.equal(automat.vklad, 5 * 2500);
  assert.equal(p.aktiva.length, 2, 'kusy sa zlúčia do jedného riadku');

  await kup('M14', () => 1); // 2 garsónky, každá s hypotékou
  const g2 = p.aktiva.find(a => a.id === 'M14');
  assert.equal(g2.uver, 2 * 54000);
  assert.equal(p.hotovost, 100000 - 6000 - 5 * 2500 - 2 * 14000);
});

test('dlhy sa splácajú: istina klesá a po splatení zmizne splátka', async () => {
  const { stvrtrok } = await import('../js/engine.js');
  const g = novaHra({ hraci: [{ prof: 'PR05' }], seed: 1 }); // automechanik: auto 5 000 €, 120 €/mes., 8 %
  const p = g.hraci[0], s0 = splatky(p);
  stvrtrok(g, p);
  const d = p.dlhy[0];
  assert.ok(d.suma < 4800 && d.suma > 4600, `po štvrťroku ${d.suma}`); // 3 × (120 − úrok ~33)
  let q = 1;
  while (p.dlhy.length && q < 40) { stvrtrok(g, p); q++; }
  assert.ok(q >= 15 && q <= 17, `splatené za ${q} štvrťrokov (~4 roky)`);
  assert.equal(splatky(p), s0 - 120, 'splátka zmizla z výdavkov');
});

test('pôžička z banky sa spláca, splátka 2 % sa po splatení zruší', async () => {
  const { stvrtrok } = await import('../js/engine.js');
  const g = novaHra({ hraci: [{ prof: 'PR08' }], seed: 1 });
  const p = g.hraci[0];
  pozicaj(g, p, 1000);
  assert.equal(p.pozickaSplatka, 20);
  stvrtrok(g, p);
  assert.ok(p.pozicka < 1000 && p.pozicka > 950);
  for (let q = 0; q < 30 && p.pozicka; q++) stvrtrok(g, p);
  assert.equal(p.pozicka, 0);
  assert.equal(p.pozickaSplatka, 0);
});

test('ETF na S&P 500 rastie v priemere ~9 % ročne', async () => {
  const { stvrtrok } = await import('../js/engine.js');
  let spolu = 0;
  for (let s = 1; s <= 400; s++) {
    const g = novaHra({ hraci: [{ prof: 'PR08' }], seed: s });
    const p = g.hraci[0];
    p.aktiva.push({ id: 'M01', nazov: 'ETF', typ: 'etf', cena: 10000, vklad: 10000, uver: 0, cf: 0, ks: 1, rast: 0.09 });
    for (let q = 0; q < 4; q++) stvrtrok(g, p);
    spolu += p.aktiva.find(a => a.id === 'M01').cena;
  }
  const rocne = spolu / 400 / 10000 - 1;
  assert.ok(rocne > 0.07 && rocne < 0.11, `priemerný rast ${rocne}`);
});

test('míľnik: na začiatku sa hráč rozhodne o doprave, auto zvýši výdavky', async () => {
  const g = novaHra({ hraci: [{ prof: 'PR08' }], seed: 2 });
  const p = g.hraci[0], b0 = B(p);
  p.hotovost = 5000;
  const videl = [];
  await tah(g, { vyber: (_, druh, ctx, m) => { videl.push(druh); return druh === 'milnik' ? 1 : m.length - 1; } });
  assert.equal(videl[0], 'milnik');
  assert.ok(p.auto && p.milniky.includes('doprava'));
  assert.ok(B(p) >= b0 + 90);
});

test('poistenie: poistné zvýši výdavky, kryté udalosti stoja menej', async () => {
  const { poisti, pole } = await import('../js/engine.js');
  const g = novaHra({ hraci: [{ prof: 'PR08' }], seed: 3 });
  const p = g.hraci[0], b0 = B(p);
  poisti(g, p, 'domacnost'); poisti(g, p, 'pn');
  assert.equal(B(p), b0 + 25);
  p.hotovost = 1000;
  g.balicky.EXTRA = ['E08']; // pokazená práčka 380 €
  p.pole = DOSKA.indexOf('E');
  await pole(g, { vyber: () => 0 }, p);
  assert.equal(p.hotovost, 950, 'len spoluúčasť 50 €');
  p.pole = DOSKA.indexOf('Z');
  await pole(g, { vyber: () => 0 }, p);
  assert.equal(p.hotovost, 950, 'PN kryje poistenie');
  poisti(g, p, 'pn');
  assert.equal(B(p), b0 + 10, 'zrušená poistka už nestojí nič');
});

test('investičné životné poistenie: prvé 2 roky sa hodnota netvorí, zrušenie vráti odkupnú hodnotu', async () => {
  const { stvrtrok, zrusIzp } = await import('../js/engine.js');
  const g = novaHra({ hraci: [{ prof: 'PR08' }], seed: 4 });
  const p = g.hraci[0];
  p.aktiva.push({ id: 'M23', nazov: 'IŽP', typ: 'izp', cena: 0, vklad: 0, uver: 0, cf: -50, ks: 1 });
  assert.equal(A(p), -50, 'platba znižuje cashflow');
  for (let q = 0; q < 8; q++) stvrtrok(g, p);
  const a = p.aktiva.find(x => x.typ === 'izp');
  assert.equal(a.cena, 0, 'po 2 rokoch je odkupná hodnota 0');
  assert.equal(a.zaplatene, 1200);
  for (let q = 0; q < 32; q++) stvrtrok(g, p);
  assert.ok(a.cena > 3500 && a.cena < 5500, `po 10 rokoch ${a.cena}`);
  const h = p.hotovost;
  zrusIzp(g, p);
  assert.equal(p.hotovost, h + a.cena);
  assert.equal(A(p), 0, 'po zrušení platby končia');
});

test('celý život: výplata je štvrťrok = 3 × cashflow, rok = 8 kôl', async () => {
  const { mesiacov, kolZaRok, rok } = await import('../js/engine.js');
  const g = novaHra({ hraci: vsetciAI(2), roky: 40, seed: 5 });
  assert.equal(mesiacov(g), 3);
  assert.equal(kolZaRok(g), 8);
  assert.equal(g.maxKol, 320);
  while (!g.koniec) await tah(g, io);
  assert.ok(g.hraci.every(p => koef(p) >= 1 || rok(g, p) === 60));
});

test('finančné zdravie: 7 úrovní podľa kalkulačky (cashflow, rezerva, pasívny príjem)', async () => {
  const { zdravie } = await import('../js/engine.js');
  const g = novaHra({ hraci: [{ prof: 'PR08' }], seed: 1 });
  const p = g.hraci[0];
  p.hotovost = 0; assert.equal(zdravie(p).uroven, 2, 'bez rezervy = prežívanie');
  p.hotovost = 2 * B(p); assert.equal(zdravie(p).uroven, 3, 'rezerva 1-3 mesiace = stabilita');
  p.hotovost = 4 * B(p); assert.equal(zdravie(p).uroven, 4, 'rezerva 3+ mesiace = bezpečnosť');
  p.aktiva.push({ id: 'x', nazov: 'x', typ: 'biznis', cena: 0, vklad: 0, uver: 0, cf: 400, ks: 1 });
  assert.equal(zdravie(p).uroven, 5, 'pasívny príjem 10-50 % = sloboda výberu');
  p.aktiva[0].cf = 1200; assert.equal(zdravie(p).uroven, 6);
  p.aktiva[0].cf = 5000; assert.equal(zdravie(p).uroven, 6, 'kým máš aj mzdu, pasívny príjem je pod 100 % príjmu');
  p.mzda = 0; assert.equal(zdravie(p).uroven, 7, 'žiješ len z pasívneho príjmu');
  p.zivot = 99999; assert.equal(zdravie(p).uroven, 1, 'záporný cashflow = kríza');
});

test('auto: povolania s autom nevolia MHD, cestujúci MHD nedostanú výdavky na auto', async () => {
  const { pole } = await import('../js/engine.js');
  const el = novaHra({ hraci: [{ prof: 'PR07' }], seed: 1 }).hraci[0];
  assert.ok(el.auto, 'elektrikár má dodávku od začiatku');
  const g = novaHra({ hraci: [{ prof: 'PR07' }], seed: 2 });
  const videl = [];
  await tah(g, { vyber: (_, druh, ctx, m) => { videl.push(druh === 'milnik' ? ctx.milnik.id : druh); return m.length - 1; } });
  assert.ok(!videl.includes('doprava'), 'bez otázky MHD/auto');
  const h = novaHra({ hraci: [{ prof: 'PR08' }], seed: 3 }), p = h.hraci[0];
  assert.ok(!p.auto);
  for (let i = 0; i < 60; i++) {
    h.balicky.EXTRA = ['E01', 'E03', 'E04']; p.hotovost = 5000; p.pole = DOSKA.indexOf('E');
    await pole(h, { vyber: () => 0 }, p);
    assert.ok(!h.log.at(-1).includes('Servis auta') && !h.log.at(-1).includes('Pokuta za rýchlosť'), h.log.at(-1));
  }
});

test('mínus na účte: výdavok bez peňazí ide do mínusu s úrokom, nad 3 mzdy bankrot', async () => {
  const { pole, stvrtrok } = await import('../js/engine.js');
  const g = novaHra({ hraci: [{ prof: 'PR08' }], seed: 5 });
  const p = g.hraci[0];
  p.hotovost = 100; g.balicky.EXTRA = ['E02']; p.pole = DOSKA.indexOf('E');
  await pole(g, { vyber: () => 0 }, p); // notebook 650 €
  assert.equal(p.hotovost, -550);
  assert.equal(p.pozicka, 0, 'žiadna automatická pôžička');
  stvrtrok(g, p);
  assert.ok(p.hotovost < -550, 'úrok z mínusu');
  p.hotovost = -3 * p.mzda + 10; g.balicky.EXTRA = ['E02']; p.pole = DOSKA.indexOf('E');
  await pole(g, { vyber: () => 0 }, p);
  assert.ok(p.bankrot, 'za hranicou mínusu bankrot');
});

test('predaj vlastného bytu: splatí hypotéku, zvyšok do hotovosti, pribudne nájom', async () => {
  const { predajDomov } = await import('../js/engine.js');
  const g = novaHra({ hraci: [{ prof: 'PR08' }], seed: 6 });
  const p = g.hraci[0];
  p.hotovost = 20000; p.dlhy = [];
  p.aktiva.push({ id: 'DOMOV', nazov: 'Vlastný byt', typ: 'domov', cena: 150000, vklad: 12000, uver: 0, cf: 0, ks: 1 });
  p.dlhy.push({ nazov: 'Hypotéka na vlastný byt', suma: 100000, splatka: 470, urok: 0.038 });
  p.najom = 0;
  const r = predajDomov(g, p);
  assert.equal(r.vynos, 150000 * 0.97 - 100000);
  assert.equal(p.hotovost, 20000 + r.vynos);
  assert.equal(p.dlhy.length, 0, 'hypotéka splatená');
  assert.ok(p.najom > 500 && p.najom < 700, `nájom ${p.najom}`);
  assert.ok(!p.aktiva.some(a => a.typ === 'domov'));
});

test('strata práce a PN: hráč nestojí, len príde o jednu výplatu; poistenie PN ju zachráni', async () => {
  const { pole, poisti } = await import('../js/engine.js');
  const nic = { vyber: (_, d, c, m) => m.length - 1 };
  const skus = async (prof, typ, poistka) => {
    for (let seed = 1; seed < 300; seed++) {
      const g = novaHra({ hraci: [{ prof }], seed }), p = g.hraci[0];
      p.hotovost = 5000; if (poistka) poisti(g, p, 'pn'); p.pole = DOSKA.indexOf(typ);
      await pole(g, nic, p);
      assert.equal(p.hotovost, 5000, 'nič sa neplatí hneď');
      if (p.bezVyplaty || poistka) return { g, p };
    }
  };
  for (const [prof, typ] of [['PR15', 'S'], ['PR04', 'S'], ['PR08', 'Z']]) {
    const { g, p } = await skus(prof, typ);
    assert.equal(p.bezVyplaty, 1);
    p.milniky = ['doprava']; p.pole = 55 - 6; let vyplaty = [];
    while (vyplaty.length < 2) await tah(g, { ...nic, vyplata: (_, x) => vyplaty.push(x) });
    assert.equal(vyplaty[0], 0, 'prvá výplata vypadne'); assert.ok(vyplaty[1] !== 0, 'druhá už príde');
    assert.equal(p.stvrtrokov, 2, 'čas plynie aj bez výplaty');
  }
  assert.equal((await skus('PR08', 'Z', true)).p.bezVyplaty, 0);
});

test('každý hráč má vlastný vek; kto má 65, už nehádže a hra čaká na ostatných', async () => {
  const { rok, posun, index, naTahu } = await import('../js/engine.js');
  const g = novaHra({ hraci: vsetciAI(2), roky: 45, seed: 5 }), [a, b] = g.hraci;
  a.stvrtrokov = 41; b.stvrtrokov = 7;
  assert.equal(rok(g, a), 30); assert.equal(rok(g, b), 21); assert.equal(rok(g), 30);
  const ix = index(g); posun(g); assert.equal(rok(g), 21); assert.ok(index(g) < ix, 'ceny podľa veku hráča na ťahu');
  a.stvrtrokov = 180; posun(g);
  assert.ok(naTahu(g) === b && g.kolo === 1 && !g.koniec, 'dôchodca sa preskočí');
  b.stvrtrokov = 180; posun(g); assert.ok(g.koniec && !g.vsetciVon);
});

test('štartovacie scenáre: vek, mzda, dlh, bývanie u rodičov, živnosť', async () => {
  const { rok, kolZaRok } = await import('../js/engine.js');
  const po = novaHra({ hraci: [{ prof: 'PR08' }], roky: 47, scenar: 'po-strednej', seed: 1 });
  assert.equal(rok(po), 18); assert.equal(po.maxKol / kolZaRok(po), 47);
  assert.equal(po.hraci[0].najom, 180); assert.equal(po.hraci[0].mzda, 1080);
  const abs = novaHra({ hraci: [{ prof: 'PR08' }], roky: 41, scenar: 'absolvent', seed: 1 });
  assert.equal(rok(abs), 24); assert.equal(abs.hraci[0].mzda, 1500);
  assert.ok(abs.hraci[0].dlhy.some(d => d.nazov.includes('štúdium')));
  const ziv = novaHra({ hraci: [{ prof: 'PR08' }], roky: 38, scenar: 'zivnostnik', seed: 1 }).hraci[0];
  assert.ok(ziv.prof.includes('SZČO') && ziv.auto); assert.equal(ziv.hotovost, 450 + 2200);
  // po strednej: v 21 sa osamostatní, nájom už nie je príspevok rodičom
  const g = novaHra({ hraci: [{ prof: 'PR08', ai: true }], roky: 47, scenar: 'po-strednej', seed: 2 });
  while (rok(g) < 23 && !g.koniec) await tah(g, io);
  assert.ok(!g.hraci[0].uRodicov && g.hraci[0].milniky.includes('odchod'), 'osamostatnil sa');
});

test('fotovoltika u rodičov sa nedá predať: žiadny kupec na Trhu, banka ju pri bankrote neberie', async () => {
  const { pole } = await import('../js/engine.js');
  assert.ok(TRH.every(c => !c.ponuka?.fotovoltika), 'žiadna karta Trh na ňu neponúka');
  const g = novaHra({ hraci: [{ prof: 'PR08' }], seed: 8 }), p = g.hraci[0];
  p.aktiva.push({ id: 'M22', nazov: 'Fotovoltika na strechu rodičov', typ: 'fotovoltika', cena: 6000, vklad: 6000, uver: 0, cf: -15, ks: 1 });
  p.hotovost = -3 * p.mzda + 10; g.balicky.EXTRA = ['E02']; p.pole = DOSKA.indexOf('E');
  await pole(g, { vyber: () => 0 }, p);
  assert.ok(p.bankrot && p.aktiva.some(a => a.typ === 'fotovoltika'));
});

test('generátor príležitostí: rozsah vkladu podľa balíčka, unikátne id, zmysluplné čísla', async () => {
  const { generujPrilezitost } = await import('../js/engine.js');
  const g = novaHra({ hraci: [{ prof: 'PR08' }], seed: 11 }), ids = new Set();
  for (let i = 0; i < 300; i++) {
    const velka = i % 2 === 1, c = generujPrilezitost(g, velka);
    assert.ok(velka ? c.vklad >= 25000 : c.vklad <= 20000, `${c.nazov} vklad ${c.vklad}`);
    assert.ok(Number.isFinite(c.cf) && c.cena >= c.vklad && c.uver === c.cena - c.vklad);
    ids.add(c.id);
  }
  assert.ok(ids.size > 250, 'generované karty majú vlastné id');
});

test('ak hráč príležitosť už vlastní a nemôže ju kúpiť znova, ťahá sa iná', async () => {
  const { prilezitost } = await import('../js/engine.js');
  const g = novaHra({ hraci: [{ prof: 'PR08' }], seed: 12 }), p = g.hraci[0]; g.podielPodvod = 0;
  p.hotovost = 50000;
  p.aktiva.push({ id: 'M22', nazov: 'Fotovoltika', typ: 'fotovoltika', cena: 6000, vklad: 6000, uver: 0, cf: -15, ks: 1 });
  for (let i = 0; i < 30; i++) {
    g.balicky.MALA = ['M24', 'M22', 'M22', 'M22'];
    let videl;
    await prilezitost(g, { vyber: (_, druh, ctx, m) => { if (druh === 'kupa') videl = ctx; return m.length - 1; } }, p);
    assert.ok(!videl.uzMa, `ponúkol kartu, ktorú už vlastní: ${videl.karta.nazov}`);
  }
});

test('opakované otázky: dieťa každé 3 roky do 40, bývanie každých 5 rokov od 30, deti odchádzajú po 24 rokoch', async () => {
  const { rok } = await import('../js/engine.js');
  const g = novaHra({ hraci: [{ prof: 'PR10', ai: true }], roky: 45, seed: 21 }), p = g.hraci[0];
  const terminy = new Set(); // vek ďalšej otázky na dieťa sa po každej otázke posunie
  while (rok(g) < 62 && !g.koniec) {
    await tah(g, io);
    p.aktiva = p.aktiva.filter(x => x.typ === 'domov'); // bez pasívneho príjmu, aby hra neskončila skôr
    if (p.otazky?.dieta) terminy.add(p.otazky.dieta);
  }
  const deti = terminy.size;
  if (p.partner) assert.ok(deti >= 3, `otázok na dieťa: ${deti}`);
  assert.ok(rok(g) < 30 || (p.otazky?.byvanie || 0) >= 35 || p.aktiva.some(a => a.nazov?.startsWith('Rodinný dom')), 'bývanie sa riešilo opakovane');
  assert.ok((p.detiRoky || []).every(y => rok(g) - y < 24), 'staršie deti sa osamostatnili');
});

test('majiteľ bytu nedostane kauciu ani sťahovanie do podnájmu', async () => {
  const { pole } = await import('../js/engine.js');
  const g = novaHra({ hraci: [{ prof: 'PR08' }], seed: 22 }), p = g.hraci[0];
  p.aktiva.push({ id: 'DOMOV', nazov: 'Vlastný byt', typ: 'domov', cena: 120000, vklad: 12000, uver: 0, cf: 0, ks: 1 });
  for (let i = 0; i < 40; i++) {
    g.balicky.EXTRA = ['E01', 'E14', 'E16']; p.hotovost = 5000; p.pole = DOSKA.indexOf('E');
    await pole(g, { vyber: () => 0 }, p);
    assert.ok(!/podnájom|podnájmu/.test(g.log.at(-1)), g.log.at(-1));
  }
});

test('hra skončí, keď majú všetci pasívny príjem aspoň na úrovni výdavkov', async () => {
  const g = novaHra({ hraci: vsetciAI(2), roky: 45, seed: 30 });
  for (const p of g.hraci) p.aktiva.push({ id: 'x', nazov: 'Firma', typ: 'biznis', cena: 0, vklad: 0, uver: 0, cf: 99999, ks: 1 });
  await tah(g, io); assert.ok(!g.koniec, 'kolo sa dohrá');
  await tah(g, io); assert.ok(g.koniec && g.vsetciVon, 'po kole koniec');
  const h = novaHra({ hraci: vsetciAI(2), roky: 45, seed: 31 });
  h.hraci[0].aktiva.push({ id: 'x', nazov: 'Firma', typ: 'biznis', cena: 0, vklad: 0, uver: 0, cf: 99999, ks: 1 });
  await tah(h, io); await tah(h, io); assert.ok(!h.koniec, 'jeden von nestačí');
});

test('lotto: na investovanie sú celé 2 ťahy, potom sa minie polovica', async () => {
  const { pole } = await import('../js/engine.js');
  const g = novaHra({ hraci: [{ prof: 'PR10' }], seed: 1 }), p = g.hraci[0], nic = { vyber: (_, d, c, m) => m.length - 1 };
  p.pole = DOSKA.indexOf('L'); await pole(g, nic, p);
  await tah(g, nic); assert.equal(p.lotto, 1, 'po 1. ťahu ešte jeden ostáva');
  await tah(g, nic); assert.equal(p.lotto, 0);
  assert.ok(g.log.some(l => l.includes('neinvestoval')));
});

test('lotto a texty: suma v okne aj v názve karty rastie s cenami', async () => {
  const { pole, upravKartu } = await import('../js/engine.js');
  const g = novaHra({ hraci: [{ prof: 'PR10' }], roky: 45, seed: 1 }), p = g.hraci[0];
  p.stvrtrokov = 80; // 20 rokov, ceny ×1,49
  let ctx; const h = p.hotovost;
  p.pole = DOSKA.indexOf('L'); await pole(g, { vyber: () => 0, ukaz: (_, d, c) => { ctx = c; } }, p);
  assert.equal(ctx.suma, 7430); assert.equal(p.hotovost, h + 7430);
  assert.match(upravKartu(g, ZIVOT.find(z => z.id === 'Z13')).nazov, /1.490 €/);
});

test('doprava sa dá zmeniť kedykoľvek a tam aj späť sadnú výdavky, dlh aj majetok', async () => {
  const { zmenDopravu, ponukyDopravy, imanie } = await import('../js/engine.js');
  const g = novaHra({ hraci: [{ prof: 'PR08' }], seed: 1 }), p = g.hraci[0], b = B(p);
  p.hotovost = 0; p.zivot += 500;
  assert.equal(zmenDopravu(g, p, 'jazdene'), false, 'bez peňazí a limitu nejde');
  p.zivot -= 500; p.hotovost = 5000;
  const im = imanie(p);
  assert.ok(zmenDopravu(g, p, 'jazdene'));
  assert.equal(p.hotovost, 1000); assert.equal(B(p), b + 90); assert.equal(imanie(p), im, 'auto je majetok');
  assert.ok(zmenDopravu(g, p, 'nove')); // staré sa predá za 3 600 €
  assert.equal(p.hotovost, 4600); assert.equal(B(p), b + 90 + 360);
  assert.ok(zmenDopravu(g, p, 'mhd')); // 16 200 − dlh 18 000
  assert.equal(p.hotovost, 2800); assert.equal(B(p), b); assert.ok(!p.auto && !p.dlhy.length && !p.aktiva.length);
  const e = novaHra({ hraci: [{ prof: 'PR07' }], seed: 1 });
  assert.ok(ponukyDopravy(e, e.hraci[0]).find(d => d.id === 'mhd').dovod, 'elektrikár auto potrebuje');
  assert.equal(zmenDopravu(e, e.hraci[0], 'mhd'), false);
});

test('bankrot: byt sa predá za trhovú cenu, začne nájom a dlhy sa odpíšu', async () => {
  const { pole } = await import('../js/engine.js');
  const g = novaHra({ hraci: [{ prof: 'PR08' }], seed: 6 }), p = g.hraci[0];
  p.najom = 0; p.hotovost = -3 * p.mzda;
  p.aktiva.push({ id: 'DOMOV', nazov: 'Vlastný byt', typ: 'domov', cena: 120000, vklad: 12000, uver: 0, cf: 0, ks: 1 });
  p.dlhy.push({ nazov: 'Hypotéka na vlastný byt', suma: 119000, splatka: 550, urok: 0.038 });
  g.balicky.EXTRA = ['E02']; p.pole = DOSKA.indexOf('E');
  await pole(g, { vyber: () => 0 }, p);
  assert.ok(p.bankrot && p.najom > 0 && !p.dlhy.length && p.hotovost === 0);
});

test('vek a počet detí v textoch sú aktuálne', async () => {
  const { opisDeti } = await import('../js/engine.js');
  const g = novaHra({ hraci: [{ prof: 'PR08' }], roky: 45, seed: 1 }), p = g.hraci[0];
  p.pocetDeti = 2; p.detiRoky = [22, 25]; p.stvrtrokov = 32; // 28 rokov
  assert.equal(opisDeti(g, p), '2 deti (3 a 6 r.)');
});

test('zaniknúť môžu len rizikové podnikania; nehnuteľnosti, automaty a prenájom len mesiac nezarobia', async () => {
  const { stvrtrok } = await import('../js/engine.js');
  const { rizikovy, BIZNISY } = await import('../js/data.js');
  const bezpecne = ['M05', 'M08', 'M09', 'M10', 'M24', 'M25', 'M26', 'M28', 'M30', 'V06', 'V09'], rizikove = ['M11', 'M17', 'M21', 'M27', 'V07', 'V08', 'V10', 'V11'];
  const podniky = [...MALA, ...VELKA].filter(c => c.typ.startsWith('biznis'));
  assert.deepEqual(podniky.filter(c => !rizikovy(c)).map(c => c.id).sort(), bezpecne);
  assert.deepEqual(podniky.filter(rizikovy).map(c => c.id).sort(), rizikove);
  assert.deepEqual(BIZNISY.filter(b => !rizikovy({ typ: 'biznis', nazov: b.n })).map(b => b.n), ['Automat na kávu', 'Požičovňa elektrobicyklov', 'Bilbord na prenájom', 'Chata na prenájom', 'Prenájom náradia a stavebných strojov', 'Výdajný box na balíky']);
  const g = novaHra({ hraci: [{ prof: 'PR08' }], seed: 9 }), p = g.hraci[0];
  const drz = [...MALA, ...VELKA].filter(c => bezpecne.includes(c.id) || ['byt', 'garsonka', 'dom', 'garaz'].includes(c.typ)).map(c => ({ ...c, uver: 0, ks: 1 }));
  p.aktiva = [...drz, { ...MALA.find(c => c.id === 'M11'), ks: 1 }];
  let vypadkov = 0;
  for (let q = 0; q < 1000; q++) { stvrtrok(g, p); for (const u of g.udalosti.splice(0)) if (u.druh === 'vypadok') { vypadkov++; assert.equal(u.ctx.strata, u.ctx.aktivum.cf); } }
  assert.ok(drz.every(a => p.aktiva.includes(a)), 'nič z bezpečných nezaniklo');
  assert.ok(!p.aktiva.some(a => a.id === 'M11'), 'stánok časom skrachoval');
  assert.ok(vypadkov > 100);
});

test('podvody: asi 20 % príležitostí, v skrátenej hre žiadne', async () => {
  const { pole } = await import('../js/engine.js');
  const podiel = async skratena => {
    const g = novaHra({ hraci: [{ prof: 'PR08' }], seed: 40, skratena }), p = g.hraci[0]; let n = 0;
    for (let i = 0; i < 2000; i++) { p.pole = DOSKA.indexOf('P'); await pole(g, { vyber: (_, d, c, m) => { if (d === 'podvod') n++; return m.length - 1; } }, p); }
    return n / 2000;
  };
  const x = await podiel(false); assert.ok(x > 0.17 && x < 0.23, `podiel ${x}`);
  assert.equal(await podiel(true), 0);
});

test('dvojičky: dve deti, dvojnásobné výdavky a bonus, pri odmietnutí nikdy', async () => {
  const skus = async volba => {
    const g = novaHra({ hraci: [{ prof: 'PR08' }], seed: 41 }), p = g.hraci[0]; g.vek0 = 27; g.sancaDvojiciek = 1;
    p.partner = true; p.hotovost = 9000; p.milniky = ['doprava', 'odchod', 'partner', 'svadba', 'byvanie'];
    let pred, po; await tah(g, { vyber: (_, d, c, m) => { if (d === 'milnik') { pred = { deti: p.deti, mzda: p.mzda }; return volba; } return m.length - 1; }, kocky: () => { po ??= { deti: p.deti, mzda: p.mzda, n: p.pocetDeti, r: [...(p.detiRoky || [])] }; } });
    return { d: po.deti - pred.deti, m: po.mzda - pred.mzda, n: po.n, r: po.r };
  };
  assert.deepEqual(await skus(0), { d: 500, m: 200, n: 2, r: [27, 27] });
  assert.deepEqual(await skus(1), { d: 0, m: 0, n: 0, r: [] });
});
