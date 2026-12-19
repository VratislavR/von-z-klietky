// Testy a kalibrácia hry Škrečí sen (skreci-sen/). Spustenie: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { novaHra, odohraj, posun, zaplat, poradie, percent } from '../skreci-sen/engine.js';
import { DOSKA, KARTY, BANKOVKY } from '../skreci-sen/data.js';

const io = { karta: async (p, k, moz, ai) => { assert.ok(ai >= 0 && ai < moz.length, `${k.nazov}: voľba ${ai} z ${moz.length}`); return ai; } };
const hraci = n => Array.from({ length: n }, (_, i) => ({ meno: `H${i}`, zena: i % 2, farba: '#000', ai: true }));

async function partia(seed, n = 4, kola = 15) {
  const g = novaHra({ hraci: hraci(n), kola, seed });
  while (!g.koniec) { await odohraj(g, io); posun(g); }
  return g;
}

test('všetky sumy na doske a v kartách sú po 5 € (dajú sa vyskladať bankovkami)', () => {
  for (const s of [...DOSKA.map(f => f.suma), ...KARTY.map(c => c.suma ?? 0)]) assert.equal(s % Math.min(...BANKOVKY), 0);
});

test('povinná platba berie najprv z peňaženky, potom z prasiatka, nikdy do mínusu', () => {
  const p = { penazenka: 5, prasiatko: 20, tahov: 1, zaznam: [] };
  assert.deepEqual(zaplat(p, 15, 'x'), { zPras: 10, chyba: 0 });
  assert.equal(p.penazenka, 0); assert.equal(p.prasiatko, 10);
  assert.deepEqual(zaplat(p, 30, 'y'), { zPras: 10, chyba: 20 });
  assert.equal(p.prasiatko, 0);
});

test('záznamový list sedí so stavom peňazí a nič neklesne pod nulu', async () => {
  for (let s = 1; s <= 60; s++) {
    const g = await partia(s);
    for (const p of g.hraci) {
      assert.ok(p.penazenka >= 0 && p.prasiatko >= 0, `seed ${s}`);
      const z = p.zaznam.at(-1);
      assert.equal(z.pen, p.penazenka); assert.equal(z.pras, p.prasiatko);
      for (const r of p.zaznam.slice(1)) assert.ok(r.prijem >= 0 && r.vydavok >= 0);
    }
    const por = poradie(g);
    for (let i = 1; i < por.length; i++) assert.ok((por[i - 1].splnene ?? 99) <= (por[i].splnene ?? 99));
  }
});

test('kalibrácia: sen sa dá splniť za vyučovaciu hodinu, ale nie hneď', async () => {
  let splnene = 0, hracov = 0, kola = [], prve = [];
  for (let s = 1; s <= 300; s++) {
    const g = await partia(s);
    hracov += g.hraci.length;
    const k = g.hraci.filter(p => p.splnene !== null).map(p => p.kedySplnene);
    splnene += k.length; kola.push(...k); if (k.length) prve.push(Math.min(...k));
    for (const p of g.hraci) assert.ok(percent(p) <= 100);
  }
  const med = a => a.sort((x, y) => x - y)[a.length >> 1];
  const podiel = splnene / hracov;
  console.log(`splnený sen do 15 kôl: ${Math.round(podiel * 100)} %, kolo splnenia medián ${med(kola)}, prvý sen medián ${med(prve)}`);
  assert.ok(podiel > 0.5 && podiel < 0.9, `podiel ${podiel}`);
  assert.ok(med(prve) >= 7 && med(prve) <= 12, `prvý sen v kole ${med(prve)}`);
});
