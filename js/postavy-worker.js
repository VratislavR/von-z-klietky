// Vlákno na pozadí: z 3D modelov vykreslí portrét a pás snímok (státie, žmurknutie, 8 snímok behu), hra sa pri tom nezasekne.
import * as T from '../vendor/three/three.module.min.js';
import { nasvietenie } from './skrecok3d.js';
import { par3d } from './par3d.js';

const VELKOST = { hlava: 320, postava: 400 }, BEH = 8, SKLAD = 'vzk-postavy-1'; // zmeň číslo, keď sa zmení vzhľad modelov
let r, sc;
const kam = new T.PerspectiveCamera(20, 1, 0.1, 40);

function priprav() {
  r = new T.WebGLRenderer({ canvas: new OffscreenCanvas(600, 600), antialias: true, alpha: true });
  r.setSize(600, 600, false);
  sc = new T.Scene(); nasvietenie(r, sc, false);
}
function vykresli(farba, zena, druh) {
  const m = par3d(farba, zena, false), v = VELKOST[druh]; sc.add(m);
  // [čas, beh, natočenie]; pri druhom čase má postavička práve zavreté oči
  const snimky = druh === 'hlava' ? [[1, 0, 0.22]] : [[1, 0, 0.3], [zena ? 2.08 : 3.78, 0, 0.3], ...Array.from({ length: BEH }, (_, i) => [i / BEH * Math.PI * 2 / 12, 1, 1.05])];
  if (druh === 'hlava') { kam.position.set(0, 1.56, 3.75); kam.lookAt(0, 1.5, 0); } else { kam.position.set(0, 1.25, 7); kam.lookAt(0, 1, 0); }
  const pas = new OffscreenCanvas(v * snimky.length, v), c = pas.getContext('2d'); c.imageSmoothingQuality = 'high';
  snimky.forEach(([cas, beh, uhol], i) => { m.rotation.y = uhol; m.userData.hyb(cas, beh); r.render(sc, kam); c.drawImage(r.domElement, i * v, 0, v, v); }); // z väčšej veľkosti = jemnejšia srsť
  sc.remove(m); m.traverse(x => x.material?.dispose());
  return pas.convertToBlob();
}
// hotové obrázky ostanú v prehliadači, ďalšia hra ich už nepočíta
async function ziskaj(d) {
  const sklad = await self.caches?.open(SKLAD).catch(() => null), adresa = `./postavy/${encodeURIComponent(d.kluc)}`;
  const ulozene = await sklad?.match(adresa);
  if (ulozene) return ulozene.blob();
  if (!r) priprav();
  const blob = await vykresli(d.farba, d.zena, d.druh);
  await sklad?.put(adresa, new Response(blob)).catch(() => {}); // plné úložisko nevadí
  return blob;
}
const rad = []; let robi = false;
onmessage = async ({ data }) => {
  rad.push(data); rad.sort((a, b) => (a.druh === 'hlava' ? 0 : 1) - (b.druh === 'hlava' ? 0 : 1)); // portréty prvé, vidno ich na viacerých miestach
  if (robi) return;
  robi = true;
  try {
    while (rad.length) { const d = rad.shift(); postMessage({ kluc: d.kluc, blob: await ziskaj(d) }); await new Promise(x => setTimeout(x)); } // medzi obrázkami prijmi ďalšie požiadavky
  } catch (e) { postMessage({ chyba: String(e) }); }
  robi = false;
};
