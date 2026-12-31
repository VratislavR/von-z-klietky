// Podmazová hudba a zvuky udalostí – všetko generované vo Web Audio, bez súborov a licencií.
// Štýly majú časť A a B (po 8 taktov), forma A B A' B' – pri opakovaní sa melódia jemne obmieňa.

// akordy: 'C', 'Am', 'Fmaj7', 'Dm7', 'G7' ...
const INTERVALY = { '': [0, 4, 7], m: [0, 3, 7], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], 7: [0, 4, 7, 10] };
const KORENE = { C: 0, 'C#': 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
function akord(znacka) {
  const [, k, typ] = znacka.match(/^([A-G][#b]?)(.*)$/);
  const koren = 48 + KORENE[k];
  return { koren, tony: INTERVALY[typ].map(i => koren + i) };
}
const hz = m => 440 * 2 ** ((m - 69) / 12);

export const STYLY = {
  marimba: {
    nazov: 'Marimba', bpm: 104, swing: 0,
    A: { akordy: ['C', 'C', 'Am', 'Am', 'F', 'F', 'G', 'G'], melodia: [
      72, 0, 76, 79, 76, 0, 74, 72, 74, 76, 0, 72, 67, 0, 0, 0, 69, 0, 72, 76, 74, 72, 69, 0, 71, 72, 0, 69, 64, 0, 0, 0,
      65, 0, 69, 72, 77, 76, 74, 72, 74, 0, 72, 69, 72, 0, 0, 0, 71, 74, 79, 0, 77, 76, 74, 71, 74, 0, 72, 0, 71, 0, 67, 0] },
    B: { akordy: ['F', 'G', 'Em', 'Am', 'Dm', 'G', 'C', 'C'], melodia: [
      77, 0, 76, 74, 72, 0, 69, 0, 71, 74, 0, 79, 0, 77, 76, 74, 76, 0, 79, 0, 76, 74, 71, 0, 72, 0, 76, 0, 81, 0, 79, 76,
      77, 0, 74, 0, 69, 0, 72, 74, 71, 0, 74, 77, 79, 77, 74, 71, 72, 76, 79, 84, 79, 76, 72, 0, 72, 0, 67, 0, 72, 0, 0, 0] },
    hraj(z, i, ak, nota) {
      if (nota) { z.ton(nota, 0.32, 'triangle', 0.5); z.ton(nota + 12, 0.12, 'sine', 0.12); }
      if (i === 0 || i === 4) z.ton(ak.koren - 12, 0.45, 'sine', 0.6);
      if (i === 6) z.ton(ak.koren, 0.2, 'sine', 0.35);
      if (i === 2 || i === 6) for (const n of ak.tony) z.ton(n + 12, 0.18, 'sine', 0.1);
      if (i % 2) z.hat(0.05);
    },
  },
  lofi: {
    nazov: 'Lo-fi', bpm: 80, swing: 0.18,
    A: { akordy: ['Fmaj7', 'Fmaj7', 'Em7', 'Em7', 'Dm7', 'Dm7', 'Cmaj7', 'Cmaj7'], melodia: [
      0, 0, 72, 0, 69, 0, 0, 0, 76, 0, 0, 74, 0, 72, 0, 0, 0, 0, 71, 0, 67, 0, 0, 0, 74, 0, 0, 72, 0, 71, 0, 0,
      0, 0, 69, 0, 65, 0, 0, 0, 72, 0, 0, 71, 0, 69, 0, 0, 0, 0, 67, 0, 64, 0, 0, 0, 72, 0, 0, 0, 0, 0, 0, 0] },
    B: { akordy: ['Am7', 'Am7', 'Dm7', 'Dm7', 'G7', 'G7', 'Cmaj7', 'Cmaj7'], melodia: [
      76, 0, 0, 0, 79, 0, 76, 0, 74, 0, 72, 0, 0, 0, 0, 0, 77, 0, 0, 0, 74, 0, 72, 0, 69, 0, 0, 0, 0, 0, 0, 0,
      71, 0, 74, 0, 77, 0, 74, 0, 71, 0, 0, 0, 67, 0, 0, 0, 72, 0, 76, 0, 79, 0, 76, 0, 72, 0, 0, 0, 0, 0, 0, 0] },
    hraj(z, i, ak, nota, takt) {
      if (i === 0 && takt % 2 === 0) for (const n of ak.tony) z.ton(n + 12, 2.6, 'sine', 0.09, 0.04);
      if (nota) { z.ton(nota, 0.9, 'sine', 0.32, 0.01); z.ton(nota + 0.08, 0.9, 'sine', 0.12, 0.01); }
      if (i === 0 || i === 5) { z.kick(0.7); z.ton(ak.koren - 12, 0.7, 'sine', 0.5); }
      if (i === 2 || i === 6) z.snare(0.25);
      z.hat(i % 2 ? 0.025 : 0.04);
    },
  },
  chiptune: {
    nazov: 'Chiptune', bpm: 124, swing: 0,
    A: { akordy: ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G'], melodia: [
      72, 72, 76, 72, 79, 0, 76, 0, 74, 74, 79, 74, 83, 0, 79, 0, 76, 76, 81, 76, 84, 0, 81, 0, 77, 0, 76, 0, 74, 0, 72, 0,
      72, 76, 79, 84, 79, 76, 72, 76, 74, 79, 83, 86, 83, 79, 74, 79, 77, 81, 84, 81, 77, 72, 69, 72, 71, 0, 74, 0, 79, 0, 0, 0] },
    B: { akordy: ['Am', 'F', 'C', 'G', 'Am', 'F', 'G', 'G'], melodia: [
      81, 0, 79, 0, 76, 0, 72, 0, 77, 0, 76, 0, 72, 0, 69, 0, 72, 0, 76, 0, 79, 0, 84, 0, 83, 0, 79, 0, 74, 0, 71, 0,
      69, 72, 76, 72, 69, 72, 76, 81, 77, 72, 69, 72, 77, 81, 84, 81, 79, 74, 71, 74, 79, 83, 86, 83, 79, 0, 0, 0, 74, 0, 71, 0] },
    hraj(z, i, ak, nota) {
      if (nota) z.ton(nota, 0.14, 'square', 0.18);
      z.ton(ak.koren - 12 + (i % 2 ? 12 : 0), 0.12, 'triangle', 0.45);
      if (i === 0 || i === 4) z.kick(0.5);
      if (i === 2 || i === 6) z.snare(0.18);
      if (i % 2) z.hat(0.04);
    },
  },
  rock: {
    nazov: 'Rock', bpm: 126, swing: 0,
    A: { akordy: ['Am', 'Am', 'F', 'G', 'Am', 'Am', 'F', 'E'], melodia: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 69, 72, 74, 0, 72, 69, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 71, 74, 76, 0, 74, 71,
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 69, 72, 76, 0, 74, 72, 77, 0, 76, 0, 72, 0, 69, 0, 71, 0, 0, 0, 68, 0, 71, 0] },
    B: { akordy: ['F', 'G', 'Am', 'Am', 'F', 'G', 'C', 'G'], melodia: [
      81, 0, 0, 79, 77, 0, 76, 0, 79, 0, 0, 77, 74, 0, 71, 0, 76, 0, 0, 0, 72, 74, 76, 0, 81, 0, 79, 76, 74, 0, 72, 0,
      77, 0, 0, 76, 72, 0, 69, 0, 74, 0, 0, 76, 79, 0, 83, 0, 84, 0, 0, 0, 83, 0, 79, 0, 79, 0, 0, 0, 74, 76, 79, 0] },
    hraj(z, i, ak, nota, takt) {
      const k = ak.koren - 12;
      if (i === 0 || i === 3 || i === 6) z.gitara([k, k + 7, k + 12], i === 0 ? 0.62 : 0.4, 0.2); // power akordy
      else z.gitara([k], 0.11, 0.13);                                                              // tlmené osminy
      if (nota) z.gitara([nota], 0.45, 0.11, 5.5);
      z.ton(k - 12, 0.22, 'triangle', 0.5);
      if (i === 0 || i === 3 || i === 4) z.kick(0.9);
      if (i === 2 || i === 6 || (takt === 7 && i > 4)) z.snare(0.42);
      z.hat(i % 2 ? 0.05 : 0.09);
      if (i === 0 && takt % 4 === 0) z.sum('highpass', 4000, 0.9, 0.12); // činel
    },
  },
  jazz: {
    nazov: 'Jazz', bpm: 132, swing: 0.33,
    A: { akordy: ['Dm7', 'G7', 'Cmaj7', 'Cmaj7', 'Em7', 'A7', 'Dm7', 'G7'], melodia: [
      69, 72, 76, 0, 74, 0, 72, 0, 71, 0, 74, 77, 0, 76, 74, 0, 76, 0, 0, 0, 72, 0, 71, 72, 74, 0, 0, 0, 0, 0, 0, 0,
      74, 76, 79, 0, 77, 0, 76, 0, 73, 0, 76, 79, 0, 77, 76, 0, 77, 0, 76, 74, 72, 0, 69, 0, 71, 0, 0, 0, 67, 0, 0, 0] },
    B: { akordy: ['Fmaj7', 'Fm7', 'Em7', 'A7', 'Dm7', 'G7', 'Cmaj7', 'G7'], melodia: [
      81, 0, 79, 77, 76, 0, 72, 0, 80, 0, 77, 75, 72, 0, 0, 0, 79, 0, 76, 74, 71, 0, 0, 0, 73, 0, 76, 0, 79, 0, 81, 0,
      77, 0, 74, 0, 72, 0, 69, 0, 71, 0, 74, 0, 77, 0, 79, 0, 76, 0, 0, 0, 72, 0, 0, 0, 74, 0, 71, 0, 67, 0, 0, 0] },
    hraj(z, i, ak, nota, takt, dalsi) {
      if (nota) z.ton(nota, 0.6, 'sine', 0.3, 0.005, 5.5);
      if (i % 2 === 0) { // walking bass po štvrťových: základ, tercia, kvinta, priblíženie k ďalšiemu akordu
        const b = [ak.koren - 12, ak.tony[1] - 12, ak.tony[2] - 12, dalsi.koren - 13][i / 2];
        z.ton(b, 0.42, 'triangle', 0.55);
      }
      if (i === 3 || i === 7) for (const n of ak.tony) z.ton(n + 12, 0.25, 'sine', 0.07);
      if (i === 0 || i === 2 || i === 3 || i === 4 || i === 6 || i === 7) z.ride(i === 3 || i === 7 ? 0.03 : 0.05);
    },
  },
};

const SKRESLENIE = Float32Array.from({ length: 512 }, (_, i) => Math.tanh((i / 255.5 - 1) * 7));
let ctx = null, hudbaGain = null, zvukyGain = null, sum = null, casovac = null, dalsiCas = 0, krok = 0;
let styl = 'lofi', hlasitost = 0.6, stlmenie = 1;

function odomkni() {
  if (!ctx) {
    ctx = new AudioContext();
    hudbaGain = ctx.createGain(); zvukyGain = ctx.createGain();
    hudbaGain.connect(ctx.destination); zvukyGain.connect(ctx.destination);
    sum = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const d = sum.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    nastavHlasitost(hlasitost);
  }
  if (ctx.state === 'suspended' && !document.hidden) ctx.resume();
}
// zvuk smie začať až po interakcii používateľa
document.addEventListener('pointerdown', () => { try { odomkni(); } catch { /* bez Web Audio */ } }, { capture: true });
document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });

