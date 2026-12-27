// Postavičky v hre: 3D pár vykreslený na pozadí do obrázkov. Kým sa počíta, vidno farebný krúžok; bez WebGL kreslený škrečok.
import { skrecok } from './skrecok.js';

const hotove = new Map(), pytane = new Set();
let vlakno = null, bez3d = false;

const V = 226, SPODOK = 21; // výška snímky v jednotkách planéty a prázdny okraj pod topánkami
function obsah(kluc) {
  const [druh, farba, zena] = kluc.split('|'), url = hotove.get(kluc);
  if (druh === 'hlava') return url ? `<img src="${url}" alt="" decoding="sync">` : bez3d ? skrecok(farba, !!zena) : `<i class="cakam" style="--f:${farba}"></i>`;
  if (url) return `<ellipse rx="52" ry="7" cy="-3" fill="#0b1c26" opacity=".25"/><svg x="${-V / 2}" y="${SPODOK - V}" width="${V}" height="${V}" viewBox="0 0 400 400"><image href="${url}" width="4000" height="400" class="pas"/></svg>`;
  return bez3d ? skrecok(farba, !!zena).replace('<svg ', '<svg x="-75" y="-150" width="150" height="159" ') : `<circle cy="-50" r="34" fill="${farba}" opacity=".6"/>`;
}
function prekresli(kluc) { document.querySelectorAll(`[data-fig${kluc ? `="${kluc}"` : ''}]`).forEach(e => { e.innerHTML = obsah(e.dataset.fig); }); }
function zlyhalo() { if (!bez3d) { bez3d = true; prekresli(); } }

function pytaj(druh, farba, zena) {
  const kluc = [druh, farba, zena ? 'z' : ''].join('|');
  if (bez3d || pytane.has(kluc)) return kluc;
  pytane.add(kluc);
  try {
    if (!vlakno) {
      vlakno = new Worker(new URL('./postavy-worker.js', import.meta.url), { type: 'module' });
      vlakno.onerror = zlyhalo;
      vlakno.onmessage = ({ data }) => { if (data.chyba) return zlyhalo(); hotove.set(data.kluc, URL.createObjectURL(data.blob)); prekresli(data.kluc); };
    }
    vlakno.postMessage({ kluc, farba, zena, druh });
  } catch { zlyhalo(); }
  return kluc;
}
export function hlavicka(farba, zena) { const k = pytaj('hlava', farba, zena); return `<span class="skrecok" data-fig="${k}" aria-hidden="true">${obsah(k)}</span>`; }
// celá postava pre SVG planéty: chodidlá v bode 0,0
export function postava(farba, zena) { const k = pytaj('postava', farba, zena); return `<g data-fig="${k}">${obsah(k)}</g><rect class="ram" x="-55" y="-185" width="110" height="185" fill="none"/>`; }
