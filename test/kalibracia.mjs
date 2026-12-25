// Kalibrácia ekonomiky (dizajn §13): node test/kalibracia.mjs [počet partií] [roky]
// Odohrá partie 4 počítačových hráčov a vypíše metriky po profesiách aj celkovo.
import { PROFESIE } from '../js/data.js';
import { novaHra, tah, koef, B, C, skore } from '../js/engine.js';

export async function kalibruj(partii = 400, roky = 8) {
  const io = { vyber: () => 1 };
  const prof = Object.fromEntries(PROFESIE.map(p => [p.m, { k: [], bankrot: 0, von: 0, vyhry: 0 }]));
  const vsetky = [], prvaKupa = [], dlzka = [];
  for (let s = 1; s <= partii; s++) {
    const g = novaHra({ hraci: Array.from({ length: 4 }, () => ({ ai: true })), roky, seed: s * 7919 });
    const kupa = new Map();
    while (!g.koniec) {
      await tah(g, io);
      for (const p of g.hraci) if (p.aktiva.some(a => a.typ !== 'doprava') && !kupa.has(p)) kupa.set(p, g.kolo);
    }
    dlzka.push(g.kolo);
    const vitaz = g.hraci.reduce((a, b) => (skore(b).spolu > skore(a).spolu ? b : a));
    for (const p of g.hraci) {
      const m = PROFESIE.find(x => x.m === p.prof || x.z === p.prof).m, r = prof[m];
      r.k.push(koef(p)); r.bankrot += p.bankrot; r.von += p.von; r.vyhry += p === vitaz;
      vsetky.push(koef(p)); prvaKupa.push(kupa.get(p) ?? 999);
    }
  }
  const q = (arr, f) => { const a = [...arr].sort((x, y) => x - y); return a[Math.floor(f * (a.length - 1))]; };
  const pct = (n, d) => Math.round(100 * n / d);
  const riadky = PROFESIE.map(pr => {
    const r = prof[pr.m], g0 = novaHra({ hraci: [{ prof: pr.id }], seed: 1 }).hraci[0];
    return { profesia: pr.m, 'C/B': (C(g0) / B(g0)).toFixed(2), C: C(g0), n: r.k.length, 'koef med': q(r.k, 0.5)?.toFixed(2), 'bankrot %': pct(r.bankrot, r.k.length), 'von %': pct(r.von, r.k.length), 'výhry %': pct(r.vyhry, r.k.length) };
  });
  const bankrot = Object.values(prof).reduce((s, r) => s + r.bankrot, 0);
  const von = Object.values(prof).reduce((s, r) => s + r.von, 0);
  const sumar = {
    hracov: vsetky.length, 'koef p10': +q(vsetky, 0.1).toFixed(2), 'koef medián': +q(vsetky, 0.5).toFixed(2), 'koef p90': +q(vsetky, 0.9).toFixed(2),
    'bankrot %': pct(bankrot, vsetky.length), 'von %': pct(von, vsetky.length),
    'prvá investícia (kolo, medián)': q(prvaKupa, 0.5), 'bez investície %': pct(prvaKupa.filter(x => x === 999).length, prvaKupa.length),
    'dĺžka (kôl, medián)': q(dlzka, 0.5),
  };
  return { riadky, sumar };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { riadky, sumar } = await kalibruj(+(process.argv[2] || 400), +(process.argv[3] || 8));
  console.table(riadky);
  console.table([sumar]);
}
