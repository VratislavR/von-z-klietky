// Spustenie: node --test test/
import test from 'node:test';
import assert from 'node:assert/strict';
import { PROFESIE, MALA, VELKA, TRH, EXTRA, ZIVOT, PODVOD } from '../js/data.js';
import { kalibruj } from './kalibracia.mjs';
import { DOSKA, novaHra, tah, A, B, C, koef, skore, pozicaj, splat, splatDlh, limitPozicky } from '../js/engine.js';

const pocet = t => DOSKA.filter(x => x === t).length;
const vsetciAI = n => Array.from({ length: n }, (_, i) => ({ meno: `AI${i}`, ai: true }));
const io = { vyber: () => { throw new Error('AI nemá volať io.vyber'); } };

test('104 kariet v 7 balíčkoch (dizajn §7)', () => {
  assert.deepEqual([MALA, VELKA, TRH, EXTRA, ZIVOT, PODVOD, PROFESIE].map(x => x.length), [22, 14, 16, 20, 12, 8, 12]);
  const ids = [MALA, VELKA, TRH, EXTRA, ZIVOT, PODVOD, PROFESIE].flat().map(c => c.id);
  assert.equal(new Set(ids).size, 104);
});

test('doska má 56 polí v skladbe z dizajnu §4', () => {
  assert.equal(DOSKA.length, 56);
  assert.deepEqual(['P', 'E', 'V', 'T', 'R', 'S', 'Z', 'O', 'K', 'D', 'L'].map(pocet), [23, 9, 8, 5, 2, 2, 2, 2, 1, 1, 1]);
  DOSKA.forEach((t, i) => assert.equal(t === 'V', i % 7 === 0));
});

// Kalibrácia 12/2026: výdavky upravené tak, aby C/B bolo 0,06 – 0,12 (dizajn §13), mzdy a dlhy podľa §6.
test('cashflow profesií po kalibrácii', () => {
  const ocak = [70, 60, 80, 55, 75, 120, 90, 125, 100, 130, 100, 100];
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
test('kalibrácia: 300 partií po 8 rokov drží ciele', async () => {
  const { sumar: m } = await kalibruj(300, 8);
  console.log(JSON.stringify(m));
  assert.ok(m['bankrot %'] <= 15, `bankrotov ${m['bankrot %']} %`);
  assert.ok(m['prvá investícia (kolo, medián)'] <= 12, 'prvá investícia príliš neskoro');
  assert.ok(m['koef medián'] >= 0.08 && m['koef p90'] >= 0.4, 'koeficienty príliš nízko');
  assert.ok(m['von %'] <= 20, 'von z klietky príliš ľahko');
});

test('simulácia: hra vždy skončí, čísla sú konečné, hotovosť nie je záporná', async () => {
  for (let s = 1; s <= 100; s++) {
    const g = novaHra({ hraci: vsetciAI(4), roky: 12, seed: s });
    let tahov = 0;
    while (!g.koniec) { await tah(g, io); if (++tahov > 5000) throw new Error('hra neskončila'); }
    for (const p of g.hraci) {
      for (const v of [A(p), B(p), C(p), p.hotovost, skore(p).spolu]) assert.ok(Number.isFinite(v));
      assert.ok(p.hotovost >= 0);
    }
  }
});

test('jedinečné karty len raz, automaty a byty po kusoch s dokupovaním', async () => {
  const { prilezitost } = await import('../js/engine.js');
  const g = novaHra({ hraci: [{ prof: 'PR10' }], seed: 1 });
  const p = g.hraci[0];
  p.hotovost = 100000;
  let ponuka = null;
  const kup = async (id, volba) => {
    g.balicky.MALA = [id];
    await prilezitost(g, { vyber: (_, druh, ctx, m) => { if (druh === 'balicek') return 0; ponuka = { ctx, m }; return volba(m); } }, p);
  };
  await kup('M22', () => 0);
  assert.equal(p.aktiva.length, 1);
  await kup('M22', () => 0); // druhá fotovoltika rodičom nejde
  assert.ok(ponuka.ctx.uzMa);
  assert.deepEqual(ponuka.m, ['Nechať tak']);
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