// nástroje: cas = čas začiatku, ciel = hudba alebo zvuky
function hlasy(cas, ciel) {
  return {
    ton(midi, dlzka, typ, sila, nabeh = 0.008, vibrato = 0) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = typ; o.frequency.value = hz(midi);
      if (vibrato) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = vibrato; lg.gain.value = 0.15; l.connect(lg).connect(g.gain); l.start(cas); l.stop(cas + dlzka); }
      g.gain.setValueAtTime(0, cas);
      g.gain.linearRampToValueAtTime(sila, cas + nabeh);
      g.gain.exponentialRampToValueAtTime(0.0001, cas + dlzka);
      o.connect(g).connect(ciel);
      o.start(cas); o.stop(cas + dlzka + 0.03);
    },
    gitara(tony, dlzka, sila, vibrato = 0) { // skreslená gitara: píly cez orezanie a reprobox (dolná priepust)
      const sk = ctx.createWaveShaper(), f = ctx.createBiquadFilter(), g = ctx.createGain(), vstup = ctx.createGain();
      sk.curve = SKRESLENIE; vstup.gain.value = 0.55; f.type = 'lowpass'; f.frequency.value = 2900;
      g.gain.setValueAtTime(0, cas); g.gain.linearRampToValueAtTime(sila, cas + 0.006); g.gain.setValueAtTime(sila, cas + dlzka * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, cas + dlzka);
      for (const m of tony) {
        const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m);
        if (vibrato) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = vibrato; lg.gain.value = 9; l.connect(lg).connect(o.detune); l.start(cas + 0.1); l.stop(cas + dlzka); }
        o.connect(vstup); o.start(cas); o.stop(cas + dlzka + 0.03);
      }
      vstup.connect(sk).connect(f).connect(g).connect(ciel);
    },
    sum(filter, freq, dlzka, sila) {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = sum; f.type = filter; f.frequency.value = freq;
      g.gain.setValueAtTime(sila, cas); g.gain.exponentialRampToValueAtTime(0.0001, cas + dlzka);
      s.connect(f).connect(g).connect(ciel);
      s.start(cas, Math.random() * 0.3); s.stop(cas + dlzka + 0.02);
    },
    hat(sila) { this.sum('highpass', 7000, 0.05, sila); },
    ride(sila) { this.sum('highpass', 5000, 0.3, sila); },
    snare(sila) { this.sum('bandpass', 1800, 0.16, sila); },
    kick(sila) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(120, cas); o.frequency.exponentialRampToValueAtTime(45, cas + 0.2);
      g.gain.setValueAtTime(sila, cas); g.gain.exponentialRampToValueAtTime(0.0001, cas + 0.25);
      o.connect(g).connect(ciel); o.start(cas); o.stop(cas + 0.3);
    },
  };
}

