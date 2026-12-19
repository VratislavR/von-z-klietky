// Podmazová hudba: hravá „marimbová“ slučka generovaná vo Web Audio – bez súborov a licencií.
// 8 taktov C – Am – F – G, 104 BPM, hrá sa po osminách.
const BPM = 104, OSMINA = 60 / BPM / 2;
const MELODIA = [
  72, 0, 76, 79, 76, 0, 74, 72, 74, 76, 0, 72, 67, 0, 0, 0,
  69, 0, 72, 76, 74, 72, 69, 0, 71, 72, 0, 69, 64, 0, 0, 0,
  65, 0, 69, 72, 77, 76, 74, 72, 74, 0, 72, 69, 72, 0, 0, 0,
  71, 74, 79, 0, 77, 76, 74, 71, 74, 0, 72, 0, 71, 0, 67, 0,
];
const AKORDY = [[48, 60, 64, 67], [45, 57, 60, 64], [41, 53, 57, 60], [43, 55, 59, 62]]; // basa + trojzvuk, 2 takty každý
const hz = m => 440 * 2 ** ((m - 69) / 12);

let ctx = null, master = null, sum = null, casovac = null, dalsi = 0, krok = 0;

function ton(midi, cas, dlzka, typ, hlasitost) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = typ; o.frequency.value = hz(midi);
  g.gain.setValueAtTime(0, cas);
  g.gain.linearRampToValueAtTime(hlasitost, cas + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, cas + dlzka);
  o.connect(g).connect(master);
  o.start(cas); o.stop(cas + dlzka + 0.02);
}

function susti(cas) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = sum; f.type = 'highpass'; f.frequency.value = 7000;
  g.gain.setValueAtTime(0.05, cas); g.gain.exponentialRampToValueAtTime(0.0001, cas + 0.05);
  s.connect(f).connect(g).connect(master);
  s.start(cas); s.stop(cas + 0.06);
}

function naplanuj() {
  while (dalsi < ctx.currentTime + 0.25) {
    const i = krok % 64, akord = AKORDY[Math.floor(i / 16)], v8 = i % 8;
    if (MELODIA[i]) { ton(MELODIA[i], dalsi, 0.32, 'triangle', 0.5); ton(MELODIA[i] + 12, dalsi, 0.12, 'sine', 0.12); }
    if (v8 === 0 || v8 === 4) ton(akord[0], dalsi, 0.45, 'sine', 0.6);
    if (v8 === 6) ton(akord[0] + 12, dalsi, 0.2, 'sine', 0.35);
    if (v8 === 2 || v8 === 6) for (const n of akord.slice(1)) ton(n, dalsi, 0.18, 'sine', 0.12);
    if (i % 2) susti(dalsi);
    dalsi += OSMINA; krok++;
  }
}

export function zapni() {
  try {
    if (!ctx) {
      ctx = new AudioContext();
      master = ctx.createGain(); master.gain.value = 0.07; master.connect(ctx.destination);
      sum = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
      const d = sum.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    ctx.resume();
    if (!casovac) { dalsi = ctx.currentTime + 0.05; casovac = setInterval(naplanuj, 60); }
  } catch { /* prehliadač bez Web Audio – hra beží ďalej bez hudby */ }
}

export function vypni() {
  clearInterval(casovac); casovac = null;
  ctx?.suspend();
}

// na pozadí (iná karta prehliadača) hudba stíchne
document.addEventListener('visibilitychange', () => { if (casovac) document.hidden ? ctx.suspend() : ctx.resume(); });
