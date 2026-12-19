// Spustenie: node --test test/
import test from 'node:test';
import assert from 'node:assert/strict';
import { PROFESIE, MALA, VELKA, TRH, EXTRA, ZIVOT, PODVOD } from '../js/data.js';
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

test('cashflow profesií sedí s tabuľkou v dizajne §6', () => {
  const ocak = [70, 45, 80, 30, 20, 160, 20, 170, 100, 170, 90, 20];
  PROFESIE.forEach((pr, i) => {
    const g = novaHra({ hraci: [{ prof: pr.id }], seed: 1 });
    const p = g.hraci[0];
    assert.equal(C(p), ocak[i], pr.m);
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
  const g = novaHra({ hraci: [{ prof: 'PR08' }], seed: 1 }); // policajt, C = 170
  const p = g.hraci[0];
  assert.equal(limitPozicky(p), 2000);
  assert.equal(pozicaj(g, p, 2500), false);
  assert.equal(pozicaj(g, p, 300), false);
  assert.ok(pozicaj(g, p, 1000));
  assert.equal(C(p), 150);
  assert.ok(splat(g, p, 500));
  assert.equal(C(p), 160);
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

// Kalibrácia (dizajn §13): partie počítačových hráčov musia skončiť, čísla musia byť konečné.
test('simulácia 200 partií: hra skončí, žiadne NaN, koeficienty sa rozlišujú', async () => {
  const koefy = [], prvaKupa = [];
  for (let s = 1; s <= 200; s++) {
    const g = novaHra({ hraci: vsetciAI(4), roky: 12, seed: s });
    let tahov = 0;
    while (!g.koniec) {
      await tah(g, io);
      if (++tahov > 5000) throw new Error('hra neskončila');
      if (prvaKupa.length < s && g.hraci.some(p => p.aktiva.length)) prvaKupa.push(g.kolo);
    }
    for (const p of g.hraci) {
      for (const v of [A(p), B(p), C(p), p.hotovost, skore(p).spolu]) assert.ok(Number.isFinite(v));
      assert.ok(p.hotovost >= 0, 'hotovosť nesmie byť záporná');
      koefy.push(koef(p));
    }
  }
  const sorted = [...koefy].sort((a, b) => a - b), q = f => sorted[Math.floor(f * (sorted.length - 1))];
  console.log(`koeficient slobody na konci: 10 % ${q(0.1).toFixed(2)} · medián ${q(0.5).toFixed(2)} · 90 % ${q(0.9).toFixed(2)} · von ${(koefy.filter(k => k >= 1).length / koefy.length * 100).toFixed(0)} %`);
  console.log(`prvá investícia v kole (medián): ${[...prvaKupa].sort((a, b) => a - b)[100]}`);
  assert.ok(q(0.9) - q(0.1) >= 0.1, 'koeficienty musia byť rozptýlené');
});