// obmena pri druhom prechode: deterministická, aby to znelo ako zámer, nie ako chyba
function obmena(nota, krokVSlucke) {
  const h = (krokVSlucke * 2654435761) >>> 0;
  if (nota && h % 7 === 0) return nota + (h % 2 ? 2 : -1);
  if (!nota && h % 11 === 0) return null; // nechaj ticho
  return nota;
}

function naplanuj() {
  const s = STYLY[styl], osmina = 60 / s.bpm / 2;
  while (dalsiCas < ctx.currentTime + 0.25) {
    const k = krok % 256, cast = (k >> 6) % 2 ? s.B : s.A, druhyPrechod = k >= 128;
    const j = k % 64, takt = j >> 3, i = j % 8;
    let nota = cast.melodia[j];
    if (druhyPrechod) nota = obmena(nota, k);
    const ak = akord(cast.akordy[takt]), dalsi = akord(cast.akordy[(takt + 1) % 8]);
    const cas = dalsiCas + (i % 2 ? s.swing * osmina : 0);
    s.hraj(hlasy(cas, hudbaGain), i, ak, nota, takt, dalsi);
    dalsiCas += osmina; krok++;
  }
}

export function zapni() {
  try {
    odomkni();
    if (!casovac) { dalsiCas = ctx.currentTime + 0.05; krok = 0; casovac = setInterval(naplanuj, 60); }
  } catch { /* prehliadač bez Web Audio – hra beží ďalej bez hudby */ }
}
export function vypni() { clearInterval(casovac); casovac = null; }
export function nastavStyl(novy) {
  if (!STYLY[novy]) return;
  styl = novy;
  if (casovac) { vypni(); zapni(); }
}
export function nastavHlasitost(v) {
  hlasitost = v;
  if (!ctx) return;
  hudbaGain.gain.setTargetAtTime(0.13 * v * v * stlmenie, ctx.currentTime, 0.15);
  zvukyGain.gain.setTargetAtTime(0.35 * v * v, ctx.currentTime, 0.05);
}

// počas okna hudba stíchne na tretinu, aby sa dalo sústrediť na rozhodnutie
export function stlm(ano) { stlmenie = ano ? 0.35 : 1; nastavHlasitost(hlasitost); }

// krátke zvuky k udalostiam
const ZVUKY = {
  kocka: () => { for (let i = 0; i < 4; i++) hlasy(ctx.currentTime + i * 0.07, zvukyGain).sum('bandpass', 2500, 0.04, 0.5); },
  mince: () => { const z = hlasy(ctx.currentTime, zvukyGain), z2 = hlasy(ctx.currentTime + 0.08, zvukyGain); z.ton(88, 0.12, 'square', 0.2); z2.ton(93, 0.35, 'square', 0.2); },
  fanfara: () => [72, 76, 79, 84].forEach((n, i) => { const z = hlasy(ctx.currentTime + i * 0.11, zvukyGain); z.ton(n, i === 3 ? 0.9 : 0.2, 'triangle', 0.5); z.ton(n + 12, i === 3 ? 0.9 : 0.2, 'square', 0.08); }),
  zvonky: () => [79, 83, 86].forEach((n, i) => hlasy(ctx.currentTime + i * 0.09, zvukyGain).ton(n, 0.8, 'sine', 0.35)),
  srdce: () => [77, 81].forEach((n, i) => hlasy(ctx.currentTime + i * 0.15, zvukyGain).ton(n, 0.9, 'sine', 0.3, 0.05)),
  smutny: () => [67, 66, 65, 64].forEach((n, i) => hlasy(ctx.currentTime + i * 0.28, zvukyGain).ton(n, i === 3 ? 0.9 : 0.3, 'sawtooth', 0.12, 0.03, i === 3 ? 6 : 0)),
  bzuk: () => hlasy(ctx.currentTime, zvukyGain).ton(40, 0.3, 'square', 0.18),
  klik: () => hlasy(ctx.currentTime, zvukyGain).ton(96, 0.04, 'sine', 0.12),
  karta: () => { const z = hlasy(ctx.currentTime, zvukyGain); z.sum('bandpass', 1400, 0.18, 0.35); z.sum('highpass', 4000, 0.08, 0.15); },
  rok: () => [67, 72, 76, 79].forEach((n, i) => hlasy(ctx.currentTime + i * 0.16, zvukyGain).ton(n, 1.2, 'sine', 0.22, 0.02)),
};
export function zvuk(meno) {
  try { if (ctx && ctx.state === 'running' && ZVUKY[meno]) ZVUKY[meno](); } catch { /* bez zvuku */ }
}
